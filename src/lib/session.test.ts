import { beforeEach, expect, it, vi } from "vitest";
import { authReturnPath } from "./auth-return";
import { GET as confirm } from "@/app/api/verify/confirm/route";
import { sessionEmail, setAccount, setSession, signToken } from "./session";

const jar = vi.hoisted(() => new Map<string, { value: string }>());
vi.mock("server-only", () => ({}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (key: string) => jar.get(key),
    set: (key: string, value: string) => jar.set(key, { value }),
    delete: (key: string) => jar.delete(key),
  }),
}));
beforeEach(() => jar.clear());

it("uses a verified test address only for its owning account", async () => {
  await setSession("me@example.test", "student");
  expect(await sessionEmail("student")).toBe("me@example.test");
  expect(await sessionEmail("other")).toBeNull();
  expect(await sessionEmail()).toBeNull();
});

it("returns to the same follow-up after verification, including the existing query", async () => {
  const next = "/app/draft/pranay-prateek?kind=followup1&review=1";
  const token = await signToken({ uid: "student", email: "me@example.test", purpose: "verify", next }, "20m");
  const req = new Request("http://localhost/api/verify/confirm?token=" + token);
  const login = new URL((await confirm(req)).headers.get("Location")!);
  expect(login.pathname).toBe("/sign-in");
  expect(authReturnPath(login.searchParams.get("next"))).toBe("/api/verify/confirm?token=" + token);
  expect(await sessionEmail("student")).toBeNull();
  await setAccount({ uid: "other", name: "Other", email: "other@example.test" });
  expect((await confirm(req)).headers.get("Location")).toContain("verify=account");
  expect(await sessionEmail("other")).toBeNull();
  await setAccount({ uid: "student", name: "Student", email: "student@example.test" });
  expect((await confirm(req)).headers.get("Location")).toBe("http://localhost" + next + "&verified=1");
  expect(await sessionEmail("student")).toBe("me@example.test");
});
