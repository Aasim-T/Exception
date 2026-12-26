import { trace } from "./searchLogic";

export type Paper = { id: string; title: string; text: string };
export type Topic = "sql" | "search";
type Unit = "count" | "distinct" | "null" | "binary";
export const samplePapers: Paper[] = [
  {
    id: "demo-a",
    title: "Practice paper A",
    text: "Q1. Compare COUNT(*) and COUNT(mark) when a field is NULL.\nQ2. Predict COUNT(DISTINCT score) for 1, 1, 2.\nQ3. Trace binary search on five numbers.",
  },
  {
    id: "demo-b",
    title: "Practice paper B",
    text: "Q1. What does COUNT(DISTINCT id) return for repeated IDs?\nQ2. Why does binary search require an ordered array?",
  },
  {
    id: "demo-c",
    title: "Practice paper C",
    text: "Q1. Write a SQL query to count all rows.\nQ2. How does COUNT(DISTINCT price) treat NULL values?",
  },
];

type Definition = {
  id: Unit;
  topic: Topic;
  name: string;
  activity: string;
  pattern: RegExp;
};
const definitions: Definition[] = [
  {
    id: "distinct",
    topic: "sql",
    name: "Distinct values",
    activity: "Separate repeats and count each recorded value once.",
    pattern:
      /\b(?:count\s*\(\s*distinct|select\s+distinct|distinct\s+(?:values?|rows?|count|records?|entries|elements)|duplicate\s+(?:values?|rows?|entries|records?)|(?:duplicates?|distinct)\b(?=.{0,70}\b(?:count|sql|column|table)\b)|(?:sql|count|column|table)\b.{0,70}\b(?:duplicates?|distinct)\b)/i,
  },
  {
    id: "null",
    topic: "sql",
    name: "Missing values",
    activity: "Separate NULL from zero and compare the two counts.",
    pattern:
      /\b(?:nulls?(?!\s+(?:hypotheses|hypothesis|pointer|set|space|vector)\b)|missing\s+(?:data|values?|marks?|entries))\b/i,
  },
  {
    id: "count",
    topic: "sql",
    name: "SQL row counts",
    activity: "Compare row count with the count of a column.",
    pattern:
      /\b(?:count\s*\(|sql\b.{0,70}\bcount\b|count\s+(?:(?:all|the|table|of|number)\s+){0,4}(?:rows?|records?|function|columns?)\b|aggregate\s+functions?\b.{0,60}\bcount\b)/i,
  },
  {
    id: "binary",
    topic: "search",
    name: "Binary search",
    activity: "Trace the middle probe. Try an out-of-order array.",
    pattern: /\bbinary[\s-]+search\b(?!\s+trees?\b)/i,
  },
];
export function makePlan(papers: Paper[], minutes: number) {
  const unique = [...new Map(papers.map((p) => [p.id, p])).values()];
  const sources = unique.map((paper) => ({
    ...paper,
    lines: paper.text
      .replace(/\b(binary)[ \t]*\r?\n[ \t]*(?=search\b)/gi, "$1 ")
      .replace(/\b(search)[ \t]*\r?\n[ \t]*(?=trees?\b)/gi, "$1 ")
      .replace(/\b(count)[ \t]*\r?\n[ \t]*(?=\()/gi, "$1 ")
      .replace(/\([ \t]*\r?\n[ \t]*(?=distinct\b)/gi, "(")
      .split(/[\r\n]+|(?<=\?)\s+/)
      .map((line) => line.trim())
      .filter(Boolean),
  }));
  const ranked = definitions
    .map((def) => {
      const hits = sources.flatMap((paper) => {
        for (const [index, line] of paper.lines.entries()) {
          const match = line.search(def.pattern);
          if (match < 0) continue;
          // Ambiguous everyday language needs supporting database context.
          const database =
            /\b(?:sql|dbms|database|select|query|tables?|columns?|aggregate)\b|\bcount\s*\(/i.test(
              line,
            );
          if (def.id === "count" && !database && !/\brecords?\b/i.test(line))
            continue;
          if (
            def.id === "null" &&
            !database &&
            /\bmissing\s+(?:data|values?)\b/i.test(line)
          )
            continue;
          if (
            def.id === "null" &&
            !/\b(?:count|sql|columns?|rows?|records?|databases?|tables?|aggregates?|dbms|select|missing)\b/i.test(
              line,
            ) &&
            !/\bnulls?\s+(?:values?|entries)\b/i.test(line)
          )
            continue;
          const first = Math.max(0, match - 64);
          const quote =
            (first ? "…" : "") +
            line.slice(first, first + 190) +
            (line.length > first + 190 ? "…" : "");
          return [
            { id: paper.id, title: paper.title, quote, position: index + 1 },
          ];
        }
        return [];
      });
      return { ...def, hits, minutes: 1 };
    })
    .filter((d) => d.hits.length)
    .sort((a, b) => b.hits.length - a.hits.length);
  const total = ranked.reduce((n, t) => n + t.hits.length, 0);
  const left = Math.max(0, Math.round(minutes) - ranked.length);
  const fractions = ranked
    .map((d) => {
      const quota = (left * d.hits.length) / total;
      d.minutes += Math.floor(quota);
      return { d, rest: quota - Math.floor(quota) };
    })
    .sort((a, b) => b.rest - a.rest);
  const extra = Math.round(minutes) - ranked.reduce((n, t) => n + t.minutes, 0);
  fractions.slice(0, extra).forEach((x) => x.d.minutes++);
  return ranked;
}

export type Drill = {
  id: Unit;
  topic: Topic;
  prompt: string;
  cells: (number | null)[];
  choices: string[];
  answer: string;
  feedback: string;
};

export function makeDrill(id: Unit, seed: number): Drill {
  const a = 1 + ((seed * 7) % 83),
    b = a + 4,
    c = a + 9,
    d = a + 13;
  const variant = seed % 4;
  if (id === "binary") {
    const cells = [
      [a, c, b, d],
      [a, c, b, d],
      [a, d, b, c],
      [a, b, c, d],
    ][variant];
    const target = [b, c, c, d][variant];
    const steps = trace(cells, target, "binary");
    const found = steps.at(-1)?.action === "hit";
    return {
      id,
      topic: "search",
      cells,
      prompt:
        "Search for " +
        target +
        " using binary search. When there are two middle values, choose the left one. What happens?",
      choices: ["Found on the first probe", "Found later", "Missed"],
      answer: found
        ? steps.length === 1
          ? "Found on the first probe"
          : "Found later"
        : "Missed",
      feedback:
        "Values checked in order: " +
        steps.map((s) => cells[s.index]).join(", ") +
        ". " +
        (found
          ? "A successful lookup alone cannot establish that the array is sorted."
          : "The first probe is too large, so the search discards the right side containing " +
            target +
            "."),
    };
  }
  const distinct = id === "distinct";
  // Keep each drill aligned with its follow-up. The NULL unit asks COUNT(score).
  const all = id === "count";
  const cells = distinct
    ? [
        [a, b, a, c, b],
        [a, b, c, a, b, a],
        [a, b, null, a, b],
        [a, b, a, b, a, c, d],
      ][variant]
    : [
        [null, a, 0, null, b],
        [0, null, b, a, null, a],
        [a, null, null, 0, null],
        [b, a, b, 0, null, null],
      ][variant];
  const recorded = cells.filter((n) => n !== null);
  const unique = [...new Set(recorded)];
  const n = all ? cells.length : distinct ? unique.length : recorded.length;
  const query = all
    ? "COUNT(*)"
    : distinct
      ? "COUNT(DISTINCT score)"
      : "COUNT(score)";
  const options = [
    ...new Set([
      n,
      cells.length,
      cells.length - 1,
      recorded.length,
      n - 1,
      n + 1,
    ]),
  ].slice(0, 4);
  const shifted = options.slice(variant).concat(options.slice(0, variant));
  return {
    id,
    topic: "sql",
    cells,
    prompt: "What does " + query + " return for this score column?",
    choices: shifted.map(String),
    answer: String(n),
    feedback: all
      ? "COUNT(*) includes every row, even the rows with NULL."
      : distinct
        ? "The distinct recorded values are " +
          unique.join(", ") +
          ". Repeats count once even when separated. Skip every NULL."
        : "COUNT(score) keeps " +
          recorded.join(", ") +
          ". Zero and repeats count. Skip all " +
          (cells.length - recorded.length) +
          " NULL entries.",
  };
}
