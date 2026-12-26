import { useState } from "react";
import { trace } from "./searchLogic";
import type { Skill } from "./followups";

// Show the outputs of two candidate rules without telling the learner which is valid.
export function compareRules(skill:Skill, end:string) {
  const n=end==="NULL"?null:Number(end);
  const rows=[7,8,n];
  const recorded=rows.filter(x=>x!==null);
  const distinct=new Set(recorded).size;
  if(skill==="search/binary"){
    const list=[7,12,Number(end)];
    const hit=trace(list,Number(end),"binary").at(-1)?.action==="hit";
    return {a:"Present anywhere",b:"Found by binary search",x:1,y:Number(hit)};
  }
  if(skill==="sql/distinct") return {a:"Merge adjacent repeats",b:"Count unique values",
    x:recorded.filter((v,i)=>v!==recorded[i-1]).length,y:distinct};
  if(skill==="sql/count") return {a:"Count every row",b:"Count only recorded rows",x:3,y:recorded.length};
  if(skill==="sql/null") return {a:"Skip NULL",b:"Skip NULL and zero",
    x:recorded.length,y:recorded.filter(v=>v!==0).length};
  if(skill==="sql/rule") return {a:"All values present",b:"All present and unique",
    x:Number(recorded.length===3),y:Number(distinct===3)};
  return {a:"Rows minus distinct",b:"Rows minus recorded",x:3-distinct,y:3-recorded.length};
}
export function Contrast({skill,onDistinguish}:{skill:Skill;onDistinguish?:()=>void}) {
  const search=skill==="search/binary";
  const [end,set]=useState("14");
  const [checked,check]=useState(false);
  const {a,b,x,y}=compareRules(skill,end);
  const flag=search||skill==="sql/rule";
  const display=(v:number)=>flag ? (v?"Yes":"No") : v;
  return <div className="contrast">
    <strong>Make two rules disagree</strong>
    <p>Change the last entry. {search?"Search for that entry using the middle index first.":"Test a single column."}</p>
    <label>[7, {search?12:8}, <select aria-label="Last entry" value={end}
      onChange={e=>{set(e.target.value);check(false);}}>
      {(search?["14","9","16"]:["14","0","7","8","NULL"]).map(x=><option key={x}>{x}</option>)}
    </select> ]</label>
    <p>{a} {checked && <b>· {display(x)}</b>}<br/>{b} {checked && <b>· {display(y)}</b>}</p>
    <button className="secondary" type="button" onClick={()=>{
      check(true);
      if(x!==y) onDistinguish?.();
    }}>Compare rules</button>
    {checked && <p role="status">{x===y?"Both rules agree here. Try another entry.":
      "The results differ. This example can distinguish the rules."}</p>}
  </div>;
}
