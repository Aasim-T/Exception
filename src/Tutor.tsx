import {useState} from "react";
import {MessageCircle} from "lucide-react";
import {matches,request,type Material} from "./study";
import type {Passage} from "./sourceGuide";
import "./tutor.css";

type Point={point:string;index:number;quote:string};
type Turn={question:string; passages:Passage[];points:Point[];notice:string};
export function checkedPoints(value:unknown, passages:Passage[]):Point[]{
  if(!Array.isArray(value)||value.length>3||value.some(p=>!p||typeof p.point!=="string"||
    !p.point.trim()||p.point.length>700||!Number.isInteger(p.index)||typeof p.quote!=="string"||
    !p.quote.trim()||!passages[p.index]?.text.includes(p.quote))) throw Error("Invalid citation");
  return value;
}
function Reference({p,quote}:{p:Passage;quote?:string}){
  const i=quote?p.text.indexOf(quote):-1;
  return <details><summary>{p.title} · Page {p.page} · Position {p.offset+1}</summary>
    <blockquote>{quote && i>=0?<>{p.text.slice(0,i)}<mark>{quote}</mark>{p.text.slice(i+quote.length)}</>:p.text}</blockquote>
  </details>;
}
export default function Tutor({list,ai}:{list:Material[];ai:boolean}){
  const [turns,update]=useState<Turn[]>([]);
  const [input,set]=useState("");
  const [pending,review]=useState<Passage[]>([]);
  const [busy,wait]=useState(false);
  const [message,tell]=useState("");
  const [follow,link]=useState(true);
  const [excluded,exclude]=useState<Passage[]>([]);
  const previous=follow?turns.at(-1)?.question??"":"";
  const same=(a:Passage,b:Passage)=>a.id===b.id&&a.page===b.page&&a.offset===b.offset;
  function reset(){review([]);tell("");}
  function prepare(){
    reset();
    const candidates=matches(list,input.trim()).filter(x=>!excluded.some(e=>same(e,x)));
    const prior=previous?turns.at(-1)!.passages.filter(x=>!excluded.some(e=>same(e,x))):[];
    const pool=[...candidates.slice(0,3),...prior,...candidates.slice(3)];
    const found=pool.filter((x,i)=>pool.findIndex(y=>same(x,y))===i).slice(0,5);
    if(!found.length) tell("No supporting passage found. Select a source or try words from the text.");
    else review(found);
  }
  async function finish(remote:boolean){
    if(!pending.length||busy||!input.trim())return;
    const question=input.trim(), passages=pending;
    const turn:Turn={question,passages,points:[],notice:"Local evidence only. Nothing sent."};
    if(remote&&ai){
      wait(true);
      try{
        const result=await request("tutor","POST",{question,previous,excerpts:passages.map(x=>x.text)});
        turn.points=checkedPoints(result.points,passages);
        turn.notice=turn.points.length?"Gemini · Check the highlighted quotes against each explanation.":"The selected passages don’t provide enough evidence. Try a more specific question.";
      }catch{
        turn.notice="No verified reply available. Check the passages below or try again.";
      }finally{wait(false);}
    }
    update([...turns,turn].slice(-8));set("");link(true);reset();
  }
  return <details className="pane tutor">
    <summary><MessageCircle size={20}/> Ask your sources</summary>
    <p>{ai ? "Gemini uses only the question and excerpts you approve."
      : import.meta.env.MODE === "public-demo"
        ? "This demo finds matching passages in your browser. Gemini is off."
        : "Local evidence mode. Start the demo with --tutor and a server key to enable Gemini."} This conversation stays on this page. Changing the source selection clears it.</p>
    {turns.map((turn,i)=><article key={i}>
      <h3>{turn.question}</h3><small>{turn.notice}</small>
      {turn.points.map((point,j)=><div key={j}><p>{point.point}</p>
        <Reference p={turn.passages[point.index]} quote={point.quote}/>
        <button disabled={busy} onClick={()=>{
          exclude([...excluded,turn.passages[point.index]]);
          set(turn.question);link(false);reset();
          tell("That reference is excluded. Preview other evidence before asking again.");
        }}>This quote doesn’t support the answer</button>
      </div>)}
      {!turn.points.length&&turn.passages.map((p,j)=><Reference key={j} p={p}/>)}
    </article>)}
    <form className="fields" onSubmit={e=>{e.preventDefault();prepare();}}>
      <label>{turns.length?"Ask a follow-up":"Ask a question"}
        <input maxLength={300} disabled={busy} value={input} placeholder="How does COUNT treat missing marks?"
          onChange={e=>{set(e.target.value);reset();}}/>
      </label>
      {!!turns.length&&<label><input type="checkbox" disabled={busy} checked={follow}
        onChange={()=>{link(!follow);reset();}}/> Include previous question and reuse its passages</label>}
      <div className="idea-actions">
        <button className="primary" disabled={busy||!input.trim()}>Preview evidence</button>
        {!!turns.length&&<button type="button" disabled={busy} onClick={()=>{update([]);exclude([]);set("");reset();link(true);}}>Clear conversation</button>}
      </div>
    </form>
    <div role="status">{busy?"Checking the selected passages…":message}</div>
    {!!pending.length&&<section>
      <h3>Review your question and evidence</h3>
      {previous&&<p>Previous question · {previous}</p>}
      <p>{input.trim()}</p>
      {pending.map((p,i)=><div key={i}><strong>{p.title} · Page {p.page}</strong><blockquote>{p.text}</blockquote>
        <button disabled={busy} onClick={()=>{
          exclude([...excluded,p]);review(pending.filter(x=>x!==p));
          if(pending.length===1)tell("All passages removed. Nothing sent.");
        }}>Exclude passage {i+1} from this chat</button></div>)}
      <div className="idea-actions">
        {ai&&<button className="primary" disabled={busy} onClick={()=>finish(true)}>Send approved text to Gemini</button>}
        <button disabled={busy} onClick={()=>finish(false)}>Keep evidence local</button>
      </div>
    </section>}
    {!!excluded.length&&<button disabled={busy} onClick={()=>{exclude([]);reset();}}>Restore excluded passages</button>}
  </details>;
}
