// @vitest-environment jsdom
import {act} from "react";
import {createRoot} from "react-dom/client";
import {it,vi,expect} from "vitest";
import {useLearning} from "../src/Revisit";
import {useNotebook,putNote} from "../src/notebook";
import {sample,type Entry} from "../src/model";

const note:Entry={id:123,source:sample,claim:"a",rule:"b",dup:"c",missing:"d",attempts:[]};
it("keeps session notes private until the learner enables saving, then clears them",async()=>{
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  const key="test.notebook";
  const root=createRoot(document.createElement("div"));
  let api!:ReturnType<typeof useNotebook>;
  function Tab({mode}:{mode:boolean}) { api=useNotebook(key,mode);return null; }
  try {
    await act(async()=>root.render(<Tab mode={false}/>));
    await act(async()=>api.put(note));
    await act(async()=>api.consultNote(123,456));
    expect(api.notes[0].consultedAt).toBe(456);
    expect(localStorage.getItem(key)).toBeNull();
    await act(async()=>{api.persistTemporary();root.render(<Tab mode={true}/>);});
    expect(JSON.parse(localStorage.getItem(key)!)[0].consultedAt).toBe(456);
    await act(async()=>api.clearNotes());
    expect(api.notes).toHaveLength(0);
    expect(JSON.parse(localStorage.getItem(key)!)).toEqual([]);
  } finally {
    await act(async()=>root.unmount());
    vi.unstubAllGlobals();
  }
});
it("retains consultation on a stale submission without reviving a deleted note",()=>{
  const review={time:222,answers:[1],expected:[1],reason:"ok",consulted:false};
  const prior={...note,consultedAt:124};
  const submitted={...note,review};
  expect(putNote([prior],submitted,false)[0].review?.consulted).toBe(true);
  expect(putNote([],submitted,false)).toEqual([]);
});

it.each([true,false])("preserves simultaneous edits, deletions and cleared confidence (locks %s)",async(locks)=>{
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  const key="state-test.revisit.v1";
  localStorage.removeItem(key);
  let queue=Promise.resolve();
  const lock=vi.fn((_name:string,commit:()=>void)=> queue=queue.then(commit));
  Object.defineProperty(window.navigator,"locks",{configurable:true,value:locks?{request:lock}:undefined});
  const scopes:ReturnType<typeof useLearning>[]=[];
  function Tab({id}:{id:number}) { scopes[id]=useLearning("state-test.");return null; }
  const root=createRoot(document.createElement("div"));
  const saved=()=>JSON.parse(localStorage.getItem(key)!);
  const refresh=()=>window.dispatchEvent(new Event("focus"));
  try{
    await act(async()=>root.render(<><Tab id={0}/><Tab id={1}/></>));
    await act(async()=>{
      scopes[0].record("sql/distinct","Quick Exam",false,"Confident");
      scopes[1].record("search/binary","Binary search",false);
      await queue;
    });
    expect(Object.keys(saved().items).sort()).toEqual(["search/binary","sql/distinct"]);
    expect(saved().history["sql/distinct"][0].confidence).toBe("Confident");
    await act(async()=>{refresh();});
    await act(async()=>{
      scopes[0].forget();
      scopes[1].record("search/binary","Binary search",true);
      await queue;
    });
    expect(JSON.stringify(saved())).not.toContain("Confident");
    await act(async()=>{
      scopes[0].change("delete","sql/distinct");
      scopes[1].record("sql/null","SQL lab",true);
      await queue;
    });
    expect(saved().items["sql/distinct"]).toBeUndefined();
    expect(saved().history["sql/distinct"]).toBeUndefined();
    expect(saved().history["search/binary"]).toHaveLength(2);
    expect(lock.mock.calls.length>0).toBe(locks);
    await act(async()=>{window.dispatchEvent(new StorageEvent("storage",{key,newValue:localStorage.getItem(key)}));});
    expect(scopes[0].book).toEqual(scopes[1].book);
  } finally {
    await act(async()=>root.unmount());
    Reflect.deleteProperty(window.navigator,"locks");
    vi.unstubAllGlobals();
  }
});
