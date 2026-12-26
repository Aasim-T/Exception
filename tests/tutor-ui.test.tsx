// @vitest-environment jsdom
import {act} from "react";
import {createRoot} from "react-dom/client";
import {it,vi,expect} from "vitest";
import Tutor from "../src/Tutor";
import type {Material} from "../src/study";
const list:Material[]=["COUNT private","COUNT excludes NULL","COUNT inactive"].map((text,i)=>({text,id:String(i),title:"Book "+i,kind:"Notes",active:i<2}));
it.each([true,false])("requires approval and supports local evidence, ai=%s",async ai=>{
  const send=vi.fn().mockResolvedValueOnce(Response.json({points:[{index:0,point:"Skip NULL.",quote:"excludes NULL"}]}))
    .mockResolvedValueOnce(Response.json({points:[{index:0,point:"bad point",quote:"fake quote"}]}));
  vi.stubGlobal("fetch",send);vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  const el=document.body.appendChild(document.createElement("div"));
  const root=createRoot(el);
  const click=async(text:string)=>{const b=[...el.querySelectorAll("button")].find(b=>b.textContent?.startsWith(text));expect(b,text).toBeTruthy();await act(async()=>b!.click());};
  const ask=async(text:string)=>{
    const input=el.querySelector("input")!;
    await act(async()=>{Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,"value")!.set!.call(input,text);input.dispatchEvent(new Event("input",{bubbles:true}));});
    await click("Preview evidence");
  };
  try{
    await act(async()=>root.render(<Tutor ai={ai} list={list}/>));
    await ask("quicksort");
    expect(el.textContent).toContain("No supporting passage");
    await ask("COUNT");
    expect(el.textContent).not.toContain("inactive");
    await click("Exclude passage 1");
    expect(send).not.toHaveBeenCalled();
    if(ai){
      await click("Send approved");
      expect(JSON.parse(send.mock.calls[0][1].body)).toEqual({question:"COUNT",previous:"",excerpts:["COUNT excludes NULL"]});
      expect(el.querySelector("mark")?.textContent).toBe("excludes NULL");
      await ask("Why?");
      expect(send).toHaveBeenCalledTimes(1);
      await click("Send approved");
      expect(JSON.parse(send.mock.calls[1][1].body).previous).toBe("COUNT");
      expect(el.textContent).not.toContain("bad point");
      expect(el.textContent).toContain("No verified reply");
    }else{
      expect(el.textContent).not.toContain("Send approved");
      await click("Keep evidence local");expect(send).not.toHaveBeenCalled();
    }
    await click("Clear conversation");expect(el.querySelector("article")).toBeNull();
  }finally{await act(async()=>root.unmount());el.remove();vi.unstubAllGlobals();}
});
