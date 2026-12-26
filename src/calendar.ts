import { makeSchedule, splitTime, type StudyDay } from "./schedule";

export type Calendar = {
  exam: string;
  overrides: Record<string, number>;
};
export const defaultCalendar: Calendar = {exam:"",overrides:{}};
export function dayKey(i=0, today=new Date()) {
  const date=new Date(today);
  date.setDate(date.getDate()+i);
  return [date.getFullYear(),String(date.getMonth()+1).padStart(2,"0"),
    String(date.getDate()).padStart(2,"0")].join("-");
}
export function cleanCalendar(value:unknown, today=new Date()):Calendar {
  const raw=value as Partial<Calendar>|null;
  const valid=(key:string)=>/^\d{4}-\d\d-\d\d$/.test(key) && key>=dayKey(0,today);
  const overrides=Object.fromEntries(Object.entries(raw?.overrides??{}).filter(
    ([k,n])=>valid(k) && Number.isInteger(n) && (n===0 || (n>=5 && n<=180))));
  return {exam:typeof raw?.exam==="string" && valid(raw.exam)?raw.exam:"",overrides};
}
export function arrange(days:number,budget:number,weak:string[],done:string[],calendar:Calendar,today=new Date()) {
  const tasks=makeSchedule(days,budget,weak,done);
  const schedule: (StudyDay & {date:string; paused:boolean;examDay:boolean})[]=[];
  let used=0;
  for(let i=0;i<tasks.length;i++){
    const date=dayKey(i,today);
    if(calendar.exam && date>calendar.exam) break;
    const examDay=calendar.exam===date;
    const minutes=examDay ? 0 : calendar.overrides[date] ?? budget;
    const task=tasks[used];
    const paused=minutes===0;
    schedule.push({...task,date,paused,examDay,minutes,
      title:paused ? examDay ? "Exam day":"Rest day" : task.title,
      blocks:paused?[]:splitTime(minutes,task.task,i)});
    if(!paused) used++;
  }
  return {schedule,deferred:tasks.slice(used)};
}
