import { describe, expect, it } from "vitest";
import {
  parseSource,
  qualifies,
  runSQL,
  type Cell,
  type Counts,
} from "../src/engine";

describe("SQLite count lesson", () => {
  const cases: [Cell[], Counts][] = [
    [
      [82, 76, 91],
      [3, 3, 3],
    ],
    [
      [82, 82, 91],
      [3, 3, 2],
    ],
    [
      [82, null, 91],
      [3, 2, 2],
    ],
    [
      [82, 82, null],
      [3, 2, 1],
    ],
    [
      [0, 7],
      [2, 2, 2],
    ],
    [[], [0, 0, 0]],
    [
      [null, null],
      [2, 0, 0],
    ],
    [
      [-6, -6, 0, null],
      [4, 3, 2],
    ],
    [
      [Number.MAX_SAFE_INTEGER, Number.MAX_SAFE_INTEGER - 1],
      [2, 2, 2],
    ],
  ];
  it.each(cases)("computes counts for %j", async (input, expected) => {
    expect(await runSQL(input)).toEqual(expected);
  });

  it("agrees with a reference implementation across all 341 ordered inputs", async () => {
    let tested = 0;
    async function check(rows: Cell[]) {
      const values = rows.filter((v) => v !== null);
      const distinct = values.filter((v, i) => values.indexOf(v) === i);
      const counts = await runSQL(rows);
      expect(counts).toEqual([rows.length, values.length, distinct.length]);
      expect(qualifies(rows, "missing")).toBe(
        counts[0] > counts[1] && counts[1] === counts[2],
      );
      expect(qualifies(rows, "duplicates")).toBe(
        counts[0] === counts[1] && counts[1] > counts[2],
      );
      tested++;
      if (rows.length < 4) {
        for (const value of [null, 7, 8, 9]) await check([...rows, value]);
      }
    }
    await check([]);
    expect(tested).toBe(341);
  }, 15000);

  it("uses an immutable snapshot and a fresh table per call", async () => {
    const rows = [6, 6];
    const first = runSQL(rows);
    rows.push(7);
    expect(await Promise.all([first, runSQL(rows)])).toEqual([
      [2, 2, 1],
      [3, 3, 2],
    ]);
  });

  it("rejects invalid or oversized input rather than silently coercing it", async () => {
    for (const rows of [
      [0.5],
      [NaN],
      [Infinity],
      [Number.MAX_SAFE_INTEGER + 1],
      Array(101).fill(1),
      Array(4),
      [""] as unknown as Cell[],
    ]) {
      await expect(runSQL(rows)).rejects.toThrow();
      expect(qualifies(rows, "duplicates")).toBe(false);
      expect(qualifies(rows, "missing")).toBe(false);
    }
  });

  it("requires a separate example per condition", () => {
    expect(qualifies([null], "missing")).toBe(true);
    expect(qualifies([7, 7], "duplicates")).toBe(true);
    for (const goal of ["duplicates", "missing"] as const) {
      expect(qualifies([7, 7, null], goal)).toBe(false);
      expect(qualifies([7, 8, 9], goal)).toBe(false);
      expect(qualifies([], goal)).toBe(false);
    }
  });
});

describe("source reader", () => {
  const examples: [string, Cell[], number][] = [
    [
      "A marks table contains 82, 76 and 91. COUNT(DISTINCT marks) returns 3.",
      [82, 76, 91],
      2,
    ],
    ["82, 82, NULL. COUNT(marks) returns 2.", [82, 82, null], 1],
    ["COUNT(*)\n-2, 0, 3", [-2, 0, 3], 0],
    [
      "Values: [0, 8, null]. SELECT COUNT ( DISTINCT code ) FROM inventory;",
      [0, 8, null],
      2,
    ],
    ["COUNT(DISTINCT score) = 1 for [1, 1, NULL]", [1, 1, null], 2],
    ["For 11, 5, and 12, what does count(*) return?", [11, 5, 12], 0],
    ["Scores: [] COUNT(*)", [], 0],
    ["Only NULL. COUNT(marks)", [null], 1],
  ];
  it.each(examples)("parses %s", (text, rows, query) => {
    expect(parseSource(text)).toEqual({ rows, query });
  });

  it.each([
    "",
    "1, 2, 3",
    "How does gravity work?",
    "COUNT(*) returns 4",
    "1.5, 4 COUNT(marks)",
    "1, 2, COUNT(*) FROM tbl GROUP BY x",
    "1, 2 COUNT(*) WHERE marks IS NOT NULL",
    "COUNT(*) COUNT(marks) 1, 3",
    "1, 2 COUNT(DISTINCT *)",
    "1, 2 COUNT(DISTINCT)",
    "COUNT(*) 1, , 3",
    "COUNT(*) 1, 2,",
    "1, abc, 3 COUNT(x)",
    "1, 2 and abc COUNT(x)",
    "1, 2 COUNT(5)",
    "1, 2, 4 COUNT(x + 1)",
    "[1, 2,] COUNT(*)",
    "[1, 2 COUNT(*)",
    "1e6, 3 COUNT(*)",
    "1, 2.0 COUNT(*)",
    "2, 80000000000000000000 COUNT(*)",
    "[1, 2] [3, 4] COUNT(*)",
    "COUNT(*) [] []",
    "1, 2, NULL, COUNT(*) OVER ()",
    "1, 3 vs 2, 4 COUNT(*)",
    "1, 2, true COUNT(*)",
    "1 2 3 COUNT(*)",
  ])("asks for clarification on %s", (text) => {
    expect(parseSource(text)).toHaveProperty("error");
  });
});
