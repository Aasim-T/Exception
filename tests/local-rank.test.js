import {it,expect,vi,afterEach} from "vitest";
import {localRank} from "../worker/local-rank.mjs";
import {Readable} from "node:stream";
const enabled = {GEMINI_API_KEY:"fake"};
const body = {q:"COUNT",excerpts:["COUNT(*)", "COUNT(code)"]};
async function send(handler, data=body, extra={}) {
  const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(data))]), {
    method:"POST",url:"/api/rank",
    headers:{host:"127.0.0.1:5190", origin:"http://127.0.0.1:5190", "content-type":"application/json",...extra}
  });
  const result={};
  const res={writeHead(code){result.code=code;},end(s){result.data=JSON.parse(s);}};
  await handler(req,res,5190);
  return result;
}
afterEach(()=>vi.unstubAllGlobals());
it("rejects missing keys, unrelated origins, wrong content type and excessive inputs before provider access", async()=>{
  const provider=vi.fn();
  vi.stubGlobal("fetch",provider);
  const on=localRank(enabled);
  expect((await send(localRank({}))).code).toBe(404);
  expect((await send(on,body,{origin:"https://example.test"})).code).toBe(403);
  expect((await send(on,body,{host:"example.test"})).code).toBe(403);
  expect((await send(on,body,{"content-type":"text/plain"})).code).toBe(415);
  expect((await send(on,{...body,q:"q".repeat(41000)})).code).toBe(413);
  expect((await send(on,{...body,excerpts:["x".repeat(701)]})).code).toBe(400);
  expect(provider).not.toHaveBeenCalled();
});
it("handles malformed model replies and timeouts, bounds calls and returns only passage indexes",async()=>{
  const provider=vi.fn().mockResolvedValueOnce(Response.json({}))
    .mockRejectedValueOnce(new Error("timeout"))
    .mockImplementation(async()=>Response.json({candidates:[{content:{parts:[{text:"[1,1,0]"}]}}]}));
  vi.stubGlobal("fetch",provider);
  const on=localRank(enabled);
  expect((await send(on)).code).toBe(502);
  expect((await send(on)).code).toBe(502);
  for(let i=0;i<8;i++) expect(await send(on)).toEqual({code:200,data:{ids:[1,0]}});
  expect((await send(on)).code).toBe(429);
  expect(provider).toHaveBeenCalledTimes(10);
});
