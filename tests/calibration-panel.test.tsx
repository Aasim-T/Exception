// @vitest-environment jsdom
import {act} from "react";
import {createRoot} from "react-dom/client";
import {it,expect,vi} from "vitest";
import Calibration from "../src/CalibrationPanel";
import {emptyBook,reduceBook,type Book} from "../src/followups";

it("keeps the range comparison, recency filter and practice action consistent with history",()=>{
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT",true);
  const host=document.body.appendChild(document.createElement("div"));
  const root=createRoot(host);
  const onPractice=vi.fn();
  const skill="sql/distinct";
  let book=emptyBook;
  for(let i=0;i<12;i++){
    book=reduceBook(book,{type:"observe",skill,attempt:{
      id:String(i),at:i,source:"Quick Exam",confidence:"Confident",
      estimate:i<2?100:i<7?30:90,correct:i<2 || (i-2)%5<3
    }});
  }
  const render=(value:Book)=>act(()=>root.render(<Calibration book={value} now={15} onPractice={onPractice}/>));
  const click=(label:string)=>{
    const el=Array.from(host.querySelectorAll("button")).find(b=>b.textContent?.trim()===label);
    expect(el,label).toBeTruthy();
    act(()=>el!.click());
  };
  try{
    render(book);
    expect(host.textContent).toContain("12 rated answers");
    click("Latest 10");
    expect(host.textContent).toContain("10 rated answers");
    expect(host.querySelector(".cal-gap")?.textContent).toContain("30 percentage points");
    expect(host.querySelector(".cal-caution")).toBeTruthy();
    expect(onPractice).not.toHaveBeenCalled();
    click("Practise this skill");
    expect(onPractice).toHaveBeenCalledWith(skill);
    render(reduceBook(book,{type:"snooze",skill,at:14}));
    expect(host.textContent).not.toContain("Practise this skill");
    render(reduceBook(book,{type:"forget-confidence"}));
    expect(host.querySelector(".cal-gap")).toBeNull();
    expect(host.textContent).toContain("No rated answers");
    expect(onPractice).toHaveBeenCalledTimes(1);
  }finally{
    act(()=>root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  }
});
