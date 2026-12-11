import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { adminPassword, SESSION_COOKIE, verifySessionToken } from "@agent/lib/session";

// Sends signed-out visitors to /sign-in. The agent's routes (/eve/v1/*) check the same cookie themselves.
export async function proxy(request: NextRequest) {
  // Local development without ADMIN_PASSWORD: no sign-in, like the agent's localDev().
  if (adminPassword() === undefined && process.env.NODE_ENV !== "production") return NextResponse.next();
  if (await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value)) return NextResponse.next();
  const target = new URL("/sign-in", request.url);
  const next = request.nextUrl.pathname + request.nextUrl.search;
  if (next !== "/" && request.nextUrl.pathname !== "/sign-out") target.searchParams.set("next", next);
  return NextResponse.redirect(target);
}

export const config = {
  // Everything except sign-in, the agent's own routes (they check the cookie themselves), Next's assets and the
  // icons. Anchored, so a future /icons or /sign-in-help page is still protected.
  matcher: [
    "/((?!sign-in$|eve/|_eve_internal/|\\.well-known/|_next/|icon\\.svg$|apple-icon(?:$|\\?|/)|favicon\\.ico$).*)",
  ],
};
