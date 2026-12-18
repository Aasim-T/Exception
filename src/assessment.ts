import type { Cell } from "./engine";

// Each list contains separated repeats and multiple NULLs. Merely discounting
// one duplicate, or comparing adjacent cells, cannot recover these counts.
export const inventory: Cell[] = [105, 107, 121, 105, null, 107, null, 105];
export const attendance: Cell[] = [
  41,
  null,
  18,
  0,
  41,
  null,
  6,
  18,
  41,
  8,
  6,
  null,
];

export const rules = {
  present: "Every row has a value. Repeated values are allowed.",
  complete: "Every row has a value, and each value occurs only once.",
  unique: "Recorded values are unique. Missing values are allowed.",
  adjacent: "Every row has a value, and consecutive values always differ.",
};
export type Rule = keyof typeof rules;
export const feedback: Record<Rule, string> = {
  present:
    "Two rows with the same value count as two records but only one distinct value.",
  complete:
    "With no missing or repeated values, each row contributes exactly once to all three counts.",
  unique:
    "A NULL contributes to COUNT(*) but adds nothing to either count of values.",
  adjacent:
    "Even separated repeats count once under DISTINCT. For example, 4, 7, 4 gives three rows but only two distinct values.",
};
export function passed(answers: number[], expected: number[], rule: Rule) {
  return (
    rule === "complete" &&
    answers.length === 3 &&
    expected.length === 3 &&
    answers.every((x, i) => x === expected[i])
  );
}

/** Match only explicit output forms supported by the pasted example reader. */
export function sourceCheck(text: string, actual?: number) {
  if (actual === undefined) return;
  const match = text.match(
    /\bcount\s*\(\s*(?:\*|(?:distinct\s+)?[a-z_]\w*)\s*\)\s*(?:returns?|returned|gives?|yields?|outputs?|equals?|is|=|→)\s*[:=]?\s*(\d+)\b/i,
  );
  if (!match) return;
  const stated = match[1];
  return {
    matches: Number(stated) === actual,
    message:
      Number(stated) === actual
        ? `SQLite confirms the stated result of ${stated}.`
        : `Source discrepancy. The passage states ${stated}, but SQLite returns ${actual} for the original data. Check the values and the query in the passage.`,
  };
}
