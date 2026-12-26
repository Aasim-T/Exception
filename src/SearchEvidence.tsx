import { createContext, useContext, useState } from "react";
import { trace } from "./searchLogic";
import { read, write } from "./study";
import { useIdeas } from "./Revisit";
export type SearchNote = {
  at:number; values:number[]; hit:number; miss:number; explanation:string;
};
export function validNote(n:SearchNote) {
  if(!n || !Number.isFinite(n.at) || !Array.isArray(n.values) || n.values.length<3 || n.values.length>8 ||
    !n.values.every(v=>Number.isInteger(v)&&Math.abs(v)<=99) || typeof n.explanation!=="string" ||
    !n.values.includes(n.hit) || !n.values.includes(n.miss)) return false;
  return trace(n.values,n.hit,"binary").at(-1)?.action==="hit" &&
    trace(n.values,n.miss,"binary").at(-1)?.action!=="hit";
}
export function useSearchEvidence(key:string) {
  const [notes,set]=useState<SearchNote[]>(()=>{
    const saved=read<SearchNote[]>(key,[]);
    return Array.isArray(saved)?saved.filter(validNote):[];
  });
  const [warning,warn]=useState("");
  function replace(next:SearchNote[]) {
    set(next);
    warn(write(key,next)?"":"Storage unavailable. These changes only apply in this tab.");
  }
  function save(note:SearchNote) {
    if(validNote(note)) replace([note,...notes]);
  }
  return {notes,warning,save,remove:(at:number)=>replace(notes.filter(x=>x.at!==at))};
}
export const SearchEvidenceContext=createContext<ReturnType<typeof useSearchEvidence>|null>(null);
export function SaveTrace({values,hit,miss,explanation}:Omit<SearchNote,"at">) {
  const store=useContext(SearchEvidenceContext);
  if(!store) return null;
  const saved=store.notes.some(n=>n.hit===hit && n.miss===miss && n.explanation===explanation && n.values.join()===values.join());
  return <div className="idea-actions">
    <button className="secondary" disabled={saved} onClick={()=>store.save({
      at:Date.now(),values:[...values],hit,miss,explanation
    })}>{saved?"Saved in Notebook":"Save both traces on this device"}</button>
    {store.warning && <p role="alert">{store.warning}</p>}
  </div>;
}
export function SearchEvidence() {
  const store=useContext(SearchEvidenceContext);
  const learning=useIdeas();
  if(!store || (!store.notes.length && !store.warning)) return null;
  return <section className="idea-panel">
    <h2>Binary search experiments</h2>
    <p>Saved on this device. Each pair compares a hit and a miss on the same array.</p>
    {store.warning && <p role="alert">{store.warning}</p>}
    {store.notes.map(n=><details key={n.at}>
      <summary onClick={e=>{if(!e.currentTarget.closest("details")?.open)learning?.consult("search");}}>[{n.values.join(", ")}] · {new Date(n.at).toLocaleDateString()}</summary>
      {[n.hit,n.miss].map(t=><p key={t}><b>Target {t} · {t===n.hit?"Found":"Missed"}</b><br/>
        Binary probes · {trace(n.values,t,"binary").map(s=>n.values[s.index]).join(", ")}<br/>
        Linear probes · {trace(n.values,t,"linear").map(s=>n.values[s.index]).join(", ")}</p>)}
      <p>Selected explanation · {n.explanation}</p>
      <div className="idea-actions">
        <button className="secondary" onClick={()=>learning?.start("search/binary")}>Try a different array</button>
        <button onClick={()=>{if(confirm("Delete this saved pair of traces?"))store.remove(n.at);}}>Delete traces</button>
      </div>
    </details>)}
  </section>;
}
