import { expect, test, vi, afterEach } from "vitest";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import api from "../worker/api.mjs";
import { blank } from "../src/study";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("drizzle/0001_profiles.sql", "utf8"));
const env = {
  DB: {
    prepare: (sql) => ({
      bind: (...args) => ({
        first: () => db.prepare(sql).get(...args),
        run: () => db.prepare(sql).run(...args),
      }),
    }),
  },
};
const origin = "https://example.test";
const call = (
  id = "a",
  method = "GET",
  data,
  path = "me",
  host = origin,
  conf = env,
) =>
  api.fetch(
    new Request(origin + "/api/" + path, {
      method,
      headers: {
        origin: host,
        "oai-authenticated-user-id": id,
        "content-type": "application/json",
      },
      body: JSON.stringify(data),
    }),
    conf,
  );
afterEach(() => vi.unstubAllGlobals());
test("sign-in required, invalid writes and unexpected origins rejected", async () => {
  expect((await call("")).status).toBe(401);
  expect((await call("a", "PUT", { ...blank, score: "120" })).status).toBe(400);
  expect(
    (await call("a", "PUT", blank, "me", "https://other.test")).status,
  ).toBe(403);
});
test("profile is scoped, drops extra fields, editable and removable", async () => {
  expect(
    (await call("a", "PUT", { ...blank, name: "Test", extra: "ignored" }))
      .status,
  ).toBe(200);
  const a = await (await call()).json(),
    b = await (await call("b")).json();
  expect(a.profile).toEqual({ ...blank, name: "Test" });
  expect(b.profile).toBeNull();
  expect(a.scope).not.toEqual(b.scope);
  await call("a", "PUT", { ...blank, days: 12 });
  expect((await (await call()).json()).profile.days).toBe(12);
  await call("a", "DELETE");
  expect((await (await call()).json()).profile).toBeNull();
});
const rank = (key) =>
  call(
    "a",
    "POST",
    { q: "test", excerpts: ["test", "check"] },
    "rank",
    origin,
    { ...env, GEMINI_API_KEY: key },
  );
test("no key means no provider request", async () => {
  const spy = vi.fn();
  vi.stubGlobal("fetch", spy);
  expect((await rank()).status).toBe(503);
  expect(spy).not.toHaveBeenCalled();
});
test("mock AI can only select actual passages", async () => {
  const fake = (ids) =>
    Response.json({
      candidates: [{ content: { parts: [{ text: JSON.stringify(ids) }] } }],
    });
  const spy = vi
    .fn()
    .mockResolvedValueOnce(fake([1, 1, 0]))
    .mockResolvedValueOnce(fake([2]));
  vi.stubGlobal("fetch", spy);
  expect(await (await rank("fake")).json()).toEqual({ ids: [1, 0] });
  expect(spy.mock.calls[0][1].headers["x-goog-api-key"]).toBe("fake");
  expect((await rank("fake")).status).toBe(502);
});
