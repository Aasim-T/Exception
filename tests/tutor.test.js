import {expect,it,vi,afterEach} from "vitest";
import api,{tutor} from "../worker/api.mjs";
const data={question:"Why?",previous:"How does COUNT work?",excerpts:["COUNT ignores missing marks."]};
const env={GEMINI_API_KEY:"mock",GEMINI_MODEL:"test-model"};
const valid={point:"Missing marks are skipped.",index:0,quote:"ignores missing marks"};
const result=points=>Response.json({candidates:[{content:{parts:[{text:JSON.stringify(points)}]}}]});
afterEach(()=>vi.unstubAllGlobals());
it("rejects absent keys, oversized prompts and untrusted origins before contacting a provider",async()=>{
  const f=vi.fn();vi.stubGlobal("fetch",f);
  expect((await tutor(data,{})).status).toBe(503);
  for(const bad of [{question:" "},{excerpts:[]},{previous:"x".repeat(301)},{excerpts:["x".repeat(701)]}]){
    expect((await tutor({...data,...bad},env)).status).toBe(400);
  }
  const req=new Request("https://test.invalid/api/tutor",{method:"POST",headers:{"content-type":"application/json","origin":"https://other.invalid","oai-authenticated-user-id":"one"},body:JSON.stringify(data)});
  expect((await api.fetch(req,env)).status).toBe(403);
  expect(f).not.toHaveBeenCalled();
});
it("sends only approved fields and accepts exact citations and abstention",async()=>{
  const f=vi.fn().mockResolvedValueOnce(result([valid])).mockResolvedValueOnce(result([]));vi.stubGlobal("fetch",f);
  expect(await (await tutor({...data,profile:"private"},env)).json()).toEqual({points:[valid]});
  const [url,opts]=f.mock.calls[0];
  expect(url).toContain("test-model:generateContent");
  expect(JSON.parse(JSON.parse(opts.body).contents[0].parts[0].text)).toEqual(data);
  expect(await (await tutor(data,env)).json()).toEqual({points:[]});
});
it("rejects invented references, invalid structure, timeouts and outages",async()=>{
  const f=vi.fn();vi.stubGlobal("fetch",f);
  for(const points of [[{...valid,index:1}],[{...valid,quote:"fake"}],[{...valid,quote:" "}],{},[valid,valid,valid,valid]]){
    f.mockResolvedValueOnce(result(points));expect((await tutor(data,env)).status).toBe(502);
  }
  f.mockRejectedValueOnce(Error("timeout")).mockResolvedValueOnce(new Response("",{status:429}));
  for(let i=0;i<2;i++)expect((await tutor(data,env)).status).toBe(502);
});
