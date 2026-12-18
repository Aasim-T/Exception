import { describe, expect, it } from "vitest";
import { ascending, describeStep, readArray, trace } from "../src/searchLogic";

describe("Search lab", () => {
  it("accepts only 3–8 comma-separated integers between -99 and 99", () => {
    expect(readArray(" -7,   0, 7, 8 ")).toEqual([-7, 0, 7, 8]);
    for (const s of [
      "1, ,3",
      "1,2",
      "1,2,3,4,5,6,7,8,9",
      "1,2,100",
      "1,2,0.2",
      "1,2,3,",
    ]) {
      expect(readArray(s)).toBeNull();
    }
  });
  it("reveals two different outcomes on the same unsorted input", () => {
    const values = [1, 9, 3, 5];
    expect(ascending(values)).toBe(false);
    expect(trace(values, 9, "binary")).toEqual([
      { low: 0, high: 3, index: 1, action: "hit" },
    ]);
    const miss = trace(values, 3, "binary");
    expect(miss.map((s) => s.index)).toEqual([1, 0]);
    expect(describeStep(values, miss[0]!, 3)).toContain("discarded range");
    expect(trace(values, 3, "linear").map((s) => s.index)).toEqual([0, 1, 2]);
  });
  it("always finds present values on ordered arrays, including repeated and negative values", () => {
    const values = [-9, -9, -8, 0, 0, 1, 2, 9];
    expect(ascending(values)).toBe(true);
    for (const target of values) {
      expect(trace(values, target, "binary").at(-1)?.action).toBe("hit");
    }
  });
  it("matches the linear reference on every present value of every sorted 5-cell input on a 4-value domain", () => {
    for (let i = 0; i < 1024; i++) {
      const values = Array.from(
        { length: 5 },
        (_, j) => ((i >> (2 * j)) & 3) - 1,
      );
      for (const target of new Set(values)) {
        const binary = trace(values, target, "binary");
        expect(trace(values, target, "linear").at(-1)?.index).toBe(
          values.indexOf(target),
        );
        if (ascending(values)) expect(binary.at(-1)?.action).toBe("hit");
        expect(binary.length).toBeLessThanOrEqual(3);
      }
    }
  });
});
