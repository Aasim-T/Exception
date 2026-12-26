import {expect,it,vi} from "vitest";
import {JSDOM} from "jsdom";
import {act} from "react";
import {delay,sample} from "./src/model";
import {rules} from "./src/assessment";

it("tracks lab predictions and preserves consultation on only the opened note through navigation and reload",async()=>{
  const w=new JSDOM('<div id="root"></div>',{url:"https://study.test/"}).window;
  for(const name of ["document","window","localStorage","Event","CustomEvent","FormData","HTMLElement"])
    vi.stubGlobal(name,w[name]);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  vi.stubGlobal("fetch",async()=>Response.json({signedIn:false,scope:"audit",ai:false,profile:null}));
  w.scrollTo=()=>{};
  const now=Date.now();
  const key="exception.evidence.v2";
  const read=(name:string)=>JSON.parse(localStorage.getItem(name)??"null");
  const activity=()=>read("audit.exception3.practice");
  const history=()=>read("audit.exception3.revisit.v1").history;
  const notes=[0,1].map(i=>({id:now-delay-10000-i,source:sample,attempts:[],claim:"claims",rule:"rule",dup:"dup",missing:"missing"}));
  localStorage.setItem(key,JSON.stringify(notes));
  const q=(s:string)=>Array.from(document.querySelectorAll<HTMLElement>(s));
  const click=async(selector:string,text:string)=>{
    const el=q(selector).find(e=>e.textContent?.trim().startsWith(text));
    expect(el,text).toBeTruthy();
    await act(async()=>el!.click());
  };
  const fill=async(el:HTMLElement,value:string)=>{
    await act(async()=>{
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el),"value")!.set!.call(el,value);
      el.dispatchEvent(new Event("input",{bubbles:true}));
    });
  };
  try{
    await act(async()=>{await import("./src/main");});
    await click(".labLinks button","Binary search");
    await click(".searchlab-choices button","3");
    await click(".searchlab-hint","Show hint");
    await click(".searchlab-choices button","9");
    await click(".searchlab-choices button","3");
    expect(activity()).toBeNull();
    await click(".searchlab-choices button","Missed");
    await click("button","Start trace");
    expect(history()["search/binary"].at(-1)).toMatchObject({helped:true,correct:true});
    expect(activity().days).toHaveLength(1);
    expect(activity().results["search/binary"].correct).toBe(true);
    await click(".searchlab-choices button","9");
    await click(".searchlab-choices button","Missed");
    await click("button","Start trace");
    expect(history()["search/binary"].at(-1)).toMatchObject({helped:false,correct:false});
    expect(activity().days).toHaveLength(1);
    await click("nav button","Study");
    expect(q(".intro")[0].textContent).toContain("Practice logged");
    await click(".labLinks button","SQL counts");
    await (await import("./src/engine")).runSQL([1]);
    for(const input of q(".preds input")) await fill(input,"3");
    await click(".run","Run experiment");
    await vi.waitFor(()=>expect(activity().results["sql/count"]?.correct).toBe(true));
    expect(activity().days).toHaveLength(1);
    await click("nav button","Notebook");
    await click(".entry summary","Source and revised explanation");
    expect(read(key)[0].consultedAt).toBeGreaterThanOrEqual(now);
    expect(read(key)[1].consultedAt).toBeUndefined();
    await click("nav button","Study");
    await click("nav button","Notebook");
    expect(q(".entry")[0].textContent).toContain("Supported practice");
    expect(q(".entry")[1].textContent).not.toContain("Supported practice");
    // Mount a fresh workspace with the same saved evidence.
    vi.resetModules();
    document.body.innerHTML='<div id="root"></div>';
    await act(async()=>{await import("./src/main");});
    await (await import("./src/engine")).runSQL([1]);
    await click(".labLinks button","Binary search");
    await click(".searchlab-choices button","3");
    expect(q(".searchlab-shell")[0].textContent).toContain("Hint used on this array and target");
    await click(".searchlab-choices button","9");
    expect(q(".searchlab-shell")[0].textContent).not.toContain("Hint used on this array and target");
    await click("nav button","Notebook");
    expect(q(".entry")[0].textContent).toContain("Supported practice");
    await click(".entry button","Start review");
    expect(q("main")[0].textContent).toContain("counts as supported practice");
    const predictions=q(".preds input").filter(el=>!el.closest("[hidden]"));
    expect(predictions).toHaveLength(3);
    for(const [i,input] of predictions.entries()) await fill(input,["12","9","5"][i]);
    await fill(q("textarea").find(e=>!e.closest("[hidden]"))!,"I skipped missing numbers.");
    const rule=q("input[name=attendance-rule]").find(el=>el.closest("label")?.textContent?.includes(rules.complete));
    expect(rule).toBeTruthy();
    await act(async()=>rule!.click());
    await click("button","Check first attempt");
    expect(q("[role=alert]").map(x=>x.textContent)).toEqual([]);
    await vi.waitFor(()=>expect(read(key)[0].review?.consulted).toBe(true));
    expect(read(key)[1].review).toBeUndefined();
  } finally {
    w.close();
    vi.unstubAllGlobals();
  }
},45000);
