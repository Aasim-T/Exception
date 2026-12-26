// @vitest-environment jsdom
import { act } from "react";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it, vi } from "vitest";
import Quick from "../src/Quick";
import type { Paper } from "../src/quickLogic";

const a = { id: "a", title: "Paper A", text: "Explain SQL COUNT(*)." };
const b = { id: "b", title: "Paper B", text: "Use SQL to count rows." };

function setup() {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const host = document.createElement("div");
  document.body.append(host);
  const root = createRoot(host);
  const render = (papers: Paper[]) => {
    act(() => root.render(<Quick papers={papers} openLab={() => {}} />));
  };
  const field = () => host.querySelector<HTMLInputElement>(".quick-written input")!;
  const click = (label: string) => {
    const button = [...host.querySelectorAll("button")].find(
      (node) => node.textContent?.trim() === label,
    );
    act(() => button!.click());
  };
  render([a, b]);
  const input = field();
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!
      .set!.call(input, "0");
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  click("Check prediction");
  expect(field().disabled).toBe(true);
  return { render, field, click, host, root };
}

afterEach(() => {
  document.body.replaceChildren();
  vi.unstubAllGlobals();
});

it("starts a new quiz when a paper is removed even if COUNT is still the only topic", () => {
  const { render, field, host, root } = setup();
  render([a]);
  expect(host.querySelectorAll(".quick-quote")).toHaveLength(1);
  expect(field().disabled).toBe(false);
  expect(field().value).toBe("");
  expect(host.querySelector(".quick-feedback")).toBeNull();
  act(() => root.unmount());
});

it("preserves an answer when only the time budget or paper order changes", () => {
  const { render, field, click, root } = setup();
  click("30 min");
  render([{ ...b }, { ...a }]);
  expect(field().disabled).toBe(true);
  expect(field().value).toBe("0");
  act(() => root.unmount());
});

it("clears a completed score when a different paper replaces one of the same topic", () => {
  const { render, field, click, host, root } = setup();
  click("See results");
  expect(host.querySelector(".quick-score")).toBeTruthy();
  render([a, { ...b, id: "c", title: "Paper C" }]);
  expect(host.querySelector(".quick-score")).toBeNull();
  expect(field().value).toBe("");
  act(() => root.unmount());
});
