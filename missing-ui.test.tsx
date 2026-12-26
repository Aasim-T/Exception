import { expect, it, vi } from "vitest";
import { act } from "react";
import { JSDOM } from "jsdom";
import { runSQL } from "./src/engine";

it("requires two distinct missing counts, then checks the measurement and a fresh problem", async () => {
  // Initialize the real WASM runtime before React starts its event batches.
  await runSQL([]);
  const w = new JSDOM("<div id='root'></div>").window;
  for (const key of ["window", "document", "Event", "FormData", "CustomEvent"])
    vi.stubGlobal(key, w[key]);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const { createRoot } = await import("react-dom/client");
  const { default: MissingCodes } = await import("./src/MissingCodes");
  const host = w.document.getElementById("root")!;
  const root = createRoot(host);
  const practice = vi.fn();
  w.addEventListener("practice", practice);
  const click = async (title: string) => {
    const b = [...host.querySelectorAll("button")].find(x => x.textContent === title);
    expect(b).toBeTruthy();
    await act(async () => { b!.click(); });
  };
  const setJob = (index: number, value: string) => {
    const select = host.querySelectorAll<HTMLSelectElement>(".mc-jobs select")[index];
    act(() => {
      select.value = value;
      select.dispatchEvent(new w.Event("change", {bubbles: true}));
    });
  };
  const check = () => click("Check log with SQLite");
  try {
    await act(async () => root.render(<MissingCodes />));
    await click("Yes, exactly two");
    setJob(0, "NULL");
    await check();
    expect(host.textContent).toContain("found 3 distinct");
    setJob(0, "0");
    await check();
    await check();
    expect(host.textContent).toContain("already have");
    expect(host.querySelectorAll(".mc-log")).toHaveLength(1);
    setJob(4, "0");
    await check();
    expect(host.querySelectorAll(".mc-log")).toHaveLength(2);
    await click("COUNT(*)");
    expect(host.querySelector("form")).toBeNull();
    await click("COUNT(code)");
    const numbers = host.textContent!.match(/Of (\d+) parcels, (\d+) have/)!;
    const input = host.querySelector("input")!;
    input.value = String(Number(numbers[1]) - Number(numbers[2]));
    expect(practice).not.toHaveBeenCalled();
    await click("Check answer");
    expect(host.textContent).toContain("Correct.");
    expect(practice).toHaveBeenCalledTimes(1);
    expect(practice.mock.calls[0][0].detail).toEqual({topic:"sql",skill:"missing-codes",correct:true});
    expect(decodeURIComponent(host.querySelector("a")!.href)).toContain("missing: 2");
    await click("Try another case");
    expect(host.querySelector("input")!.value).toBe("");
    await click("Restart investigation");
    expect(host.querySelectorAll(".mc-log")).toHaveLength(0);
  } finally {
    act(() => root.unmount());
    w.close();
    vi.unstubAllGlobals();
  }
}, 15000);
