import {spawn} from "node:child_process";
import {once} from "node:events";
import assert from "node:assert/strict";
import {readdirSync,readFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
const root=new URL("../",import.meta.url);

async function verify(flags, key, enabled) {
  // This check never contacts a provider, even when a real key exists in the shell.
  const child=spawn(process.execPath,["demo.mjs","0",...flags],{
    cwd:fileURLToPath(root),stdio:["ignore","pipe","inherit"],
    env:{...process.env,GEMINI_API_KEY:key},windowsHide:true
  });
  try {
    const [line]=await once(child.stdout,"data",{signal:AbortSignal.timeout(15000)});
    const url=String(line).match(/http:\/\/127\.0\.0\.1:\d+\//)[0];
    const body=await (await fetch(url)).text();
    assert.match(body,/Exception/);
    const files=readdirSync(new URL("build-client/assets/",root));
    for(const file of files) {
      const res=await fetch(url+"assets/"+file);
      assert.equal(res.status,200);
      assert.deepEqual(Buffer.from(await res.arrayBuffer()),readFileSync(new URL("build-client/assets/"+file,root)));
    }
    for (const path of ["package.json","src/main.tsx","worker/api.mjs",".env"]) {
      assert.equal((await fetch(url+path)).status,404);
    }
    const session=await fetch(url+"api/me");
    if(enabled) {
      assert.deepEqual(await session.json(),{localDemo:true,ai:true});
      const res=await fetch(url+"api/rank",{method:"POST",headers:{origin:"https://example.test"}});
      assert.equal(res.status,403);
    } else assert.equal(session.status,404);
    console.log("Verified local client and",files.length,"assets. Ranking enabled =",enabled);
  } finally {
    child.kill();
  }
}
await verify([],"fake",false);
await verify(["--rank"],"",false);
await verify(["--rank"],"fake",true);
