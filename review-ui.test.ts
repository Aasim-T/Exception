import { it, expect, vi } from "vitest";
import { sample } from "./src/model";
import { rules } from "./src/assessment";
import { JSDOM } from "jsdom";
import { act } from "react";
it("simulates an eligible review and exam in the mounted UI", async () => {
  const w = new JSDOM('<div id="root"></div>', { url: "https://test.invalid/" })
    .window;
  for (const [k, v] of Object.entries({
    window: w,
    document: w.document,
    localStorage: w.localStorage,
    HTMLElement: w.HTMLElement,
    CustomEvent: w.CustomEvent,
    Event: w.Event,
    IS_REACT_ACT_ENVIRONMENT: true,
    fetch: async () =>
      Response.json({
        signedIn: true,
        scope: "test",
        ai: false,
        profile: null,
      }),
  }))
    vi.stubGlobal(k, v);
  w.scrollTo = () => {};
  const now = Date.now();
  const note = {
    id: now - 49 * 60 * 60 * 1000,
    source: sample,
    claim: "three rows",
    rule: "Present, unique.",
    dup: "x",
    missing: "y",
    attempts: [],
    transfer: {
      expected: [8, 6, 3],
      answers: [8, 6, 3],
      rule: "complete",
      reason: "test",
      time: now - 48 * 60 * 60 * 1000,
    },
  };
  w.localStorage.setItem("test.exception3.notes", JSON.stringify([note]));
  await act(async () => {
    await import("./src/main");
  });
  const q = (sel: string) =>
    Array.from(w.document.querySelectorAll(sel)) as any[];
  async function click(el: any) {
    expect(el).toBeTruthy();
    await act(async () => {
      el.click();
    });
  }
  const btn = (label: string) =>
    q("button").find((b) => b.textContent.trim() === label);
  await click(btn("Start revision"));

  for (let i = 0; i < 3; i++) {
    const field = q(".quick-written input")[0];
    expect(field).toBeTruthy();
    expect(q(".quick-options button")).toHaveLength(0);
    expect(field.checkValidity()).toBe(false);
    const cells = q(".quick-array code").map((x) => x.textContent);
    const prompt = q(".quick-quiz h3")[0].textContent;
    const values = cells.filter((x) => x !== "NULL");
    const count = prompt.includes("DISTINCT")
      ? new Set(values).size
      : prompt.includes("COUNT(*)")
        ? cells.length
        : values.length;
    await act(async () => {
      Object.getOwnPropertyDescriptor(
        Object.getPrototypeOf(field),
        "value",
      ).set.call(field, String(count));
      field.dispatchEvent(new w.Event("input", { bubbles: true }));
    });
    await click(btn("Check prediction"));
    expect(q(".quick-feedback")[0].textContent).toMatch(/^Correct/);
    await click(btn("Next question"));
  }
  expect(q(".quick-options button")).toHaveLength(3);
  await click(q(".quick-options button")[0]);
  await click(btn("See results"));
  expect(q(".quick-score")[0].textContent).toMatch(/[34] \/ 4 correct/);
  await click(q("nav button").find((b) => b.textContent.includes("Notebook")));
  expect(btn("Start review")).toBeTruthy();
  const exposed = q(".entry .info").some(
    (e) =>
      e.textContent.includes(rules.complete) &&
      !e.closest("[hidden],details:not([open])"),
  );
  expect(exposed).toBe(false);
  await click(btn("Start review"));
  expect(q("label").some((e) => e.textContent.includes(rules.complete))).toBe(
    true,
  );
  await click(btn("Study"));
  w.close();
}, 15000);
