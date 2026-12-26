import {expect,it} from "vitest";
import {parseSource,runSQL} from "../src/engine";

it.each(["COUNT(NULL)","count ( null )","COUNT(DISTINCT NULL)","Count(Distinct   Null)"])("rejects %s instead of changing the query",call=>{
  expect(parseSource("[7, 8]. "+call+" returns 0.")).toHaveProperty("error");
});
it("still accepts real column names and missing rows",async()=>{
  const p=parseSource("[7, NULL, 8, 7]. COUNT(DISTINCT nullable_score) returns 2.");
  expect(p).toEqual({rows:[7,null,8,7],query:2});
  if("rows" in p) expect(await runSQL(p.rows)).toEqual([4,3,2]);
});
