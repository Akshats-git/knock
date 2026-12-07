import { currentAccount } from "@/lib/session";
import { readState, writeState } from "@/lib/user-data";

/** The signed-in account's saved work. */
export async function GET(req: Request) {
  const account = await currentAccount(req.headers.get("X-Knock-Account"));
  if (!account) return Response.json({ error: "Sign in first." }, { status: 401 });
  return Response.json({ state: await readState(account.uid) }, { headers: { "Cache-Control": "no-store" } });
}

export async function PUT(req: Request) {
  const account = await currentAccount(req.headers.get("X-Knock-Account"));
  if (!account) return Response.json({ error: "Sign in first." }, { status: 401 });
  try {
    const saved = await writeState(account.uid, await req.text());
    if (!saved) return Response.json({ error: "A newer copy is already saved." }, { status: 409 });
    return Response.json({ ok: true });
  } catch (e) {
    return Response.json({ error: (e as Error).message }, { status: 400 });
  }
}
