import { currentAccount } from "@/lib/session";
import { MAX_CV, deleteCv, readCv, writeCv } from "@/lib/user-data";

/** The signed-in account's CV, so the attachment survives reloads and other browsers. */
export async function GET(req: Request) {
  const account = await currentAccount(req.headers.get("X-Knock-Account"));
  if (!account) return new Response("Sign in first.", { status: 401 });
  const cv = await readCv(account.uid, new URL(req.url).searchParams.get("id"));
  if (!cv) return new Response("No CV saved.", { status: 404 });
  return new Response(new Uint8Array(cv.bytes), {
    headers: { "Content-Type": "application/pdf", "Cache-Control": "no-store", "X-Cv-Id": cv.id, "X-Cv-Name": encodeURIComponent(cv.name) },
  });
}

export async function PUT(req: Request) {
  const account = await currentAccount(req.headers.get("X-Knock-Account"));
  if (!account) return Response.json({ error: "Sign in first." }, { status: 401 });
  const form = await req.formData().catch(() => null);
  const file = form?.get("cv");
  const id = String(form?.get("id") ?? "");
  if (!(file instanceof File) || file.type !== "application/pdf" || !file.size || !/^[\w-]{1,128}$/.test(id)) return Response.json({ error: "Send a PDF and its id." }, { status: 400 });
  if (file.size > MAX_CV) return Response.json({ error: "That PDF is over 5 MB." }, { status: 400 });
  await writeCv(account.uid, id, file.name, Buffer.from(await file.arrayBuffer()));
  return Response.json({ ok: true });
}

export async function DELETE(req: Request) {
  const account = await currentAccount(req.headers.get("X-Knock-Account"));
  if (!account) return Response.json({ error: "Sign in first." }, { status: 401 });
  await deleteCv(account.uid);
  return Response.json({ ok: true });
}
