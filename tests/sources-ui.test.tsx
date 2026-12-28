// @vitest-environment jsdom
import {act} from "react";
import {createRoot} from "react-dom/client";
import {expect,it,vi} from "vitest";
import Sources from "../src/Sources";
import type {Material} from "../src/study";

it("invalidates syllabus results, sharing previews and late answers but keeps the import draft", async () => {
  let finish!: (res: Response) => void;
  const send = vi.fn(() => new Promise<Response>(resolve => { finish = resolve; }));
  vi.stubGlobal("fetch", send);
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true);
  const el = document.body.appendChild(document.createElement("div"));
  const root = createRoot(el);
  const render = (text?: string) => act(async () => {
    const list: Material[] = text ? [{ id: "profile", kind: "Syllabus", title: "Course", active: true, text }] : [];
    root.render(<Sources list={list} testExample={vi.fn()} save={vi.fn()} ai exam={vi.fn()} edit={vi.fn()} />);
  });
  const fill = (selector: string, value: string) => act(async () => {
    const input = el.querySelector(selector)!;
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(input), "value")!.set!.call(input, value);
    input.dispatchEvent(new Event("input", { bubbles: true }));
  });
  const search = async (preview: boolean) => {
    await fill(".sourceGrid input[maxlength='300']", "COUNT");
    const form = el.querySelector<HTMLInputElement>(".sourceGrid input[maxlength='300']")!.form!;
    if (preview) await act(async () => form.querySelector<HTMLInputElement>("input[type=checkbox]")!.click());
    await act(async () => form.requestSubmit());
  };
  try {
    await render("COUNT original");
    await fill(".sourceGrid textarea", "Draft still in progress");
    await search(false);
    expect(el.textContent).toContain("COUNT original");
    await render("COUNT revised");
    expect(el.textContent).not.toContain("COUNT original");
    await search(true);
    expect(el.textContent).toContain("Review before sharing");
    await render();
    expect(el.textContent).not.toContain("Review before sharing");
    expect(send).not.toHaveBeenCalled();
    await render("COUNT private");
    await search(true);
    await act(async () => el.querySelector<HTMLButtonElement>(".idea-panel .primary")!.click());
    expect(send).toHaveBeenCalledTimes(1);
    await render();
    await act(async () => finish(Response.json({ ids: [0] })));
    expect(el.textContent).not.toContain("COUNT private");
    expect(el.querySelector(".excerpt")).toBeNull();
    expect(el.querySelector<HTMLTextAreaElement>(".sourceGrid textarea")!.value).toBe("Draft still in progress");
  } finally {
    await act(async () => root.unmount());
    el.remove();
    vi.unstubAllGlobals();
  }
});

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
