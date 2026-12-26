// @vitest-environment jsdom
import {expect, it, vi} from "vitest";
import {act} from "react";
import {checkFor,wait48} from "./src/followups";
it("carries a confident Quick Exam miss through Plan, a fresh check, delayed review and data removal",async()=>{
  document.body.innerHTML='<div id="root"></div>';
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  vi.stubGlobal("scrollTo",()=>{});
  vi.stubGlobal("confirm",()=>true);
  vi.stubGlobal("fetch",async()=>Response.json({signedIn:false,scope:"demo",ai:false,profile:null}));
  HTMLDialogElement.prototype.showModal=function(){this.open=true;};
  HTMLDialogElement.prototype.close=function(){this.open=false;};
  let now=1800000000000;
  const clock=vi.spyOn(Date,"now").mockImplementation(()=>now);
  const key="demo.exception3.revisit.v1";
  const state=()=>JSON.parse(localStorage.getItem(key)!).items["sql/distinct"];
  const q=(selector:string)=>document.querySelector<HTMLInputElement>(selector)!;
  const click=async(label:string,parent="body")=>{
    const el=[...document.querySelectorAll<HTMLButtonElement>(parent+" button")].find(b=>b.textContent?.trim()===label);
    expect(el,label).toBeTruthy();
    await act(async()=>el!.click());
  };
  const input=async(selector:string,value:string)=>{
    const el=q(selector);
    await act(async()=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")!.set!.call(el,value);
      el.dispatchEvent(new Event("input",{bubbles:true}));
    });
  };
  const solve=async(id:number)=>{
    const t=checkFor("sql/distinct",id);
    await input("dialog input[type=text]",String(t.answer));
    const option=[...document.querySelectorAll<HTMLLabelElement>("dialog label")].find(l=>l.textContent===t.why);
    await act(async()=>option!.click());
    await click("Check my reasoning","dialog");
    await click("Done","dialog");
  };
  try {
    await act(async()=>{await import("./src/main");});
    await click("Start revision");
    expect(q(".quick-quiz .certainty [aria-pressed=true]")).toBeNull();
    await click("Confident",".quick-quiz");
    const estimate=q(".quick-quiz .estimate-choice select");
    expect(estimate.value).toBe("");
    await act(async()=>{estimate.value="90";estimate.dispatchEvent(new Event("change",{bubbles:true}));});
    await input(".quick-written input","99");
    await click("Check prediction");
    expect(state().status).toBe("open");
    expect(localStorage.getItem(key)).toContain("Confident");
    expect(JSON.parse(localStorage.getItem(key)!).history["sql/distinct"][0].estimate).toBe(90);
    await click("Study","nav");
    await click("Plan my study");
    await click("Try a fresh case");
    await solve(1);
    expect(state().status).toBe("scheduled");
    now+=wait48;
    await act(async()=>{window.dispatchEvent(new Event("focus"));});
    await click("Start 48-hour check");
    await solve(2);
    expect(state().status).toBe("resolved");
    await click("Notebook","nav");
    expect(q(".calibration").textContent).toContain("90%");
    expect(q(".calibration").textContent).toContain("0 of 1");
    await click("Clear confidence choices");
    expect(localStorage.getItem(key)).not.toContain("estimate");
    expect(q(".calibration").textContent).toContain("No rated answers");
    expect(state().status).toBe("resolved");
    expect(localStorage.getItem(key)).not.toContain("Confident");
    await click("Delete",".idea-row");
    expect(state()).toBeUndefined();
    expect(localStorage.getItem("demo.exception3.practice")).toContain("days");
    expect(localStorage.getItem("guest.exception3.revisit.v1")).toBeNull();
  } finally {
    clock.mockRestore();
    vi.unstubAllGlobals();
  }
},20000);
