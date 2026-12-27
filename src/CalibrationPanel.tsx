import {useState} from "react";
import {ArrowRight,ChartNoAxesColumn,ChevronDown,Lightbulb} from "lucide-react";
import {calibration,practiceTarget,type Period,type Scope} from "./calibration";
import {concepts,skills,type Book,type Skill} from "./followups";
import "./calibration.css";

const percent=(v:number|null)=>v===null?"—":Math.round(v)+"%";
const rounded=(v:number)=>Math.round(v*10)/10;
function direction(gap:number){
  const amount=Math.round(Math.abs(gap)*10)/10;
  if(amount===0)return "Your average estimate matched your accuracy.";
  return "Your average estimate was "+amount+" percentage "+(amount===1?"point":"points")+
    (gap>0?" above ":" below ")+"your accuracy.";
}

function RangePlot({estimate,actual}:{estimate:number;actual:number}){
  return <div className="cal-plot" aria-hidden="true">
    <span style={{left:Math.min(estimate,actual)+"%",width:Math.abs(estimate-actual)+"%"}}/>
    <i className="cal-predicted" style={{left:estimate+"%"}}/>
    <i className="cal-actual" style={{left:actual+"%"}}/>
  </div>;
}

export default function Calibration({book,now,onPractice}:{
  book:Book;now:number;onPractice:(skill:Skill)=>void;
}){
  const [scope,select]=useState<Scope>("all");
  const [period,setPeriod]=useState<Period>("saved");
  const {overall,helped,forecast,shared,bins,groups,focus,confidentCount,incomplete,rangeGap,mixed}=calibration(book,scope,period);
  const target=practiceTarget(book,focus?.skill,now);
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
      <div className="cal-filters">
        <label>View results for
          <select value={scope} onChange={e=>select(e.target.value as Scope)}>
            <option value="all">All skills</option>
            {skills.map(k=><option key={k} value={k}>{concepts[k]}</option>)}
          </select>
        </label>
        <div role="group" aria-label="Rated answers to include">
          <button type="button" aria-pressed={period==="saved"} onClick={()=>setPeriod("saved")}>All saved</button>
          <button type="button" aria-pressed={period==="latest"} onClick={()=>setPeriod("latest")}>Latest 10</button>
        </div>
      </div>
      <div aria-live="polite">
        {period==="latest" && rated>0 && <p className="cal-note">Showing the latest {rated} rated {rated===1?"submission":"submissions"} for this selection, including those with help.</p>}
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
          <div className="cal-tip"><Lightbulb aria-hidden="true"/><div><p>{advice}</p>
            {target&&<button type="button" onClick={()=>onPractice(target.skill)}>
              {target.review?"Open due review":"Practise this skill"} <ArrowRight aria-hidden="true"/>
            </button>}
          </div></div>
          {!!trend.length && <div className="cal-trend">
            <h3>Recent changes</h3>
            {trend.map(g=><p key={g.level}><b>{g.level}</b> · {g.earlier.right} of 5 correct in the previous five, {g.recent.right} of 5 in the latest five.</p>)}
          </div>}
          <h3>Estimates and results</h3>
          {forecast?<>
            <div className="cal-numbers">
              <div><strong>{rounded(forecast.predicted)}%</strong>Average estimate</div>
              <div><strong>{rounded(forecast.accuracy!)}%</strong>Actual accuracy</div>
            </div>
            <p>Based on {forecast.total} {forecast.total===1?"answer":"answers"} with a percentage estimate. {forecast.total>=5?direction(forecast.gap):"The comparison is preliminary until five estimates are available."}</p>
            {forecast.total>=5 && mixed && <p className="cal-caution">Some estimates were high and others low. The overall average hides part of the difference. Check the ranges below.</p>}
            <details><summary>See estimates by range</summary>
              {forecast.total>=5 && rangeGap!==null && <p className="cal-gap">
                Across ranges, estimates differed from actual accuracy by <b>{rounded(rangeGap)} percentage {rounded(rangeGap)===1?"point":"points"}</b> on average. Each range is weighted by its answer count.
              </p>}
              <div className="cal-legend" aria-hidden="true">
                <span><i className="cal-predicted"/>Estimate</span><span><i className="cal-actual"/>Accuracy</span>
              </div>
              <table aria-label="Estimated chance compared with observed accuracy by range"><thead><tr><th>Range</th><th className="cal-scale"><div><span>0%</span><span>50%</span><span>100%</span></div></th><th>Estimate</th><th>Correct</th></tr></thead>
                <tbody>{bins.map(b=>b.stats&&<tr key={b.min}>
                  <th scope="row">{b.min}–{b.max}%</th>
                  <td className="cal-scale"><RangePlot estimate={b.stats.predicted} actual={b.stats.accuracy!}/></td>
                  <td>{rounded(b.stats.predicted)}%</td>
                  <td>{b.stats.right}/{b.stats.total} · {rounded(b.stats.accuracy!)}%</td>
                </tr>)}</tbody>
              </table>
              <p className="cal-note">Each row compares the average estimate with the share correct. A range with very few answers can change quickly.</p>
            </details>
          </>:<p>After choosing a confidence level, you can estimate the chance your answer is correct. Only percentages you choose are used here.</p>}
        </>}
        {!!helped.total&&<p className="cal-note">With recorded help · {helped.right} of {helped.total} correct. These answers are shown separately.</p>}
      </div>
      <details><summary>How this works</summary>
        <p>Each rated submission counts once. A multi-part SQL answer needs every part correct in All skills. Assisted work, skipped choices and blank ratings stay out of the comparison.</p>
        {incomplete&&<p>Some older or incomplete SQL records cannot be grouped reliably, so they are omitted.</p>}
        <p>Latest 10 takes the ten newest rated questions for the selected skills. The range comparison uses the absolute difference in each range so high and low estimates cannot cancel out.</p>
        <p>Recent changes compare two groups of five at the same confidence level. A repeated miss is a prompt to practise. These numbers never affect grades, streaks or review dates.</p>
        <p>Results use the last 40 saved attempts per skill on this device. Open the privacy controls in your attempt history to clear labels and estimates.</p>
      </details>
    </div>
  </details>;
}
