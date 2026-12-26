import { createServer } from "node:http";
import { readdirSync, readFileSync } from "node:fs";
import { extname } from "node:path";
import { fileURLToPath } from "node:url";

const base = new URL("./build-client/", import.meta.url);
const types = {
  ".css": "text/css", ".js": "text/javascript", ".mjs": "text/javascript",
  ".woff2": "font/woff2", ".wasm": "application/wasm", ".html": "text/html; charset=utf-8",
};
const files = new Map();
for (const name of ["index.html", ...readdirSync(fileURLToPath(new URL("assets/", base))).map(n => "assets/" + n)]) {
  if (types[extname(name)]) files.set("/" + name, readFileSync(new URL(name, base)));
}
const server = createServer((req, res) => {
  const path = req.url.split("?")[0];
  const file = path === "/" ? "/index.html" : path;
  if (!["GET", "HEAD"].includes(req.method) || !files.has(file)) {
    res.writeHead(404).end();
    return;
  }
  res.writeHead(200, {"Content-Type": types[extname(file)], "Cache-Control": "no-store"});
  res.end(req.method === "HEAD" ? undefined : files.get(file));
});
server.on("error", err => {
  console.error(err.code === "EADDRINUSE" ? "Port in use. Try node demo.mjs 5191" : err.message);
  process.exitCode = 1;
});
server.listen(Number(process.argv[2] || 5190), "127.0.0.1", () => {
  console.log("Open http://127.0.0.1:" + server.address().port + "/ in your browser. Press Ctrl+C to stop.");
});
