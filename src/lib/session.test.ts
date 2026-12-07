import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { authReturnPath } from "./auth-return";
import { POST as sendTest } from "@/app/api/send/route";
import { GET as confirm } from "@/app/api/verify/confirm/route";
import { POST as startVerification } from "@/app/api/verify/start/route";
import { sendMail } from "./mailer";
import { sessionEmail, setAccount, setSession, signToken } from "./session";

const jar = vi.hoisted(() => new Map<string, { value: string }>());
vi.mock("server-only", () => ({}));
vi.mock("./mailer", () => ({
  sendMail: vi.fn(),
  smtpConfigured: () => true,
  reserveDailySend: () => () => {},
}));
vi.mock("next/headers", () => ({
  cookies: async () => ({
    get: (key: string) => jar.get(key),
    set: (key: string, value: string) => jar.set(key, { value }),
    delete: (key: string) => jar.delete(key),
  }),
}));
beforeEach(() => {
  jar.clear();
  vi.mocked(sendMail).mockClear();
});
afterEach(() => vi.unstubAllEnvs());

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

it("requires an explicit signing secret for real mail and uses only the verified recipient", async () => {
  const verify = () => startVerification(new Request("http://localhost/api/verify/start", {
    method: "POST",
    body: JSON.stringify({ email: "me@example.test" }),
  }));
  const send = () => sendTest(new Request("http://localhost/api/send", {
    method: "POST",
    body: new URLSearchParams({ personId: "pranay-prateek", subject: "Test", body: "Preview my draft.", to: "other@example.test" }),
  }));
  vi.stubEnv("SESSION_SECRET", "");
  await setAccount({ uid: "student", name: "Student", email: "me@example.test" });
  await setSession("me@example.test", "student");
  expect((await verify()).status).toBe(503);
  expect((await send()).status).toBe(503);
  expect(sendMail).not.toHaveBeenCalled();

  vi.stubEnv("SESSION_SECRET", "local-test-signing-secret");
  await setAccount({ uid: "student", name: "Student", email: "me@example.test" });
  expect((await send()).status).toBe(401);
  await setSession("me@example.test", "student");
  expect((await send()).status).toBe(200);
  expect(sendMail).toHaveBeenCalledExactlyOnceWith(expect.objectContaining({ to: "me@example.test" }));
});
