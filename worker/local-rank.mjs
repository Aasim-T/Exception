import { rank,tutor } from "./api.mjs";

// Optional loopback demo only. Hosted requests still use the gateway in api.mjs.
export function localRank(env) {
  const calls = [];
  return async (req, res, port) => {
    const host = "127.0.0.1:" + port;
    function reply(code, body = {}) {
      res.writeHead(code, {"Content-Type":"application/json","Cache-Control":"no-store"});
      res.end(JSON.stringify(body));
    }
    if (!env.GEMINI_API_KEY) return reply(404);
    if (req.headers.host !== host) return reply(403);
    if (req.url === "/api/me" && req.method === "GET") {
      return reply(200, {localDemo:true, ai:true});
    }
    if (!["/api/rank","/api/tutor"].includes(req.url) || req.method !== "POST") return reply(404);
    if (req.headers.origin !== "http://" + host) return reply(403);
    if (req.headers["content-type"]?.split(";")[0].trim() !== "application/json") return reply(415);
    const now = Date.now();
    while (calls.length && calls[0] <= now - 60000) calls.shift();
    if (calls.length >= 10) return reply(429);
    let data;
    try {
      let size = 0;
      const chunks = [];
      for await (const chunk of req) {
        size += chunk.length;
        if (size > 40960) return reply(413);
        chunks.push(chunk);
      }
      data = JSON.parse(Buffer.concat(chunks).toString("utf8"));
    } catch {
      return reply(400);
    }
    if (calls.length >= 10) return reply(429);
    calls.push(Date.now());
    try {
      const result = await (req.url==="/api/tutor"?tutor:rank)(data, env);
      return reply(result.status, await result.json());
    } catch {
      return reply(502);
    }
  };
}
