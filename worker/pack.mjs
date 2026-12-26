import {
  readFileSync,
  writeFileSync,
  mkdirSync,
  rmSync,
  readdirSync,
} from "node:fs";
import { extname, join, relative, sep } from "node:path";
const types = {
  ".woff2": "font/woff2",
  ".css": "text/css",
  ".html": "text/html;charset=UTF-8",
  ".wasm": "application/wasm",
  ".js": "text/javascript",
  ".mjs": "text/javascript",
  ".svg": "image/svg+xml",
};
const assets = {};
for (const item of readdirSync("build-client", {
  recursive: true,
  withFileTypes: true,
})) {
  if (!item.isFile()) continue;
  const file = join(item.parentPath, item.name);
  const urlPath = "/" + relative("build-client", file).split(sep).join("/");
  assets[urlPath] = [
    types[extname(file)] || "application/octet-stream",
    readFileSync(file).toString("base64"),
  ];
}
if (!assets["/index.html"]) throw Error("Client missing");
rmSync("dist", { recursive: true, force: true });
mkdirSync("dist/server", { recursive: true });
writeFileSync(
  "dist/server/index.js",
  "const files=" +
    JSON.stringify(assets) +
    ";\n" +
    readFileSync("worker/api.mjs", "utf8"),
);
