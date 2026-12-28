// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { expect, it, vi } from "vitest";
import { useDeviceState } from "../src/deviceState";
import { decodeMaterials, editMaterials, type Material, type MaterialEdit } from "../src/study";

const note = (id: string): Material => ({ id, title: id, text: id, kind: "Notes", active: true });

it("keeps changes from both tabs without resurrecting removed notes", async () => {
  const key = "materials-test";
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const root = createRoot(document.createElement("div"));
  const tabs: ((action: MaterialEdit) => void)[] = [];
  function Tab({ id }: { id: number }) {
    const [, save] = useDeviceState(key, decodeMaterials, []);
    tabs[id] = action => save(items => editMaterials(items, action));
    return null;
  }
  try {
    await act(async () => root.render(<><Tab id={0} /><Tab id={1} /></>));
    await act(async () => {
      tabs[0]({ type: "add", material: note("a") });
      tabs[1]({ type: "add", material: note("b") });
    });
    expect(decodeMaterials(localStorage.getItem(key))).toEqual([note("a"), note("b")]);
    await act(async () => {
      tabs[0]({ type: "remove", id: "a" });
      tabs[1]({ type: "select", id: "a", active: true });
      tabs[1]({ type: "select", id: "b", active: false });
      tabs[0]({ type: "add", material: { ...note("c"), text: " b " } });
    });
    expect(decodeMaterials(localStorage.getItem(key))).toEqual([{ ...note("b"), active: false }]);
  } finally {
    await act(async () => root.unmount());
    localStorage.removeItem(key);
    vi.unstubAllGlobals();
  }
});

it("keeps corrupt or private profile data out of the uploaded document list", () => {
  expect(decodeMaterials(null)).toEqual([]);
  for (const data of [{}, [null], [note("profile")], [{ ...note("bad"), text: 12 }]]) {
    expect(() => decodeMaterials(JSON.stringify(data))).toThrow();
  }
});

it("recovers from a full store on the next edit without overwriting a second tab", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const key = "materials-quota";
  const root = createRoot(document.createElement("div"));
  let state!: ReturnType<typeof useDeviceState<Material[]>>;
  function Tab() {
    state = useDeviceState(key, decodeMaterials, [], { retryQuota: true });
    return null;
  }
  try {
    localStorage.setItem(key, JSON.stringify([note("old")]));
    await act(async () => root.render(<Tab />));
    vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new DOMException("Storage full", "QuotaExceededError");
    });
    await act(async () => state[1](items => editMaterials(items, { type: "add", material: note("new") })));
    expect(state[2]).toBe(true);
    localStorage.setItem(key, JSON.stringify([note("old"), note("another tab")]));
    await act(async () => { window.dispatchEvent(new Event("focus")); });
    expect(state[0]).toContainEqual(note("new"));
    await act(async () => state[1](items => editMaterials(items, { type: "remove", id: "old" })));
    expect(state[2]).toBe(false);
    expect(decodeMaterials(localStorage.getItem(key))).toEqual([note("another tab"), note("new")]);
  } finally {
    await act(async () => root.unmount());
    vi.restoreAllMocks();
    localStorage.removeItem(key);
    vi.unstubAllGlobals();
  }
});
