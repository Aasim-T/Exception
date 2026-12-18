import { describe, it, expect } from "vitest";
import { isDue, listing } from "../src/model";
describe("local evidence", () => {
  it("opens exactly 48 hours after saving", () => {
    const created = Date.UTC(2026, 11, 17, 16);
    expect(isDue(created, created + 172799999)).toBe(false);
    expect(isDue(created, created + 172800000)).toBe(true);
    expect(isDue(created, created + 172800001)).toBe(true);
  });
  it("distinguishes zero from missing in exports", () =>
    expect(listing([0, null, 0])).toBe("[0, NULL, 0]"));
});
