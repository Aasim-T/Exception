import { it, expect } from "vitest";
import { makePlan, makeDrill } from "../src/quickLogic";
import { practice, empty, planSignals, matches, localDay } from "../src/study";
import { makeSchedule } from "../src/schedule";
function topics(text: string) {
  return makePlan([{ title: "Fictional paper", text, id: "sample" }], 15).map(
    (u) => u.id,
  );
}
it("keeps a missed concept after a correct answer on another SQL concept", () => {
  const a = practice(practice(empty, "sql/distinct", false), "sql/count", true);
  const { weak, done } = planSignals(a, localDay());
  expect(weak).toContain("sql");
  expect(done).not.toContain("sql");
  expect(makeSchedule(2, 30, weak, done)[0].topic).toBe("sql");
  const updated = planSignals(practice(a, "sql/distinct", true), localDay());
  expect(updated.weak).not.toContain("sql");
  expect(updated.done).toContain("sql");
});
it("keeps existing topic-level practice data usable", () => {
  const a = practice(practice(empty, "sql", true), "video-search", false);
  expect(planSignals(a, localDay())).toEqual({ weak: [], done: ["sql"] });
});
it("reads binary search across wrapped lines and excludes trees", () => {
  expect(topics("Use binary\nsearch on this list.")).toEqual(["binary"]);
  expect(topics("Define binary\nsearch\ntrees.")).toEqual([]);
});
it("recognizes wrapped DISTINCT in PDF-like text", () => {
  expect(topics("Explain SQL COUNT\n(DISTINCT student_id).")).toContain(
    "distinct",
  );
  expect(topics("Use COUNT(\r\n DISTINCT marks)")).toContain("distinct");
});
it("does not assign unrelated examples to SQL", () => {
  expect(
    topics("Discuss how missing data affects regression analysis."),
  ).toEqual([]);
  expect(topics("Count the number of rows in a theatre seating plan.")).toEqual(
    [],
  );
  expect(topics("Count the number of rows in the SQL table.")).toContain(
    "count",
  );
  expect(topics("Explain missing data in an SQL table.")).toContain("null");
});
it("finds COUNT as a term, never as part of discount", () => {
  const doc = {
    id: "e",
    title: "Sample",
    kind: "Notes" as const,
    active: true,
    text: "Calculate a discount on a bicycle.\nCOUNT(*) counts rows.",
  };
  expect(matches([doc], "count").map((h) => h.text)).toEqual([
    "COUNT(*) counts rows.",
  ]);
});
it("avoids the old repetition of the same input after 20 rounds", () => {
  for (const unit of ["count", "null", "distinct", "binary"] as const) {
    expect(makeDrill(unit, 0).cells).not.toEqual(makeDrill(unit, 20).cells);
  }
});
