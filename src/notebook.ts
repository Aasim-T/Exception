import {useMemo,useState} from "react";
import {useDeviceState} from "./deviceState";
import type {Entry} from "./model";

function decode(raw:string|null):Entry[] {
  const list=JSON.parse(raw??"[]");
  if(!Array.isArray(list)) throw Error("Invalid notes");
  return list.filter(e=>e?.source && Array.isArray(e.attempts));
}

// Keep first submissions and a consultation across edits from another tab.
export function putNote(notes:Entry[],entry:Entry,allowNew=true) {
  const prior=notes.find(n=>n.id===entry.id);
  if(!prior && !allowNew) return notes;
  const consultedAt=prior?.consultedAt??entry.consultedAt;
  const review=prior?.review??entry.review;
  const next={...entry,consultedAt,transfer:prior?.transfer??entry.transfer,
    review:review && consultedAt ? {...review,consulted:true}:review};
  return [next,...notes.filter(x=>x.id!==entry.id)];
}
export function useNotebook(key:string,mode:boolean) {
  const [saved,edit,failed]=useDeviceState(key,decode,[]);
  const [temporary,setTemporary]=useState<Entry[]>([]);
  const notes=useMemo(()=>temporary.length ?
    [...temporary,...saved.filter(e=>!temporary.some(t=>t.id===e.id))] : saved,[saved,temporary]);

  function put(entry:Entry) {
    if(mode) {
      const isNew=!entry.review && !entry.transfer;
      edit(current=>putNote(current,entry,isNew));
    } else setTemporary(current=>putNote(current,entry));
  }
  function consultNote(id:number,at:number) {
    const mark=(entries:Entry[])=>entries.map(e=>e.id===id && !e.review && !e.consultedAt
      ? {...e,consultedAt:at}:e);
    if(saved.some(e=>e.id===id)) edit(mark);
    setTemporary(mark);
  }
  function importNotes(list:Entry[]) {
    const merge=(current:Entry[])=>list.reduceRight((acc,n)=>putNote(acc,n),current);
    if(mode) edit(merge);
    else setTemporary(merge);
  }
  function persistTemporary(){
    if(temporary.length) edit(current=>temporary.reduceRight((acc,n)=>putNote(acc,n),current));
    setTemporary([]);
  }
  function clearNotes(){setTemporary([]);edit(()=>[]);}
  return {notes,put,consultNote,importNotes,persistTemporary,clearNotes,failed};
}
