import { SESSION_COOKIE } from "@agent/lib/session";

// A relative Location: behind Railway's proxy the request URL can carry the internal host.
export function POST() {
  return new Response(null, {
    status: 303,
    headers: {
      location: "/sign-in",
      "set-cookie": `${SESSION_COOKIE}=; Path=/; Max-Age=0; HttpOnly; SameSite=Lax`,
    },
  });
}
