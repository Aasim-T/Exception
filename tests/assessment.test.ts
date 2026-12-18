import { describe, expect, it } from "vitest";
import { inventory, attendance, passed, sourceCheck } from "../src/assessment";
import { parseSource, runSQL } from "../src/engine";

describe("independent SQL checks", () => {
  it.each([
    { rows: inventory, result: [8, 6, 3] },
    { rows: attendance, result: [12, 9, 5] },
  ])("requires non-adjacent reasoning on $rows", async ({ rows, result }) => {
    expect(await runSQL(rows)).toEqual(result);
    const present = rows.filter((v) => v !== null);
    const adjacent = present.filter((x, i) => x !== present[i - 1]).length;
    expect(adjacent).toBeGreaterThan(result[2]);
    expect(result[0] - result[1]).toBeGreaterThan(1);
    expect(result[1] - result[2]).toBeGreaterThan(1);
    expect(passed(result, result, "complete")).toBe(true);
    expect(passed(result, result, "adjacent")).toBe(false);
    expect(passed(result, result, "unique")).toBe(false);
    expect(passed(result, result, "present")).toBe(false);
    expect(passed([result[0], result[1], adjacent], result, "complete")).toBe(
      false,
    );
    expect(passed([], result, "complete")).toBe(false);
  });
  it.each([
    ["[8, 9, 8]. COUNT(DISTINCT x) returns 3.", false],
    ["[8, 9, 8]. COUNT(DISTINCT x) yields 2.", true],
    ["COUNT(*) = 04 for [3, NULL, 3, 9]", true],
    ["[1, NULL]. count( marks ) → 2", false],
    ["[] COUNT(marks) is 0.", true],
  ] as const)(
    "checks the stated count against the unedited input %s",
    async (text, matches) => {
      const parsed = parseSource(text);
      if ("error" in parsed) throw Error(parsed.error);
      const counts = await runSQL(parsed.rows);
      expect(sourceCheck(text, counts[parsed.query])?.matches).toBe(matches);
    },
  );
  it("does not invent an assertion or report a discrepancy before execution", () => {
    expect(sourceCheck("COUNT(*) 3, 5, 6", 3)).toBeUndefined();
    expect(sourceCheck("COUNT(*) returns 1.")).toBeUndefined();
  });
});
