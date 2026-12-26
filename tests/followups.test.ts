import { expect,it } from "vitest";
import { activeItems, checkFor, dueAt, emptyBook, levels, parseBook, reduceBook,
  skills, stateOf, wait48, type Book, type Confidence, type Skill } from "../src/followups";
import { runSQL } from "../src/engine";

const k="sql/distinct", start=1700000000000;
function answer(b:Book,correct=false,confidence:Confidence="",helped=false,skill:Skill=k,id="a") {
  return reduceBook(b,{type:"observe",skill,attempt:{at:start,id,source:"Quick Exam",correct,confidence,helped}});
}
function act(b:Book,type:"start"|"dismiss"|"delete"|"resume"|"snooze"|"bookmark",at=start+5) {
  return reduceBook(b,{type,skill:k,at});
}
function check(b:Book,caseId:number,at:number,correct=true) {
  return reduceBook(b,{type:"observe",skill:k,attempt:{id:"test"+caseId,source:"Follow-up",correct,at,caseId}});
}
function reload(b:Book) {return parseBook(JSON.stringify(b));}
const opened=answer(emptyBook);
const running=act(opened,"start");
const scheduled=check(running,1,start+10);
const due=start+10+wait48;
const resolved=check(act(scheduled,"start",due),2,due+5);

it("snoozing cannot hide consultation after the deadline",()=>{
  const hidden=act(scheduled,"snooze",due-5);
  const consult=(at:number)=>reduceBook(hidden,{type:"consult",skill:k,at});
  expect(consult(due-1).items[k]?.first).toEqual(scheduled.items[k]?.first);
  const helped=reload(consult(due));
  expect(stateOf(helped.items[k]!,due)).toBe("snoozed");
  expect(helped.items[k]?.first).toBeUndefined();
  const restored=act(helped,"resume",due+1);
  expect(stateOf(restored.items[k]!,due+1)).toBe("practising");
  const passed=check(act(restored,"start",due+2),2,due+3);
  expect(passed.items[k]?.status).toBe("scheduled");
  expect(dueAt(passed.items[k]!)).toBe(due+3+wait48);
});

it("opening evidence only resets an active case or a due review for the relevant skill",()=>{
  const consult=(book:Book,at:number,skill:Skill=k)=>reduceBook(book,{type:"consult",skill,at});
  expect(consult(scheduled,due-1).items[k]).toEqual(scheduled.items[k]);
  expect(consult(scheduled,due,"search/binary").items[k]).toEqual(scheduled.items[k]);
  const after=reload(consult(scheduled,due));
  expect(after.items[k]).toMatchObject({status:"practising",reason:"help"});
  expect(after.items[k]?.first).toBeUndefined();
  const assisted=reload(consult(act(scheduled,"start",due),due+1));
  expect(assisted.items[k]?.current?.helped).toBe(true);
  expect(check(assisted,2,due+2).items[k]?.status).toBe("practising");
  expect(consult(resolved,due+20).items[k]?.status).toBe("resolved");
});

it.each([...levels,"" as const])("a correct %s answer alone never opens a debt", c=>{
  expect(answer(emptyBook,true,c).items).toEqual({});
  expect(answer(emptyBook,false,c).items[k]?.status).toBe("open");
});
it("opens on a bookmark or a correct answer with help",()=>{
  expect(act(emptyBook,"bookmark").items[k]?.reason).toBe("bookmark");
  expect(answer(emptyBook,true,"Confident",true).items[k]?.reason).toBe("help");
});
it("keeps a single idea through retries, other skills and correct practice",()=>{
  expect(answer(opened)).toBe(opened);
  let b=answer(opened,true,"",false,"sql/count");
  b=answer(b,false,"",false,k,"b");
  b=answer(b,true,"",false,k,"c");
  expect(activeItems(b,due)).toHaveLength(1);
  expect(b.items[k]?.first).toBeUndefined();
  expect(b.history[k]).toHaveLength(3);
});
it("uses the first independent check as the clock, across reloads",()=>{
  expect(dueAt(reload(scheduled).items[k]!)).toBe(due);
  expect(stateOf(scheduled.items[k]!,due-1)).toBe("scheduled");
  expect(stateOf(scheduled.items[k]!,due)).toBe("due");
  expect(reload(resolved).items[k]?.status).toBe("resolved");
  expect(activeItems(resolved,due+6)).toEqual([]);
  expect(answer(resolved,false,"",false,k,"later").items[k]?.status).toBe("open");
});
it("an early task cannot resolve a due item, even if submitted late",()=>{
  const early=act(scheduled,"start",due-1);
  expect(check(early,2,due+5).items[k]?.status).toBe("scheduled");
  const fresh=act(reload(early),"start",due);
  expect(fresh.items[k]?.current?.caseId).toBe(3);
  expect(check(fresh,2,due+6)).toBe(fresh);
  expect(check(fresh,3,due+6).items[k]?.status).toBe("resolved");
});
it("a hint stays attached after closing and reloading the due case",()=>{
  const began=act(scheduled,"start",due);
  const hint=reduceBook(began,{type:"hint",skill:k,caseId:2});
  const result=check(act(reload(hint),"start",due+4),2,due+6);
  expect(result.history[k]!.at(-1)?.helped).toBe(true);
  expect(result.items[k]?.status).toBe("practising");
  expect(result.items[k]?.first).toBeUndefined();
});
it("a failed verification resets the interval and ignores duplicate submissions",()=>{
  const b=check(act(scheduled,"start",due),2,due+1,false);
  expect(check(b,2,due+2)).toBe(b);
  const next=check(act(b,"start",due+3),3,due+4);
  expect(dueAt(next.items[k]!)).toBe(due+4+wait48);
});
it("allows snooze, restore, dismissal and true deletion",()=>{
  const b=act(scheduled,"snooze",due);
  expect(activeItems(b,due+wait48/2-1)).toHaveLength(0);
  expect(activeItems(b,due+wait48/2)).toHaveLength(1);
  const hidden=act(b,"dismiss");
  expect(hidden.items[k]?.status).toBe("dismissed");
  expect(act(hidden,"resume").items[k]?.status).toBe("open");
  expect(act(hidden,"delete")).toEqual(emptyBook);
});
it("removes confidence without changing the learning state or results",()=>{
  const b=answer(emptyBook,false,"Confident");
  const after=reduceBook(b,{type:"forget-confidence"});
  expect(after.history[k]?.[0].confidence).toBeUndefined();
  expect(after.items).toEqual(b.items);
  expect(after.history[k]?.[0].correct).toBe(false);
});
it("rejects incomplete browser records safely",()=>{
  expect(()=>parseBook('{"items":{"sql/distinct":{"status":"scheduled"}},"history":{}}')).toThrow();
  expect(parseBook(null)).toEqual(emptyBook);
});
it.each(skills)("generates distinct cases with varying answers for %s",skill=>{
  const cases=Array.from({length:12},(_,i)=>checkFor(skill,i+1));
  expect(new Set(cases.map(q=>q.input)).size).toBe(cases.length);
  expect(new Set(cases.map(q=>q.answer)).size).toBeGreaterThan(1);
  for(const t of cases) expect(t.options.filter(x=>x===t.why)).toHaveLength(1);
});
it("checks generated SQL exercises against the app's SQLite engine",async()=>{
  for (const [i,skill] of (["sql/count","sql/null","sql/distinct"] as const).entries())
    for(let id=1;id<=6;id++) {
      const task=checkFor(skill,id);
      const rows=JSON.parse(task.input.replaceAll("NULL","null"));
      expect((await runSQL(rows))[i]).toBe(task.answer);
    }
});
