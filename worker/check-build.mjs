import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join, sep } from "node:path";
import worker from "../dist/server/index.js";

let checked = 0;
for (const item of readdirSync("build-client", { recursive: true, withFileTypes: true })) {
  if (!item.isFile()) continue;
  const path = join(item.parentPath, item.name);
  const url = path.split(sep).slice(1).join("/");
  const response = await worker.fetch(new Request("https://test.invalid/" + url), {});
  assert.equal(response.status, 200, url);
  assert.deepEqual(Buffer.from(await response.arrayBuffer()), readFileSync(path), url);
  checked++;
}
assert.ok(checked > 1);
assert.equal((await worker.fetch(new Request("https://test.invalid/"), {})).status, 200);
console.log("Worker returned all " + checked + " client files byte-for-byte.");
