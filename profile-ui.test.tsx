// @vitest-environment jsdom
import { act } from "react";
import { expect, it, vi } from "vitest";
import { blank } from "./src/study";
import { dayKey } from "./src/calendar";

it("deleting the guest profile clears its schedule and calendar but keeps study documents", async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  vi.stubGlobal("confirm", () => true);
  vi.stubEnv("MODE", "public-demo");
  vi.stubGlobal("scrollTo", () => {});
  HTMLDialogElement.prototype.showModal = function () { this.open = true; };
  const base = "guest.exception3.";
  const notes = [{ id: "a", title: "A", kind: "Notes", active: true, text: "Saved passage" }];
  localStorage.setItem("guest.profile", JSON.stringify({ ...blank, syllabus: "Private syllabus" }));
  localStorage.setItem(base + "schedule", JSON.stringify({ days: 4, minutes: 45 }));
  localStorage.setItem(base + "calendar", JSON.stringify({ exam: dayKey(2), overrides: { [dayKey()]: 0 } }));
  localStorage.setItem(base + "materials", JSON.stringify(notes));
  document.body.innerHTML = '<div id="root"></div>';
  const click = async (label: string) => {
    const btn = [...document.querySelectorAll("button")].find(b =>
      b.textContent?.trim() === label || b.getAttribute("aria-label") === label);
    expect(btn, label).toBeTruthy();
    await act(async () => btn!.click());
  };
  try {
    await act(async () => { await import("./src/main"); });
    await click("Plan my study");
    expect(document.querySelector(".plan-tabs")?.textContent).toContain("Rest day");
    await click("Student profile");
    await click("Delete profile");
    expect(document.querySelector(".plan-tabs")?.textContent).not.toContain("Rest day");
    expect(document.querySelectorAll(".plan-tabs button")).toHaveLength(blank.days);
    expect(localStorage.getItem(base + "calendar")).toBeNull();
    expect(localStorage.getItem(base + "schedule")).toBeNull();
    expect(JSON.parse(localStorage.getItem(base + "materials")!)).toEqual(notes);
    await click("Sources");
    expect(document.querySelectorAll(".refRow")).toHaveLength(1);
    expect(document.querySelector(".refRow")?.textContent).toContain("A");
  } finally {
    localStorage.clear();
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
  }
});
