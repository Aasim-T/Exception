/// <reference types="vite/client" />
import initSqlJs from "sql.js";
import wasmUrl from "sql.js/dist/sql-wasm-browser.wasm?url";

export type Cell = number | null;
/** Row count, recorded marks, distinct recorded marks. */
export type Counts = [number, number, number];
export type Goal = "duplicates" | "missing";
type Parsed = { rows: Cell[]; query: 0 | 1 | 2 } | { error: string };

const MAX_ROWS = 100;
const isCell = (v: Cell) => v === null || Number.isSafeInteger(v);
const valid = (rows: Cell[]) =>
  Array.isArray(rows) &&
  rows.length <= MAX_ROWS &&
  Array.from(rows).every(isCell);

let sqlite: ReturnType<typeof initSqlJs> | undefined;

/** Cache the runtime only. Each run uses a fresh database and fixed SQL. */
export async function runSQL(rows: Cell[]): Promise<Counts> {
  if (!valid(rows))
    throw new Error("Use up to 100 whole numbers or NULL values.");
  const snapshot = rows.slice();
  if (!sqlite) {
    // Node loads the WASM next to sql.js. Vite supplies its bundled URL on the web.
    sqlite = initSqlJs(
      import.meta.env.SSR ? {} : { locateFile: () => wasmUrl },
    ).catch((error: unknown) => {
      sqlite = undefined;
      throw error;
    });
  }
  const SQL = await sqlite;
  const db = new SQL.Database();
  try {
    db.run("CREATE TABLE scores (marks INTEGER)");
    const insert = db.prepare("INSERT INTO scores (marks) VALUES (?)");
    try {
      for (const cell of snapshot) insert.run([cell]);
    } finally {
      insert.free();
    }
    const result = db.exec(
      "SELECT COUNT(*), COUNT(marks), COUNT(DISTINCT marks) FROM scores",
    );
    const [all, recorded, distinct] = result[0].values[0];
    return [Number(all), Number(recorded), Number(distinct)];
  } finally {
    db.close();
  }
}

/** A single violation isolates one condition. A mixed failure demonstrates neither alone. */
export function qualifies(rows: Cell[], goal: Goal): boolean {
  if (!valid(rows)) return false;
  const recorded = rows.filter((value) => value !== null);
  const missing = recorded.length < rows.length;
  const duplicates = new Set(recorded).size < recorded.length;
  if (goal === "duplicates") return duplicates && !missing;
  return goal === "missing" && missing && !duplicates;
}

const exampleError = {
  error:
    "Use one comma-separated list of integers or NULL and one COUNT expression. Try “82, 76, 91. COUNT(DISTINCT marks)”.",
};

/**
 * A narrow passage reader, not a SQL interpreter. Only the column values and
 * the chosen COUNT form cross the boundary into the lesson. Drop a stated
 * output rather than treating it as another row or trusting it as evidence.
 */
export function parseSource(text: string): Parsed {
  if (!text.trim() || text.length > 6000) return exampleError;
  if (
    /\b(?:where|group\s+by|having|join|union|intersect|except|over|filter|limit|offset|order\s+by|drop|delete|insert|update|create|attach|pragma)\b/i.test(
      text,
    )
  ) {
    return {
      error:
        "This lab supports a single unfiltered table. Remove filters, joins, grouping and other SQL operations.",
    };
  }
  const call = /\bcount\s*\(\s*(\*|(?:(distinct)\s+)?[a-z_]\w*)\s*\)/i;
  const match = text.match(call);
  if (
    !match ||
    (text.match(/\bcount\s*\(/gi) || []).length !== 1 ||
    /^distinct$/i.test(match[1])
  ) {
    return {
      error:
        "Include exactly one expression such as COUNT(*), COUNT(marks) or COUNT(DISTINCT marks).",
    };
  }
  // Only the supplied column can be mapped to marks. SQLite also accepts
  // literals and hidden row identifiers here, with different counting rules.
  const column = match[1].replace(/^distinct\s+/i, "");
  if (/^(null|true|false|current_date|current_time|current_timestamp|rowid|oid|_rowid_)$/i.test(column)) {
    return {
      error: `${column} is a literal or row identifier in this lab. Choose COUNT(*) or a column such as COUNT(marks).`,
    };
  }
  const query = match[1] === "*" ? 0 : match[2] ? 2 : 1;
  const body = text
    .replace(call, " COUNT_RESULT ")
    .replace(
      /COUNT_RESULT\s*(?:returns?|returned|gives?|yields?|outputs?|equals?|is|=|→)\s*[:=]?\s*\d+\b/i,
      " COUNT_RESULT ",
    )
    .trim();

  // Use a single candidate span so unrelated quantities cannot become data.
  const values = Array.from(body.matchAll(/[+-]?\d+|\bnull\b/gi));
  if (!values.length) {
    if (/^[^\[\]]*\[\s*\][^\[\]]*$/.test(body)) return { rows: [], query };
    return exampleError;
  }
  if (values.length > MAX_ROWS)
    return { error: "Use at most 100 values in one example." };

  const first = values[0];
  const last = values[values.length - 1];
  const before = body.slice(0, first.index);
  const after = body.slice(last.index! + last[0].length);
  if (body.includes("[") || body.includes("]")) {
    if (!/^[^\[\]]*\[\s*$/.test(before) || !/^\s*\][^\[\]]*$/.test(after))
      return exampleError;
  } else {
    // Reject bad signs, decimals, missing cells, and unsupported trailing tokens.
    if (/[\w.,+\-]$|,\s*$/.test(before) || /^\w|^\s*and\b/i.test(after))
      return exampleError;
    if (
      /^\s*,/.test(after) &&
      !/^\s*,\s*(?:what|how|which|does|find|compute|select|count_result)\b/i.test(
        after,
      )
    )
      return exampleError;
  }

  const rows: Cell[] = [];
  let end = first.index!;
  for (const value of values) {
    const gap = body.slice(end, value.index);
    if (rows.length && !/^\s*(?:,\s*(?:and\s+)?|and\s+)$/i.test(gap))
      return exampleError;
    const cell = /^null$/i.test(value[0]) ? null : Number(value[0]);
    if (!isCell(cell))
      return {
        error: "Use whole numbers within the safe integer range, or NULL.",
      };
    rows.push(cell);
    end = value.index! + value[0].length;
  }
  return { rows, query };
}
