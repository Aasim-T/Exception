import type { Cell, Counts, Goal } from "./engine";
import { rules, sourceCheck, type Rule } from "./assessment";
export type Citation = {id:string;title:string;page:number;offset:number;text:string};
export type Source = {
  citation?: Citation;
  text: string;
  rows: Cell[];
  query: number;
  verifiedCount?: number;
};
export type Attempt = {
  rows: Cell[];
  predicted: number[];
  actual: Counts;
  hint: boolean;
  goal: Goal | "explore";
  time: number;
};
export type Test = {
  consulted?: boolean;
  rule?: Rule;
  rows?: Cell[];
  answers: number[];
  expected: number[];
  reason: string;
  time: number;
};
export type Entry = {
  id: number;
  consultedAt?: number;
  source: Source;
  claim: string;
  rule: string;
  dup: string;
  missing: string;
  attempts: Attempt[];
  transfer?: Test;
  review?: Test;
};
export const sample: Source = {
  text: "A marks table contains 82, 76 and 91. COUNT(DISTINCT marks) returns 3.",
  rows: [82, 76, 91],
  query: 2,
};
export const labels = ["COUNT(*)", "COUNT(marks)", "COUNT(DISTINCT marks)"];
export const names = ["all rows", "recorded marks", "distinct recorded marks"];
export function listing(v: Cell[]) {
  return "[" + v.map((n) => (n === null ? "NULL" : n)).join(", ") + "]";
}
export const delay = 48 * 60 * 60 * 1000;
export function exportNote(e: Entry) {
  const audit = sourceCheck(e.source.text, e.source.verifiedCount);
  const s = [
    "# Exception • SQL lab",
    new Date(e.id).toLocaleString(),
    "## Original source",
    ...(e.source.citation ? [e.source.citation.title+" · p. "+e.source.citation.page+" · offset "+e.source.citation.offset] : []),
    e.source.text,
    "Mapped to marks " + listing(e.source.rows),
    ...(audit ? [audit.message] : []),
    "## My initial interpretation",
    e.claim,
    "## Revised rule",
    e.rule,
    "Why duplicates matter — " + e.dup,
    "Why missing values matter — " + e.missing,
    "## My experiments",
    labels.join(" / "),
    ...e.attempts.map((a, i) =>
      [
        i + 1 + ". " + a.goal + " " + listing(a.rows),
        "Prediction " + a.predicted.join(" / "),
        "SQLite " + a.actual.join(" / "),
        a.hint ? "Hint used" : "No hint",
      ].join(" · "),
    ),
  ];
  for (const [k, t] of [
    ["Inventory", e.transfer],
    ["Attendance", e.review],
  ] as const)
    if (t)
      s.push(
        "## " + k,
        ...(t.consulted
          ? ["Earlier evidence opened before this review."]
          : []),
        ...(t.rows ? ["Data " + listing(t.rows)] : []),
        "My counts " + t.answers.join(", "),
        "SQLite " + t.expected.join(", "),
        ...(t.rule
          ? [
              "My condition — " + rules[t.rule],
              t.rule === "complete"
                ? "Correct condition"
                : "Correct condition — " + rules.complete,
            ]
          : []),
        "My explanation (self-review) — " + t.reason,
      );
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([s.join("\n\n")], { type: "text/plain" }),
  );
  a.download = "Exception-" + e.id + ".txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 2000);
}
export function isDue(created: number, now: number) {
  return now >= created + delay;
}
