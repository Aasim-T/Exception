import {useState} from "react";
import {ChartNoAxesColumn,ChevronDown,Lightbulb} from "lucide-react";
import {calibration,type Scope} from "./calibration";
import {concepts,skills,type Book} from "./followups";
import "./calibration.css";

const percent=(v:number|null)=>v===null?"—":Math.round(v)+"%";
function direction(gap:number){
  const amount=Math.round(Math.abs(gap)*10)/10;
  if(amount===0)return "Your average estimate matched your accuracy.";
  return "Your average estimate was "+amount+" percentage "+(amount===1?"point":"points")+
    (gap>0?" above ":" below ")+"your accuracy.";
}

export default function Calibration({book}:{book:Book}){
  const [scope,select]=useState<Scope>("all");
  const {overall,helped,forecast,shared,bins,groups,focus,confidentCount,incomplete}=calibration(book,scope);
  const confident=groups[2];
  const rated=overall.total+helped.total;
  const trend=groups.filter(g=>g.total>=10);
  const advice=focus?
    "Review “"+concepts[focus.skill]+"”. You missed this skill in "+focus.misses+" of your last "+confidentCount+" confident answers. Try building a case where two rules give different results.":
    confident.total>=5 && confident.right===confident.total?
    "Your confident predictions held up in this set. Try changing one condition and explain why the answer changes.":
    groups[0].right+groups[1].right>=3?
    "You got several answers right while guessing or unsure. Explain one in your own words, then test the rule on a fresh input.":
    "Before checking your next answer, name the condition that could change it. Choose a confidence level, then compare your reasoning with the result.";
  return <details className="calibration">
    <summary>
      <ChartNoAxesColumn aria-hidden="true"/>
      <span><strong>Confidence calibration</strong>
        <small>{rated? "See when your confidence matched your results.":"Compare how sure you felt with what you got right."}</small>
      </span>
      <ChevronDown aria-hidden="true"/>
    </summary>
    <div className="cal-body">
      <label>View results for
        <select value={scope} onChange={e=>select(e.target.value as Scope)}>
          <option value="all">All skills</option>
          {skills.map(k=><option key={k} value={k}>{concepts[k]}</option>)}
        </select>
      </label>
      <div aria-live="polite">
        {!overall.total && <p>{helped.total?"So far, all rated answers here used help. Try another case without a hint.":"No rated answers here yet. Choose Guessing, Unsure or Confident before checking an answer. You can always skip."}</p>}
        {!!overall.total && <>
          <div className="cal-heading"><h3>Accuracy by confidence</h3>
            <span>{overall.total} rated {overall.total===1?"answer":"answers"} without recorded help</span>
          </div>
          {groups.map(g=><div className="cal-row" key={g.level}>
            <span>{g.level}</span>
            <span className="cal-rail" aria-hidden="true"><i style={{width:(g.accuracy??0)+"%"}}/></span>
            <span>{g.total?g.right+" of "+g.total:"No data"}</span>
            <strong>{percent(g.accuracy)}</strong>
          </div>)}
          {shared&&<p className="cal-note">SQL questions use one rating for the whole answer. Here each question shows only this skill’s result. Whole-answer estimates appear under All skills.</p>}
          {overall.total<5&&<p className="cal-note">Early results. A few answers can change these percentages substantially.</p>}
          <div className="cal-tip"><Lightbulb aria-hidden="true"/><p>{advice}</p></div>
          {!!trend.length && <div className="cal-trend">
            <h3>Recent changes</h3>
            {trend.map(g=><p key={g.level}><b>{g.level}</b> · {g.earlier.right} of 5 correct in the previous five, {g.recent.right} of 5 in the latest five.</p>)}
          </div>}
          <h3>Estimates and results</h3>
          {forecast?<>
            <div className="cal-numbers">
              <div><strong>{Math.round(forecast.predicted*10)/10}%</strong>Average estimate</div>
              <div><strong>{Math.round(forecast.accuracy!*10)/10}%</strong>Actual accuracy</div>
            </div>
            <p>Based on {forecast.total} {forecast.total===1?"answer":"answers"} with a percentage estimate. {forecast.total>=5?direction(forecast.gap):"Add more estimates to compare the results after five answers."}</p>
            <details><summary>See estimates by range</summary>
              <table><thead><tr><th>Estimate</th><th>Average</th><th>Correct</th></tr></thead>
                <tbody>{bins.map(b=>b.stats&&<tr key={b.min}>
                  <td>{b.min}–{b.max}%</td><td>{percent(b.stats.predicted)}</td>
                  <td>{b.stats.right}/{b.stats.total} · {percent(b.stats.accuracy)}</td>
                </tr>)}</tbody>
              </table>
              <p>High and low estimates can cancel out in an average. Compare each range with its own results.</p>
            </details>
          </>:<p>After choosing a confidence level, you can estimate the chance your answer is correct. Only percentages you choose are used here.</p>}
        </>}
        {!!helped.total&&<p className="cal-note">With recorded help · {helped.right} of {helped.total} correct. These answers are shown separately.</p>}
      </div>
      <details><summary>How this works</summary>
        <p>Each rated submission counts once. A multi-part SQL answer needs every part correct in All skills. Assisted work, skipped choices and blank ratings stay out of the comparison.</p>
        {incomplete&&<p>Some older or incomplete SQL records cannot be grouped reliably, so they are omitted.</p>}
        <p>Recent changes compare two groups of five at the same confidence level. A repeated miss is a prompt to practise. These numbers never affect grades, streaks or review dates.</p>
        <p>Results use the last 40 saved attempts per skill on this device. Open the privacy controls in your attempt history to clear labels and estimates.</p>
      </details>
    </div>
  </details>;
}
