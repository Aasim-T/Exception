export type Profile = {
  name: string;
  course: string;
  college: string;
  score: string;
  slot: string;
  syllabus: string;
  days: number;
  minutes: number;
};
export const blank: Profile = {
  name: "",
  course: "",
  college: "",
  score: "",
  slot: "",
  syllabus: "",
  days: 7,
  minutes: 30,
};
export type Session = {
  signedIn: boolean;
  scope: string;
  ai: boolean;
  profile: Profile | null;
  error?: boolean;
  login?: boolean;
};
export type Material = {
  id: string;
  title: string;
  text: string;
  kind: "Paper" | "Notes" | "Syllabus";
  active: boolean;
};
export type MaterialEdit =
  | { type: "add"; material: Material }
  | { type: "select"; id: string; active: boolean }
  | { type: "remove"; id: string };

export function decodeMaterials(raw: string | null): Material[] {
  const items = JSON.parse(raw ?? "[]");
  if (!Array.isArray(items) || !items.every(m =>
    m && typeof m.id === "string" && m.id !== "profile" &&
    typeof m.title === "string" && typeof m.text === "string" &&
    typeof m.active === "boolean" && ["Notes", "Paper", "Syllabus"].includes(m.kind)
  )) throw Error("Invalid saved materials");
  return items;
}

// Only change the targeted document, even when another tab edited the list.
export function editMaterials(items: Material[], edit: MaterialEdit): Material[] {
  switch (edit.type) {
    case "add": {
      const text = edit.material.text.trim();
      return items.some(m => m.id === edit.material.id || m.text.trim() === text)
        ? items : [...items, edit.material];
    }
    case "select":
      return items.map(m => m.id === edit.id ? { ...m, active: edit.active } : m);
    case "remove":
      return items.filter(m => m.id !== edit.id);
  }
}
export type Activity = {
  days: string[];
  results: Record<string, { day: string; correct: boolean }>;
};
export const empty: Activity = { days: [], results: {} };
export function localDay(d = new Date()) {
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].join("-");
}
export function streak(a: Activity, date = new Date()) {
  const days = new Set(a.days),
    d = new Date(date);
  if (!days.has(localDay(d))) d.setDate(d.getDate() - 1);
  let count = 0;
  while (days.has(localDay(d))) {
    count++;
    d.setDate(d.getDate() - 1);
  }
  return count;
}
export function practice(
  a: Activity,
  topic: string,
  correct: boolean,
  date = new Date(),
) {
  const day = localDay(date);
  return {
    days: [...new Set([...a.days, day])],
    results: { ...a.results, [topic]: { day, correct } },
  };
}
export function read<T>(key: string, fallback: T): T {
  try {
    return JSON.parse(localStorage.getItem(key) || "null") ?? fallback;
  } catch {
    return fallback;
  }
}
export function write(key: string, data: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}
export async function request(path: string, method: string, data?: unknown) {
  const r = await fetch("/api/" + path, {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
    signal: AbortSignal.timeout(16000),
  });
  if (!r.ok) throw Error("Could not save");
  return r.json();
}
export async function session(): Promise<Session> {
  const base = { signedIn: false, scope: "guest", ai: false, profile: null };
  // The public static build has no account server. Keep authenticated builds
  // on their existing sign-in and error paths, including during outages.
  if (import.meta.env.MODE === "public-demo")
    return { ...base, profile: read("guest.profile", null) };
  try {
    const r = await fetch("/api/me", {
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    });
    if (r.status === 401) return { ...base, login: true };
    if (r.ok && r.headers.get("content-type")?.includes("application/json")) {
      const account=await r.json();
      if (account.localDemo && location.hostname==="127.0.0.1")
        return {...base,ai:!!account.ai,profile:read("guest.profile",null)};
      return account;
    }
    if (
      import.meta.env.DEV ||
      ["localhost", "127.0.0.1"].includes(location.hostname)
    )
      return { ...base, profile: read("guest.profile", null) };
  } catch {}
  return { ...base, error: true, scope: "offline" };
}
// Split long lines at token boundaries. Original page offsets stay in UTF-16
// units so the source reader can use slice() without reconstructing text.
function chunks(page:string) {
  const result:{text:string;offset:number}[]=[];
  for(const line of page.matchAll(/[^\n]+/g)){
    const text=line[0];
    let start=0;
    while(start<text.length){
      let end=Math.min(start+620,text.length);
      if(end<text.length){
        if(/[\uD800-\uDBFF]/.test(text[end-1])) end--;
        if(/^[\p{L}\d]/u.test(text.slice(end,end+2))){
          const tail=text.slice(start,end).match(/[\p{L}\d]+$/u);
          if(tail) end-=tail[0].length;
        }
      }
      if(end===start){
        // A single token longer than the excerpt cannot match a whole query term.
        start+=text.slice(start).match(/^[\p{L}\d]+/u)![0].length;
        continue;
      }
      const piece=text.slice(start,end);
      if(piece.trim()) result.push({text:piece,offset:line.index!+start});
      start=end;
    }
  }
  return result;
}
export function passages(list: Material[]) {
  return list
    .filter((m) => m.active)
    .flatMap((m) =>
      m.text.split("\f").flatMap((p, i) =>
        chunks(p)
          .map((match) => ({
            id: m.id,
            title: m.title,
            page: i + 1,
            offset: match.offset,
            text: match.text,
          })),
      ),
    );
}
export function matches(list: Material[], q: string) {
  const skip = new Set(
    "what when where which why how does is are do and the can from a with for about in to of my this me explain".split(
      " ",
    ),
  );
  const terms = [...new Set(q.toLowerCase().match(/[\p{L}\d]+/gu))].filter(
    (t) => !skip.has(t),
  );
  return passages(list)
    .map((p) => {
      const words = new Set(p.text.toLowerCase().match(/[\p{L}\d]+/gu));
      return { ...p, score: terms.filter((t) => words.has(t)).length };
    })
    .filter((p) => p.score)
    .sort((a, b) => b.score - a.score)
    .slice(0, 8);
}

// Preserve follow-up at the level of the missed concept. Lab results are distinct.
export function planSignals(a: Activity, today: string, tracked: string[] = []) {
  const weak = new Set<string>(),
    done = new Set<string>();
  for (const [key, result] of Object.entries(a.results)) {
    const topic = key.split("/")[0];
    if (topic !== "sql" && topic !== "search") continue;
    // Old topic-wide summaries cannot override a more specific review state.
    if (!result.correct && (tracked.includes(key) ||
        (key===topic && tracked.some(k=>k.startsWith(topic+"/"))))) continue;
    if (!result.correct) weak.add(topic);
    else if (result.day === today) done.add(topic);
  }
  for (const topic of weak) done.delete(topic);
  return { weak: [...weak], done: [...done] };
}
