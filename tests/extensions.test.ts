import { expect,it } from "vitest";
import { arrange, dayKey, defaultCalendar, cleanCalendar } from "../src/calendar";
import { matches, planSignals, type Material } from "../src/study";
import { guidance, verifiedPassages } from "../src/sourceGuide";
import { compareRules } from "../src/Contrast";
import { skills } from "../src/followups";
import { validNote } from "../src/SearchEvidence";
import { parseSource } from "../src/engine";

const now=new Date(2026,11,31,13);
it("ignores stale aggregate misses after a skill check and preserves unrelated mistakes",()=>{
  const miss={day:"yesterday",correct:false};
  const activity={days:[],results:{sql:miss,"sql/distinct":{day:"today",correct:true},"search/binary":miss}};
  expect(planSignals(activity,"today",["sql/distinct"])).toEqual({done:["sql"],weak:["search"]});
  expect(planSignals({...activity,results:{...activity.results,"sql/null":miss}},"today",["sql/distinct"]).weak).toContain("sql");
  expect(planSignals(activity,"today").weak).toContain("sql");
});
it("moves a missed activity without extending the next day or losing the deferred item",()=>{
  const original=arrange(3,30,[],[],defaultCalendar,now);
  const delayed=arrange(3,30,[],[],{exam:"",overrides:{"2026-12-31":0,"2027-01-01":8}},now);
  expect(delayed.schedule[0].blocks).toEqual([]);
  expect(delayed.schedule[1].title).toBe(original.schedule[0].title);
  expect(delayed.schedule[1].blocks.reduce((a,b)=>a+b.minutes,0)).toBe(8);
  expect(delayed.deferred[0].task).toBe(original.schedule[2].task);
  expect(dayKey(1,now)).toBe("2027-01-01");
});
it("respects the exam cutoff and ignores old dates and invalid budgets",()=>{
  const c=cleanCalendar({exam:"2027-01-01",overrides:{"2026-12-30":0,"2026-12-31":400}},now);
  expect(c.overrides).toEqual({});
  const p=arrange(7,15,[],[],c,now);
  expect(p.schedule).toHaveLength(2);
  expect(p.schedule[1].examDay).toBe(true);
  expect(p.schedule[1].minutes).toBe(0);
  expect(p.deferred).toHaveLength(6);
});
it.each(skills)("offers an agreeing and a distinguishing example for %s",k=>{
  const outcomes=(k==="search/binary"?["14","9","16"]:["14","0","7","8","NULL"]).map(x=>{
    const result=compareRules(k,x);
    return result.x===result.y;
  });
  expect(outcomes).toContain(true);
  expect(outcomes).toContain(false);
});
it("accepts saved evidence only if one trace succeeds and the other misses",()=>{
  const record={values:[1,9,3,5],hit:9,miss:3,at:1,explanation:"order"};
  expect(validNote(record)).toBe(true);
  expect(validNote({...record,miss:8})).toBe(false);
  expect(validNote({...record,hit:3})).toBe(false);
});
const doc:Material={id:"pdf",active:true,title:"Lesson",kind:"Notes",text:"COUNT(*) counts all rows.\fA table contains 7, 7 and 9. COUNT(marks) returns 3."};
it("keeps exact source coordinates through ranking and transfer",()=>{
  const found=matches([doc,{...doc,id:"ignore",active:false}],"COUNT");
  expect(found).toHaveLength(2);
  const [p]=verifiedPassages(found,[1,1]);
  expect(p.page).toBe(2);
  expect(p.text).toBe(doc.text.split("\f")[1]);
  expect(parseSource(p.text)).toMatchObject({rows:[7,7,9],query:1});
  expect(guidance(p.text)).toHaveLength(3);
  expect(guidance("binary search")[0]).toContain("order");
});
it("rejects invented citations and respects a valid empty selection",()=>{
  const found=matches([doc],"COUNT");
  expect(verifiedPassages(found,[])).toEqual([]);
  for(const ids of [[-1],[2],["1"],[null],{}])expect(()=>verifiedPassages(found,ids)).toThrow();
});
