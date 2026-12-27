// @vitest-environment jsdom
import { afterEach, expect, test, vi } from "vitest";
import { blank, session } from "../src/study";

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.unstubAllEnvs();
});

test("the public demo restores a browser profile without contacting an API", async () => {
  vi.stubEnv("MODE", "public-demo");
  const fetch = vi.fn();
  vi.stubGlobal("fetch", fetch);
  const guest = { signedIn: false, scope: "guest", ai: false, profile: null };
  expect(await session()).toEqual(guest);
  const profile = { ...blank, name: "Example" };
  localStorage.setItem("guest.profile", JSON.stringify(profile));
  expect(await session()).toEqual({ ...guest, profile });
  expect(fetch).not.toHaveBeenCalled();
});

test("the normal build still honors a server sign-in challenge", async () => {
  vi.stubEnv("MODE", "production");
  localStorage.setItem("guest.profile", JSON.stringify(blank));
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue({ status: 401 }));
  expect(await session()).toMatchObject({ login: true, profile: null, ai: false });
});
