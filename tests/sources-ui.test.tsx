// @vitest-environment jsdom
import {act} from "react";
import {createRoot} from "react-dom/client";
import {expect,it,vi} from "vitest";
import Sources from "../src/Sources";
import type {Material} from "../src/study";

it("previews passages before any request, excludes removed text, and falls back locally on invalid indexes", async()=>{
  const list:Material[]=["COUNT private detail","COUNT public example"].map((text,i)=>({
    id:String(i),kind:"Notes",title:"Notes "+i,active:true,text
  }));
  const provider=vi.fn(async(_path:string,_init:RequestInit)=>Response.json({ids:[100]}));
  vi.stubGlobal("fetch",provider);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  const el=document.body.appendChild(document.createElement("div"));
  const root=createRoot(el);
  const click=async(text:string)=>{
    const button=Array.from(el.querySelectorAll("button")).find(x=>x.textContent?.trim()===text);
    expect(button,text).toBeTruthy();
    await act(async()=>button!.click());
  };
  try {
    await act(async()=>root.render(<Sources list={list} testExample={vi.fn()} save={vi.fn()} ai exam={vi.fn()} edit={vi.fn()}/>));
    const input=el.querySelector<HTMLInputElement>(".sourceGrid input[maxlength='300']")!;
    await act(async()=>{
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")!.set!.call(input,"COUNT");
      input.dispatchEvent(new Event("input",{bubbles:true}));
    });
    await act(async()=>input.form!.querySelector<HTMLInputElement>("input[type=checkbox]")!.click());
    await click("Search selected sources");
    expect(el.textContent).toContain("Review before sharing");
    await click("Remove excerpt 1");
    expect(provider).not.toHaveBeenCalled();
    await click("Send question and 1 excerpt to Google");
    expect(provider).toHaveBeenCalledTimes(1);
    expect(provider.mock.calls[0][0]).toBe("/api/rank");
    expect(JSON.parse(String(provider.mock.calls[0][1].body))).toEqual({q:"COUNT",excerpts:["COUNT public example"]});
    expect(el.textContent).toContain("AI ranking unavailable");
    expect(el.textContent).toContain("COUNT public example");
    expect(el.textContent).not.toContain("private detail");
  } finally {
    await act(async()=>root.unmount());
    el.remove();
    vi.unstubAllGlobals();
  }
});
