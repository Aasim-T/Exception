import { describe, it, expect } from "vitest";
import { makePlan, samplePapers, makeDrill } from "../src/quickLogic";
import { runSQL } from "../src/engine";
describe("Quick Exam", () => {
  it("keeps row and recorded-value questions distinct on every round", () => {
    for (let seed=0; seed<12; seed++) {
      const rows=makeDrill("count",seed), recorded=makeDrill("null",seed);
      expect(rows.prompt).toContain("COUNT(*)");
      expect(recorded.prompt).toContain("COUNT(score)");
      expect(rows.cells).toEqual(recorded.cells);
      expect(Number(rows.answer)).toBeGreaterThan(Number(recorded.answer));
    }
  });
  it("uses one excerpt per paper and allocates the chosen revision time", () => {
    for (const total of [5, 15, 30, 60]) {
      const plan = makePlan([...samplePapers, samplePapers[0]], total);
      expect(plan.map((x) => x.id)).toEqual([
        "distinct",
        "count",
        "null",
        "binary",
      ]);
      expect(plan.map((x) => x.hits.length)).toEqual([3, 3, 2, 2]);
      expect(plan.reduce((s, u) => s + u.minutes, 0)).toBe(total);
      expect(plan.every((u) => u.minutes >= 1)).toBe(true);
      expect(plan[0].hits[0].quote).toContain("DISTINCT score");
    }
  });
  it("excludes unrelated text and distinguishes binary search trees", () => {
    const other = {
      title: "Other",
      id: "x",
      text: "Count the ways to prove the null hypothesis. Explain binary search trees.",
    };
    expect(makePlan([other], 15)).toEqual([]);
    expect(
      makePlan([{ ...other, text: "Trace binary search." }], 15)[0].minutes,
    ).toBe(15);
  });
  it("checks generated variations against SQLite and avoids adjacent-only and subtract-one shortcuts", async () => {
    for (let n = 0; n < 9; n++) {
      for (const id of ["count", "distinct", "null"] as const) {
        const d = makeDrill(id, n);
        expect(new Set(d.choices).size).toBe(d.choices.length);
        expect(d.choices).toContain(d.answer);
        const actual = await runSQL(d.cells);
        expect(Number(d.answer)).toBe(
          actual[id === "distinct" ? 2 : d.prompt.includes("COUNT(*)") ? 0 : 1],
        );
        if (id === "distinct") {
          const present = d.cells.filter((v) => v !== null);
          expect(Number(d.answer)).toBeLessThan(present.length - 1);
          expect(present.every((v, i) => v !== present[i - 1])).toBe(true);
        }
      }
    }
  });
  it("includes both binary search misses and successes", () => {
    expect([0, 1, 2, 3].map((i) => makeDrill("binary", i).answer)).toEqual([
      "Missed",
      "Found on the first probe",
      "Missed",
      "Found later",
    ]);
  });
});
