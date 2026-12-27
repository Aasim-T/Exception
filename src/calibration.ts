import {skills,stateOf, type Book, type Attempt, type Skill} from "./followups";

export const bands=["Guessing","Unsure","Confident"] as const;
type Band=typeof bands[number];
type Sample={
  at:number; level:Band; correct:boolean; assisted:boolean;
  estimate?:number; missed:Skill[]; multipart:boolean;
};
export type Scope=Skill|"all";
export type Period="saved"|"latest";

function samples(book:Book,scope:Scope) {
  const grouped=new Map<string,Array<Attempt & {skill:Skill}>>();
  const rows:Sample[]=[];
  let incomplete=false;
  for(const skill of skills) {
    for(const a of book.history[skill]??[]) {
      if(!bands.some(level=>level===a.confidence)) continue;
      const key=a.source+"/"+a.id;
      const group=grouped.get(key)??[];
      if(!group.some(entry=>entry.skill===skill)) group.push({...a,skill});
      grouped.set(key,group);
    }
  }
  for(const group of grouped.values()){
    const first=group[0];
    const selected=scope==="all"?group:group.filter(a=>a.skill===scope);
    if(!selected.length)continue;
    const multipart=first.source==="SQL lab" || first.source==="SQL notebook";
    const expected=first.source==="SQL lab"?3:4;
    // Older SQL records have separate ids. Never infer a shared submission from a timestamp.
    if(multipart && (group.length!==expected || group.some(a=>
      a.parts!==expected || a.confidence!==first.confidence || a.estimate!==first.estimate))){
      incomplete=true;
      continue;
    }
    const missed=selected.filter(a=>!a.correct).map(a=>a.skill);
    const estimate=first.estimate;
    rows.push({
      at:Math.max(...group.map(a=>a.at)),level:first.confidence as Band,
      correct:!missed.length,missed,multipart,
      assisted:group.some(a=>a.helped||a.sharedHelp),
      estimate:(!multipart || scope==="all") && typeof estimate==="number" &&
        Number.isFinite(estimate) && estimate>=0 && estimate<=100?estimate:undefined
    });
  }
  return {rows:rows.sort((a,b)=>b.at-a.at),incomplete};
}

function tally(rows:Sample[]) {
  const right=rows.filter(a=>a.correct).length;
  return {right,total:rows.length,accuracy:rows.length?100*right/rows.length:null};
}
function forecastStats(rows:(Sample & {estimate:number})[]){
  if(!rows.length)return null;
  const predicted=rows.reduce((sum,r)=>sum+r.estimate,0)/rows.length;
  const stats=tally(rows);
  return {...stats,predicted,gap:predicted-stats.accuracy!};
}
export function calibration(book:Book,scope:Scope="all",period:Period="saved"){
  const {rows:all,incomplete}=samples(book,scope);
  // Filter after grouping so an entire SQL question occupies one slot.
  const rows=period==="latest"?all.slice(0,10):all;
  const eligible=rows.filter(r=>!r.assisted);
  const groups=bands.map(level=>{
    const subset=eligible.filter(r=>r.level===level);
    return {level,...tally(subset),recent:tally(subset.slice(0,5)),earlier:tally(subset.slice(5,10))};
  });
  const numeric=eligible.filter((r):r is Sample & {estimate:number}=>r.estimate!==undefined);
  const bins=([0,50,75,90] as const).map((min,i)=>{
    const max=[49,74,89,100][i];
    return {min,max,stats:forecastStats(numeric.filter(r=>r.estimate>=min && r.estimate<max+1))};
  });
  // Weight absolute differences by observed counts. Signed gaps can cancel.
  const rangeGap=numeric.length?bins.reduce((sum,{stats})=>
    sum+(stats?stats.total*Math.abs(stats.gap):0),0)/numeric.length:null;
  const mixed=bins.some(b=>b.stats && b.stats.gap>1e-8) &&
    bins.some(b=>b.stats && b.stats.gap< -1e-8);
  const recent=eligible.filter(r=>r.level==="Confident").slice(0,5);
  const focus=skills.map(skill=>({skill,misses:recent.filter(r=>r.missed.includes(skill)).length}))
    .sort((a,b)=>b.misses-a.misses).find(x=>x.misses>=2);
  return {
    groups,bins,incomplete,focus,confidentCount:recent.length,rangeGap,mixed,
    helped:tally(rows.filter(r=>r.assisted)),overall:tally(eligible),
    forecast:forecastStats(numeric),
    shared:scope!=="all" && eligible.some(r=>r.multipart)
  };
}

// A calibration prompt can only open existing, actionable work. It must
// never create a bookmark, resume a snooze, or start an early review.
export function practiceTarget(book:Book,skill:Skill|undefined,now:number){
  if(!skill)return null;
  const item=book.items[skill];
  if(!item)return null;
  const status=stateOf(item,now);
  if(status!=="open" && status!=="practising" && status!=="due")return null;
  return {skill,review:status==="due"};
}
