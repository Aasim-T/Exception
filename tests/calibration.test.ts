import {it,expect} from "vitest";
import {calibration,practiceTarget} from "../src/calibration";
import {emptyBook,parseBook,reduceBook,type Attempt,type Book,type Skill} from "../src/followups";

const key="sql/distinct";
it("shows opposing range gaps even when the overall average is exact",()=>{
  const b=book(...Array.from({length:10},(_,i)=>row(i,i%5<3,{estimate:i<5?30:90})));
  const report=calibration(b);
  expect(report.forecast?.gap).toBeCloseTo(0);
  expect(report.mixed).toBe(true);
  expect(report.rangeGap).toBeCloseTo(30);
});
it("weights each range by its sample size and ignores help and missing estimates",()=>{
  const b=book(row(1,true,{estimate:0}),...Array.from({length:4},(_,i)=>row(i+2,i===0,{estimate:75})),
    row(6,true,{estimate:100,helped:true}),row(7,false));
  expect(calibration(b).rangeGap).toBeCloseTo(60);
  expect(calibration(emptyBook).rangeGap).toBeNull();
  expect(calibration(book(row(1,true,{estimate:100}))).rangeGap).toBe(0);
});
it("keeps fractional estimates in exactly one range",()=>{
  const {bins}=calibration(book(...[49.9,74.5,89.9,100].map((estimate,i)=>row(i,true,{estimate}))));
  expect(bins.map(b=>b.stats?.total)).toEqual([1,1,1,1]);
});
it("takes the most recent rated submissions after grouping and filtering",()=>{
  const b=multi(3);
  for(const a of Object.values(b.history)) a![0].at=50;
  b.history[key]!.push(...Array.from({length:12},(_,i)=>row(i+2,i>=4)));
  b.history[key]!.push(row(80,true,{confidence:"Skip"}),row(95,true,{helped:true}));
  b.history["search/binary"]=[row(100,false)];
  const filtered=calibration(b,key,"latest");
  expect(filtered.overall).toMatchObject({total:9,right:8});
  expect(filtered.helped.total).toBe(1);
  expect(calibration(b,"all","latest").overall).toMatchObject({total:9,right:7});
  expect(calibration(b).overall.total).toBe(14);
});
it("only links to available work, respecting snooze, dismissal and the review clock",()=>{
  const open=reduceBook(emptyBook,{type:"bookmark",at:5,skill:key});
  expect(practiceTarget(emptyBook,key,10)).toBeNull();
  expect(practiceTarget(open,key,10)).toEqual({skill:key,review:false});
  for(const type of ["dismiss","snooze","delete"] as const){
    expect(practiceTarget(reduceBook(open,{type,skill:key,at:6}),key,10)).toBeNull();
  }
  const scheduled:Book={...open,items:{[key]:{...open.items[key]!,status:"scheduled",first:{at:10,caseId:1}}}};
  expect(practiceTarget(scheduled,key,11)).toBeNull();
  expect(practiceTarget(scheduled,key,10+48*3600000)).toEqual({skill:key,review:true});
  const resolved:Book={...scheduled,items:{[key]:{...scheduled.items[key]!,status:"resolved"}}};
  expect(practiceTarget(resolved,key,Infinity)).toBeNull();
});
function row(at:number,correct=true,extra:Partial<Attempt>={}):Attempt{
  return {id:"event"+at,source:"Quick Exam",correct,at,confidence:"Confident",...extra};
}
function book(...attempts:Attempt[]):Book{
  return {items:{},history:{[key]:attempts}};
}

it("keeps skips, missing choices, and help out of all independent rates",()=>{
  const b=book(row(1,true,{confidence:"Skip",estimate:100}),row(2,false,{confidence:undefined}),
    row(3,true,{helped:true,estimate:90}),row(4,false,{confidence:"Unsure"}));
  const {overall,groups,helped,forecast}=calibration(b);
  expect(overall).toEqual({right:0,total:1,accuracy:0});
  expect(helped).toEqual({right:1,total:1,accuracy:100});
  expect(groups.map(g=>g.accuracy)).toEqual([null,0,null]);
  expect(forecast).toBeNull();
  expect(calibration(emptyBook).overall.accuracy).toBeNull();
});
it("does not infer a probability from an existing choice or an invalid estimate",()=>{
  const existing=book(row(1,false),row(2,true,{estimate:120}),row(3,true,{estimate:-1}));
  const result=calibration(parseBook(JSON.stringify(existing)));
  expect(result.overall.total).toBe(3);
  expect(result.forecast).toBeNull();
});
it("uses only explicit estimates and preserves zero, 100 and the bin boundaries",()=>{
  const b=book(...[0,50,75,90,100].map((estimate,i)=>row(i,i<3,{estimate})),row(6));
  const {forecast,bins}=calibration(b);
  expect(forecast).toMatchObject({total:5,right:3,predicted:63,accuracy:60,gap:3});
  expect(bins.map(x=>x.stats?.total)).toEqual([1,1,1,2]);
  expect(bins[0].stats?.gap).toBe(-100);
  expect(bins[3].stats?.gap).toBe(95);
});
it("compares the latest five with the previous five within a single label",()=>{
  const b=book(...Array.from({length:11},(_,i)=>row(i,i<6)).reverse(),
    row(20,true,{helped:true}),row(21,true,{confidence:"Guessing"}));
  const result=calibration(b);
  expect(result.groups[2].earlier.right).toBe(5);
  expect(result.groups[2].recent.right).toBe(0);
  expect(result.focus).toEqual({skill:key,misses:5});
  expect(calibration(b,"search/binary").overall.total).toBe(0);
  expect(calibration(book(row(1,false))).focus).toBeUndefined();
});
function multi(parts:3|4,assisted=false){
  const skills:Skill[]=["sql/count","sql/null","sql/distinct","sql/rule"];
  const b:Book={items:{},history:{}};
  for(const skill of skills.slice(0,parts)){
    b.history[skill]=[row(1,skill!==key,{source:parts===4?"SQL notebook":"SQL lab",parts,
      helped:assisted && skill===key,sharedHelp:assisted,estimate:85})];
  }
  return b;
}
it.each([3,4] as const)("counts a %i-part SQL answer once and measures each part separately",parts=>{
  const b=multi(parts);
  const report=calibration(b);
  expect(report.overall).toMatchObject({total:1,right:0});
  expect(report.forecast).toMatchObject({total:1,gap:85});
  expect(calibration(b,"sql/null").overall.right).toBe(1);
  expect(calibration(b,"sql/null").forecast).toBeNull();
  expect(calibration(b,key).overall.right).toBe(0);
  expect(calibration(multi(parts,true),"sql/count").helped.total).toBe(1);
  expect(calibration(multi(parts,true)).overall.total).toBe(0);
});
it("never upgrades a partially deleted or legacy SQL submission to a correct one",()=>{
  const b=reduceBook(multi(3),{type:"delete",skill:key,at:2});
  expect(calibration(b).overall.total).toBe(0);
  expect(calibration(b).incomplete).toBe(true);
  expect(calibration(book(row(1,true,{source:"SQL notebook"}))).incomplete).toBe(true);
});
it("deduplicates submissions while retaining distinct answers submitted in the same millisecond",()=>{
  const sample=row(1);
  expect(calibration(book(sample,sample,{...sample,id:"other"})).overall.total).toBe(2);
});
it("clearing labels also removes every estimate without changing reviews, answers or dates",()=>{
  const a=reduceBook(emptyBook,{type:"observe",skill:key,attempt:row(1,false,{estimate:85})});
  const b=reduceBook(a,{type:"forget-confidence"});
  expect(b.items).toEqual(a.items);
  expect(b.history[key]?.[0]).toMatchObject({at:1,correct:false});
  expect(JSON.stringify(b)).not.toMatch(/estimate|confidence/);
  expect(calibration(b).overall.total).toBe(0);
  expect(calibration(a).forecast?.predicted).toBe(85);
});
