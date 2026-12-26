import { describe, expect, it } from "vitest";
import { makeSchedule } from "../src/schedule";

describe("Effective Learner", () => {
  it("keeps a real break and a recall task within every budget", () => {
    for (let mins = 5; mins <= 180; mins++) {
      const { blocks } = makeSchedule(1, mins, [], [])[0];
      expect(blocks.reduce((n, b) => n + b.minutes, 0)).toBe(mins);
      expect(
        blocks.every(
          (b) =>
            Number.isInteger(b.minutes) && b.minutes > 0 && b.minutes <= 25,
        ),
      ).toBe(true);
      expect(blocks.some((b) => b.rest)).toBe(true);
      expect(blocks.at(-1)?.title).toBe("Recall");
      expect(blocks.every((b) => Boolean(b.detail))).toBe(true);
    }
  });
  it("uses different prompts and favors an unresolved topic", () => {
    const plan = makeSchedule(30, 30, ["search"], []);
    expect(new Set(plan.map((d) => d.task)).size).toBe(30);
    expect(plan[0].topic).toBe("search");
    expect(plan.filter((d) => d.topic === "search")).toHaveLength(20);
    expect(plan[2].topic).toBe("search");
  });
  it("leaves a demonstrated topic for later and alternates after both are complete", () => {
    expect(makeSchedule(1, 20, ["sql"], ["sql"])[0].topic).toBe("search");
    expect(makeSchedule(1, 20, ["search"], ["search"])[0].topic).toBe("sql");
    expect(
      makeSchedule(2, 20, [], ["sql", "search"]).map((d) => d.topic),
    ).toEqual(["sql", "search"]);
  });
  it("handles absent evidence, shorter days and invalid saved values", () => {
    expect(makeSchedule(2, 10, [], []).map((d) => d.topic)).toEqual([
      "sql",
      "search",
    ]);
    expect(makeSchedule(0, -1, [], [])[0].minutes).toBe(5);
    expect(makeSchedule(NaN, 600, [], [])[0].minutes).toBe(180);
    expect(makeSchedule(40, 20, [], [])).toHaveLength(30);
  });
});
