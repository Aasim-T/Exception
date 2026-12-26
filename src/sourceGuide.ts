import { parseSource } from "./engine";
import type { matches } from "./study";

export type Passage = ReturnType<typeof matches>[number];
export function guidance(text:string) {
  if (!("error" in parseSource(text)) || /\b(count|distinct|null)\b/i.test(text))
    return ["What does each row represent here?", "Try changing one value to a repeat. Then try a missing value instead.", "Compare all rows, recorded values and different recorded values. Which one does the question ask for?"];
  if (/\bbinary[\s-]+search\b/i.test(text))
    return ["What order does this search assume?", "Circle the midpoint and the target. Which side will be discarded?", "Try an unsorted array. Can one target be found while another is missed?"];
  return ["Which words in this passage address your question?", "State the claim in your own words. What condition does it rely on?", "Find another passage that might disagree. What evidence would settle it?"];
}
export function verifiedPassages(list:Passage[],ids:unknown) {
  if(!Array.isArray(ids) || ids.some(x=>!Number.isInteger(x)||x<0||x>=list.length))
    throw Error("Invalid reference");
  return [...new Set<number>(ids)].slice(0,3).map(i=>list[i]);
}
