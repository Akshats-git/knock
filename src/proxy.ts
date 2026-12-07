import { NextResponse, type NextRequest } from "next/server";
import { authReturnPath } from "@/lib/auth-return";
import { ACCOUNT_COOKIE, readAccountToken } from "@/lib/token";

/** Optimistic gate: the app needs an account, and the auth pages bounce a signed-in user into the app. */
export async function proxy(req: NextRequest) {
  const signedIn = (await readAccountToken(req.cookies.get(ACCOUNT_COOKIE)?.value)) !== null;
  const { pathname, search } = req.nextUrl;
  if (pathname.startsWith("/app") && !signedIn) {
    const url = new URL("/sign-in", req.url);
    url.searchParams.set("next", pathname + search);
    return NextResponse.redirect(url);
  }
  if ((pathname === "/sign-in" || pathname === "/sign-up") && signedIn) return NextResponse.redirect(new URL(authReturnPath(req.nextUrl.searchParams.get("next"), "/app"), req.url));
  return NextResponse.next();
}

export const config = { matcher: ["/app/:path*", "/sign-in", "/sign-up"] };
