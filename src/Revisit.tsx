import { createContext, useContext, useEffect, useReducer, useRef, useState } from "react";
import { Bookmark, CheckCircle2, History, Lightbulb, Repeat2, X } from "lucide-react";
import { activeItems, checkFor, concepts, dueAt, emptyBook, levels, parseBook,
  reduceBook, skills, stateOf, type Action, type Confidence, type Item, type Skill, type Source } from "./followups";
import {useDeviceState} from "./deviceState";
import { Contrast } from "./Contrast";
import "./revisit.css";

const format = (at:number) => new Date(at).toLocaleString(undefined,{
  month:"short",day:"numeric",hour:"numeric",minute:"2-digit",
});
const statuses = {open:"Ready to practise", practising:"Practising", scheduled:"Review scheduled",
  due:"Review due", snoozed:"Snoozed", dismissed:"Dismissed", resolved:"Resolved"};
const reasons = {miss:"A prediction or explanation differed from the result.",
  help:"You used help on this idea.",bookmark:"You saved this idea for another example."};

export function useLearning(base:string) {
  const key=base+"revisit.v1";
  const [book,edit,failed]=useDeviceState(key,parseBook,emptyBook);
  const dispatch=(action:Action)=>edit(current=>reduceBook(current,action));
  const warning=failed?"Saved follow-ups unavailable. Changes and deletions only apply in this tab.":"";
  const [now,tick]=useState(Date.now);
  const [selected,select]=useState<Skill|null>(null);
  const [privacyVersion,clearInputs]=useReducer((n:number)=>n+1,0);
  useEffect(()=>{
    function resetPrivateInputs(e:StorageEvent) {
      if (e.key!==null && e.key!==key) return;
      try {
        const prev=parseBook(e.oldValue), next=parseBook(e.newValue);
        if (!e.newValue || skills.some(k=>prev.history[k]?.some(a=>a.confidence &&
          !next.history[k]?.some(b=>b.id===a.id && b.confidence)))) clearInputs();
      } catch { clearInputs(); }
    }
    window.addEventListener("storage",resetPrivateInputs);
    return ()=>window.removeEventListener("storage",resetPrivateInputs);
  },[key]);
  useEffect(()=>{
    const update=()=>tick(Date.now());
    const timer=setInterval(update,15000);
    window.addEventListener("focus",update);
    return ()=>{clearInterval(timer);window.removeEventListener("focus",update);};
  },[]);
  function change(type:"bookmark"|"snooze"|"resume"|"dismiss"|"delete"|"start",skill:Skill) {
    const at=Date.now();
    tick(at);
    dispatch({type,skill,at});
  }
  function start(skill:Skill) {
    if (!book.items[skill] || ["resolved","dismissed"].includes(book.items[skill]!.status))
      change("bookmark",skill);
    change("start",skill);
    select(skill);
  }
  function record(skill:Skill,source:Source,correct:boolean,rating:Confidence|Rating="",helped=false,
    caseId?:number,group?:{id:string;parts:3|4;sharedHelp:boolean}) {
    const {confidence,estimate}=typeof rating==="string"?{confidence:rating,estimate:undefined}:rating;
    const at=Date.now();
    tick(at);
    dispatch({type:"observe",skill,attempt:{id:group?.id??crypto.randomUUID(),at,source,correct,helped,caseId,
      parts:group?.parts, sharedHelp:group?.sharedHelp,
      estimate:confidence && confidence!=="Skip" ? estimate : undefined,
      confidence:confidence && confidence!=="Skip" ? confidence : undefined}});
    // These predictions can stand alone, even if the learner stops before the final task.
    if(source==="SQL lab" || source==="Binary search" || source==="Missing Codes") {
      const [topic,unit]=skill.split("/");
      window.dispatchEvent(new CustomEvent("practice",{detail:{topic,skill:unit,correct,at}}));
    }
  }
  function consult(topic:"sql"|"search") {
    for (const skill of skills) {
      if (skill.startsWith(topic+"/") && skill!=="sql/missing-codes")
        dispatch({type:"consult",skill,at:Date.now()});
    }
  }
  function forget() {
    dispatch({type:"forget-confidence"});
    clearInputs();
  }
  return {book,dispatch,now,selected,select,start,change,record,warning,forget,privacyVersion,consult,
    active:activeItems(book,now)};
}
type Learning = ReturnType<typeof useLearning>;
export const LearningContext = createContext<Learning|null>(null);
export const useIdeas=()=>useContext(LearningContext);
type Rating={confidence:Confidence;estimate?:number};
type Forecast=Rating & {update:(value:number|undefined)=>void};
export function useConfidence() {
  const [confidence,set]=useState<Confidence>("");
  const [estimate,update]=useState<number>();
  const version=useIdeas()?.privacyVersion;
  function rate(value:Confidence) {set(value);update(undefined);}
  useEffect(()=>{rate("");},[version]);
  return [confidence,rate,{confidence,estimate,update}] as const;
}
export function ConfidencePicker({value,onChange,forecast,disabled=false}:{
  value:Confidence;onChange:(c:Confidence)=>void;forecast:Forecast;disabled?:boolean;
}) {
  return <div className="certainty" role="group" aria-label="Confidence before answering">
    <span>How sure are you? <small>Optional</small></span>
    <div>{levels.map(c=><button key={c} type="button" disabled={disabled}
      aria-pressed={value===c} onClick={()=>onChange(value===c ? "" : c)}>{c}</button>)}</div>
    {value && value!=="Skip" && <label className="estimate-choice">
      Chance my whole answer is correct
      <select disabled={disabled} value={forecast.estimate??""}
        onChange={e=>forecast.update(e.target.value===""?undefined:Number(e.target.value))}>
        <option value="">Optional</option>
        {Array.from({length:21},(_,i)=>i*5).map(n=><option key={n} value={n}>{n}%</option>)}
      </select>
    </label>}
  </div>;
}

export function NextIdea({skill,correct,confidence,helped=false,compare=true}:{
  skill:Skill;correct:boolean;confidence:Confidence;helped?:boolean;compare?:boolean;
}) {
  const learning=useIdeas();
  if (!learning) return null;
  const active=learning.active.find(x=>x.skill===skill);
  const text=helped ? "Try a fresh case without help when you’re ready." :
    !correct ? confidence==="Confident" ? "You felt sure. Compare two rules on a different example." :
      "Try a smaller step with a hint if you need it." :
    confidence==="Guessing" || confidence==="Unsure" ?
      "Your answer worked. Want to test it on a different example?" :
      "Try the rule on a different input.";
  return <div className="next-idea"><p>{text}</p>
    {compare && !correct && confidence==="Confident" && <Contrast skill={skill}/>}
    {active ? <button type="button" className="textBtn" onClick={()=>learning.start(skill)}>
      <Repeat2/> Revisit this idea</button> :
      <button type="button" className="textBtn" onClick={()=>learning.change("bookmark",skill)}>
        <Bookmark/> Save for another example</button>}
  </div>;
}

function IdeaRow({item,learning}:{item:Item;learning:Learning}) {
  const {book,now,change,start}=learning;
  const k=item.skill;
  const state=stateOf(item,now);
  const latest=book.history[k]?.at(-1);
  const inactive=["dismissed","resolved","snoozed"].includes(state);
  const due=dueAt(item);
  return <article className="idea-row">
    <div className="idea-line"><h3>{concepts[k]}</h3><span className={"idea-state "+state}>{statuses[state]}</span></div>
    <p>{reasons[item.reason]}</p>
    {latest && <small>Last attempt · {latest.source} · {latest.correct ? "Correct":"Needs practice"}
      {latest.helped && " with help"}{latest.confidence && " · "+latest.confidence} · {format(latest.at)}</small>}
    {item.first && <p>Independent check passed {format(item.first.at)}.
      {item.last ? " Confirmed on a different case "+format(item.last.at)+"." :
      " Next check "+format(due!)+"."}</p>}
    {state==="snoozed" && <p>Returns {format(item.snooze!)}.</p>}
    {state==="due" && <small>Try the check before opening saved explanations. Consulting related evidence returns this idea to practice.</small>}
    {state==="scheduled" && <small>Early practice cannot finish this review. A miss or hint returns it to practice.</small>}
    <div className="idea-actions">
      {!inactive && <>
        <button className="primary" onClick={()=>start(k)}>{state==="due" ? "Start 48-hour check" :
          item.current ? "Continue practice" : state==="scheduled" ? "Practise early" : "Try a fresh case"}</button>
        <button onClick={()=>change("snooze",k)}>Snooze 1 day</button>
        <button onClick={()=>change("dismiss",k)}>Dismiss</button>
      </>}
      {inactive && state!=="resolved" && <button className="secondary" onClick={()=>change("resume",k)}>Restore</button>}
      {state==="resolved" && <button onClick={()=>change("bookmark",k)}>Practise again</button>}
      <button onClick={()=>{if (confirm("Delete this follow-up and its local attempt history? Your practice days and separate notes stay in place.")) change("delete",k);}}>Delete</button>
    </div>
  </article>;
}

export function RevisitPanel({full=false}:{full?:boolean}) {
  const learning=useIdeas();
  if (!learning) return null;
  const {book,active,forget,change}=learning;
  const hidden=Object.values(book.items).filter(x=>!active.includes(x));
  const records=skills.flatMap(k=>(book.history[k]??[]).map(a=>({...a,skill:k}))).sort((a,b)=>b.at-a.at);
  if (!full && !active.length) return null;
  return <section className="idea-panel" aria-label="Revisit this idea">
    <h2><Repeat2/> Revisit this idea</h2>
    <p>{active.length ? "Try a different case now, then check it again after 48 hours." :
      "Missed answers and supported attempts appear here. You can also save an idea yourself."}</p>
    {active.map(item=><IdeaRow key={item.skill} item={item} learning={learning}/>)}
    {!full && <small>Manage saved ideas and confidence in Notebook.</small>}
    {full && <>
      <details><summary>Choose an idea to practise</summary>
        <div className="idea-actions">{skills.map(k=><button key={k} className="secondary"
          disabled={active.some(x=>x.skill===k)} onClick={()=>change("bookmark",k)}>
          <Bookmark/>{concepts[k]}</button>)}</div>
      </details>
      {!!hidden.length && <details><summary>Snoozed, dismissed and resolved ({hidden.length})</summary>
        {hidden.map(item=><IdeaRow key={item.skill} item={item} learning={learning}/>)}</details>}
      <details><summary><History/> Attempt history and privacy</summary>
        <p>Up to 40 recent attempts per skill stay in this browser, separately from SQL notes. Confidence is optional. It never changes a score.</p>
        {records.some(x=>x.confidence) && <button className="secondary" onClick={()=>{
          if (confirm("Remove saved confidence choices from this browser? Answers and practice dates will stay.")) forget();
        }}>Clear confidence choices</button>}
        {!records.length && <p>No attempts yet.</p>}
        {skills.filter(k=>!book.items[k] && book.history[k]?.length).map(k=>
          <button key={k} className="textBtn" onClick={()=>{if(confirm("Remove this skill’s attempt history?"))change("delete",k);}}>
            Clear {concepts[k]} history</button>)}
        <ol className="idea-history">{records.map(r=><li key={r.skill+r.id}>
          <b>{concepts[r.skill]}</b> · {r.source} · {format(r.at)}<br/>
          {r.correct?"Correct":"Incorrect"}{r.helped?" · Used help":""}{r.confidence && " · "+r.confidence}
          {r.confidence && Number.isFinite(r.estimate) && " · "+r.estimate+"%"+(r.parts?" for the whole answer":"")}
          {r.caseId && " · Case "+r.caseId}
        </li>)}</ol>
      </details>
    </>}
  </section>;
}

export function FollowupDialog() {
  const learning=useIdeas();
  const key=learning?.selected;
  if (!learning || !key) return null;
  const item=learning.book.items[key];
  if (!item) return null;
  return <Practice key={key+item.serial} item={item} learning={learning}/>;
}
function Practice({item,learning}:{item:Item;learning:Learning}) {
  const {record,now,dispatch,select,start}=learning;
  const key=item.skill;
  const [task]=useState(()=>checkFor(key,item.serial));
  const [answer,setAnswer]=useState("");
  const [why,choose]=useState("");
  const [confidence,rate,forecast]=useConfidence();
  const [help,setHelp]=useState(item.current?.helped ? 1 : 0);
  const [result,finish]=useState<boolean|null>(null);
  const ref=useRef<HTMLDialogElement>(null);
  const state=stateOf(item,now);
  useEffect(()=>{
    const dialog=ref.current!;
    dialog.showModal();
    return ()=>dialog.close();
  },[]);
  const close=()=>select(null);
  const isReview=state==="due" && item.current && item.current.started >= dueAt(item)!;
  return <dialog className="review-dialog" aria-labelledby="review-name" ref={ref} onCancel={close}>
    <div className="dialogIn">
      <div className="idea-line"><small>{isReview?"48-hour check":"Revisit this idea"} · Case {item.serial}</small>
        <button onClick={close} aria-label="Close practice"><X/></button></div>
      <h2 id="review-name">{concepts[key]}</h2>
      <div className="review-input">{task.input}</div>
      <p>{task.prompt}</p>
      {result===null ? <form onSubmit={e=>{
        e.preventDefault();
        if(!/^\d{1,5}$/.test(answer) || !why || !item.current) return;
        const ok=Number(answer)===task.answer && why===task.why;
        record(key,"Follow-up",ok,forecast,help>0,item.serial);
        const [topic,skill]=key.split("/");
        window.dispatchEvent(new CustomEvent("practice",{detail:{topic,skill,correct:ok && !help}}));
        finish(ok);
      }}>
        <label>Your prediction<input type="text" inputMode="numeric" maxLength={5} pattern="[0-9]{1,5}" required
          value={answer} onChange={e=>setAnswer(e.target.value)}/></label>
        <fieldset><legend>Which explanation fits?</legend>
          {task.options.map(option=><label className="review-option" key={option}>
            <input type="radio" name="explanation" required checked={why===option} onChange={()=>choose(option)}/>{option}
          </label>)}
        </fieldset>
        <ConfidencePicker forecast={forecast} value={confidence} onChange={rate}/>
        {help>0 && <div role="status" className="review-hint">{task.hints.slice(0,help).join(" ")}
          <br/>This counts as supported practice.</div>}
        {help>0 && <Contrast skill={key}/>}
        <div className="idea-actions">
          <button type="submit" className="primary">Check my reasoning</button>
          {help<2 && <button type="button" onClick={()=>{
            dispatch({type:"hint",skill:key,caseId:item.serial});
            setHelp(help+1);
          }}><Lightbulb/>{help ? "Another hint":"Show a hint"}</button>}
        </div>
        {!help && <small>Using a hint returns this idea to practice. Your next independent success starts a new 48-hour wait.</small>}
      </form> : <div role="status">
        <h3>{result ? "Both answers match." : "Compare your answers."}</h3>
        {!result && confidence==="Confident" ? <>
          <Contrast skill={key}/>
          <details><summary>Show the worked answer</summary>
            <p>You predicted {answer}. The result is <b>{task.answer}</b>. {task.why}</p>
          </details>
        </> : <p>You predicted {answer}. The result is <b>{task.answer}</b>. {task.why}</p>}
        {state==="resolved" ? <p><CheckCircle2/> Resolved. You applied this rule on two different cases, at least 48 hours apart.</p> :
        item.first ? <p>Review scheduled for {format(dueAt(item)!)}. This is separate from your notebook review.</p> :
        <p>{help ? "You used a hint. " : ""}Try a fresh case without help before scheduling a review.</p>}
        <div className="idea-actions">
          <button className="primary" onClick={close}>Done</button>
          {!item.first && <button onClick={()=>start(key)}>Try another case</button>}
        </div>
      </div>}
    </div>
  </dialog>;
}
