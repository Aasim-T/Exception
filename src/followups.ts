import { trace } from "./searchLogic";

export const concepts = {
  "sql/distinct": "Distinct values",
  "sql/count": "Counting rows",
  "sql/null": "NULL and recorded values",
  "sql/rule": "When three counts agree",
  "sql/missing-codes": "Missing records and repeats",
  "search/binary": "Binary search and ordering",
} as const;
export type Skill = keyof typeof concepts;
export const skills = Object.keys(concepts) as Skill[];
export const levels = ["Guessing", "Unsure", "Confident", "Skip"] as const;
export type Confidence = typeof levels[number] | "";
export const wait48 = 48 * 60 * 60 * 1000;
export type Source = "Quick Exam" | "SQL lab" | "SQL notebook" | "Binary search" |
  "Video check" | "Missing Codes" | "Follow-up";
export type Attempt = {
  id: string;
  at: number;
  source: Source;
  correct: boolean;
  confidence?: Confidence;
  estimate?: number;
  // Multi-part SQL questions share one attempt id and one confidence choice.
  parts?: 3 | 4;
  sharedHelp?: boolean;
  helped?: boolean;
  caseId?: number;
};
export type Item = {
  skill: Skill;
  status: "open" | "practising" | "scheduled" | "resolved" | "dismissed";
  reason: "miss" | "help" | "bookmark";
  opened: number;
  first?: { at: number; caseId: number };
  last?: { at: number; caseId: number };
  snooze?: number;
  serial: number;
  current?: { caseId: number; helped: boolean; started: number };
};
export type Book = {
  items: Partial<Record<Skill, Item>>;
  history: Partial<Record<Skill, Attempt[]>>;
};
export const emptyBook: Book = { items: {}, history: {} };
export function dueAt(item: Item) {
  return item.first ? item.first.at + wait48 : undefined;
}
export function stateOf(item: Item, now: number) {
  if (item.status === "dismissed" || item.status === "resolved") return item.status;
  if (item.snooze && item.snooze > now) return "snoozed";
  if (item.status === "scheduled" && now >= (dueAt(item) ?? Infinity)) return "due";
  return item.status;
}
export function activeItems(book: Book, now: number) {
  return Object.values(book.items).filter((x) =>
    !["dismissed", "snoozed", "resolved"].includes(stateOf(x, now)),
  ).sort((a,b) => Number(stateOf(b,now)==="due")-Number(stateOf(a,now)==="due") || a.opened-b.opened);
}
export type Action =
  | { type: "observe"; skill: Skill; attempt: Attempt }
  | { type: "bookmark" | "start" | "snooze" | "resume" | "dismiss" | "delete"; skill: Skill; at: number }
  | { type: "hint"; skill: Skill; caseId: number }
  | { type: "consult"; skill: Skill; at: number }
  | { type: "forget-confidence" };
function open(skill: Skill, reason: Item["reason"], at: number, serial = 0): Item {
  return { skill, reason, opened: at, status: "open", serial };
}
function practise(item: Item): Item {
  return { ...item, status: "practising", first: undefined, last: undefined, snooze: undefined };
}
export function reduceBook(book: Book, action: Action): Book {
  if (action.type === "forget-confidence") {
    const history = {...book.history};
    for (const k of skills) if (history[k])
      history[k] = history[k]!.map(({confidence: _removed, estimate: _estimate, ...rest}) => rest);
    return {...book, history};
  }
  const key = action.skill;
  const old = book.items[key];
  const past = book.history[key] ?? [];
  const items = { ...book.items };
  const history = { ...book.history };
  if (action.type === "delete") {
    delete items[key];
    delete history[key];
    return { items, history };
  }
  if (action.type === "observe") {
    const a = action.attempt;
    if (past.some(p => p.id === a.id)) return book;
    let next = old;
    if (a.source === "Follow-up") {
      const current = old?.current;
      if (!old || !current || current.caseId !== a.caseId || a.at < current.started) return book;
      const helped = !!(current.helped || a.helped);
      const finished = { ...old, current: undefined };
      if (!a.correct || helped) next = practise(finished);
      else if (old.first && old.status === "scheduled") {
        // A case opened before the deadline remains voluntary practice.
        next = current.started >= old.first.at + wait48 && current.caseId !== old.first.caseId
          ? { ...finished, status: "resolved", last: {at:a.at, caseId:current.caseId} }
          : finished;
      } else {
        next = { ...finished, status:"scheduled", first:{at:a.at,caseId:current.caseId} };
      }
      history[key] = [...past, {...a, helped}].slice(-40);
    } else {
      history[key] = [...past, a].slice(-40);
      if (!a.correct || a.helped) {
        const why = a.helped ? "help" : "miss";
        if (!old || old.status === "resolved" || old.status === "dismissed")
          next = open(key, why, a.at, old?.serial);
        else {
          next = { ...practise(old), current: undefined, reason: why,
            status: old.status === "open" ? "open" : "practising" };
        }
      }
    }
    if (next) items[key] = next;
    return {history, items};
  }
  if (action.type === "bookmark") {
    if (!old || old.status === "resolved" || old.status === "dismissed")
      items[key] = open(key, "bookmark", action.at, old?.serial);
    else items[key] = {...old, snooze:undefined};
  } else if (old) {
    if (action.type === "consult") {
      const deadline=dueAt(old);
      // Snoozing only hides the reminder. It cannot change the evidence required.
      if ((old.status==="scheduled" && deadline!==undefined && action.at>=deadline) || old.current) {
        items[key]={...practise(old),reason:"help",snooze:old.snooze,
          current:old.current?{...old.current,helped:true}:undefined};
      }
    } else if (action.type === "dismiss") {
      items[key] = {...practise(old), current:undefined, status:"dismissed"};
    } else if (action.type === "resume") {
      items[key] = {...old, status:old.status === "dismissed" ? "open" : old.status, snooze:undefined};
    } else if (action.type === "snooze") {
      items[key] = {...old, snooze:action.at + wait48/2};
    } else if (action.type === "hint" && old.current?.caseId === action.caseId) {
      items[key] = {...practise(old), current:{...old.current, helped:true}};
    } else if (action.type === "start" && old.status !== "dismissed" && old.status !== "resolved") {
      const due = dueAt(old);
      const stale = due && action.at >= due && old.current && old.current.started < due;
      const serial = old.current && !stale ? old.serial : old.serial + 1;
      items[key] = {...old, status:old.first ? "scheduled":"practising", serial, snooze:undefined,
        current:old.current && !stale ? old.current : {caseId:serial, started:action.at, helped:false}};
    }
  }
  return {items,history};
}

// Untrusted browser storage must never supply a passing result or a UI label
// for an unknown skill. Reject structurally incomplete records on load.
export function parseBook(raw: string | null): Book {
  if (!raw) return emptyBook;
  const data = JSON.parse(raw);
  if (!data?.items || !data?.history) throw Error("Unreadable follow-ups");
  const book: Book = {items:{},history:{}};
  for (const key of skills) {
    const x = data.items[key], h = data.history[key];
    if (x) {
      if (x.skill !== key || !Number.isSafeInteger(x.serial) || x.serial < 0 ||
          !Number.isFinite(x.opened) || !["miss","help","bookmark"].includes(x.reason) ||
          !["open","practising","scheduled","resolved","dismissed"].includes(x.status) ||
          (!!x.first !== ["scheduled","resolved"].includes(x.status)) ||
          (x.first && (!Number.isFinite(x.first.at) || !Number.isSafeInteger(x.first.caseId))) ||
          (x.status === "resolved" && (!Number.isFinite(x.last?.at) ||
            x.last.at < x.first.at + wait48 || !Number.isSafeInteger(x.last.caseId) || x.last.caseId === x.first.caseId)) ||
          (x.current && (x.current.caseId !== x.serial || !Number.isFinite(x.current.started) ||
            typeof x.current.helped !== "boolean")) ||
          (x.snooze !== undefined && !Number.isFinite(x.snooze))) throw Error("Unreadable idea");
      book.items[key] = x;
    }
    if (h) {
      if (!Array.isArray(h) || h.some(a => !a || typeof a.id !== "string" || typeof a.source !== "string" ||
        !Number.isFinite(a.at) || typeof a.correct !== "boolean" ||
        (a.confidence && !(levels as readonly string[]).includes(a.confidence)))) throw Error("Unreadable attempts");
      book.history[key] = h.slice(-40);
    }
  }
  return book;
}

export function checkFor(skill: Skill, id: number) {
  const a = 10 + id * 3, b = a + 1, c = a + 2;
  const values = id % 3 === 1 ? [a,b,a,null,0] : id % 3 === 2
    ? [0,a,null,b,a,b,c] : [null,a,b,null,a,0];
  const recorded = values.filter(v => v !== null);
  const unique = new Set(recorded).size;
  const shared = "[" + values.map(v=>v ?? "NULL").join(", ") + "]";
  let input = shared;
  let prompt: string, answer: number, why: string, distractor: string, hint: string, tip: string;
  switch (skill) {
    case "sql/distinct":
      prompt="What does COUNT(DISTINCT score) return?";
      answer=unique;
      why="Count each recorded value once, wherever it occurs.";
      distractor="Remove only adjacent repeats and ignore NULL.";
      hint="Look for a value that occurs twice with a gap.";
      tip="Cross out NULL and each later copy. Keep zero.";
      break;
    case "sql/count":
      prompt="What does COUNT(*) return?";
      answer=values.length;
      why="Each row contributes once, even if its value is missing.";
      distractor="Include only rows with a recorded value.";
      hint="Imagine a row number beside every entry.";
      tip="The star counts rows. A NULL still occupies a row.";
      break;
    case "sql/null":
      prompt="What does COUNT(score) return?";
      answer=recorded.length;
      why="Skip NULL and keep zero and every repeated value.";
      distractor="Exclude both zero and NULL because neither adds to a sum.";
      hint="Which entries are actually missing?";
      tip="Cross out only NULL. Count everything left, including zero.";
      break;
    case "sql/rule": {
      const rows = [a,b,a,null,...(id % 2 ? [] : [null,c])];
      input="["+rows.map(v=>v ?? "NULL").join(", ")+"]";
      prompt="How many entries must you replace with fresh, unique numbers to make all three counts agree?";
      answer=rows.length - new Set(rows.filter(v=>v !== null)).size;
      why="Replace each NULL and each extra copy of a recorded number.";
      distractor="Replace only the missing entries. Repeats are harmless.";
      hint="Fix missing values first, then look for repeats.";
      tip="All values must be present and unique. Keep one copy of each number.";
      break;
    }
    case "sql/missing-codes": {
      const n = 8 + id, r = n - (id * 3 % 4);
      input=n+" print jobs · "+r+" recorded codes · "+(r-2)+" distinct codes";
      prompt="How many jobs have a missing code?";
      answer=n-r;
      why="Subtract recorded entries from total jobs.";
      distractor="Subtract distinct codes from total jobs.";
      hint="Two jobs can share a code.";
      tip="A repeated code is still recorded. Which count includes it?";
      break;
    }
    case "search/binary": {
      const list = id % 2 ? [a,c,b,c+1] : [a,b,c+1,c];
      const target = id % 2 ? b : id % 4 ? b : c+1;
      const steps=trace(list,target,"binary");
      input="["+list.join(", ")+"] · Target "+target;
      prompt="How many comparisons does binary search make before it stops? Choose the left midpoint for an even range.";
      answer=steps.length;
      why=steps.at(-1)?.action==="hit" ? "The target is found, even though the array is unsorted." :
        "The target is present, but the first split discards it.";
      distractor=steps.at(-1)?.action==="hit" ? "A hit proves the entire array is sorted." :
        "The search misses because the array has no such value.";
      hint="Mark the middle index, then keep only one side.";
      tip="Count each probe including the last one. Locate the target before deciding why the search stops.";
      break;
    }
  }
  const options = (Math.floor(id * 0.61803398875) + skills.indexOf(skill)) % 2 ? [why,distractor] : [distractor,why];
  return { input,prompt,answer,why,options,hints:[hint,tip] };
}
