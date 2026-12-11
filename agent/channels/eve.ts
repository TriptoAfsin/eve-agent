import { eveChannel } from "eve/channels/eve";
import { localDev, verifyHttpBasic, type AuthFn } from "eve/channels/auth";
import { adminUsername, readCookie, SESSION_COOKIE, verifySessionToken } from "../lib/session.js";

// One admin account from the environment: ADMIN_USERNAME (default "admin") and ADMIN_PASSWORD.
// Without ADMIN_PASSWORD every production request is refused. No WWW-Authenticate challenge is sent,
// so a wrong password shows the chat page's own error instead of the browser's login box.
const admin: AuthFn = (request) => {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) return null;
  const result = verifyHttpBasic(request.headers.get("authorization"), {
    username: adminUsername(),
    password,
  });
  return result.ok ? result.sessionAuth : null;
};

// The Next.js chat app (apps/web) signs the admin in with a cookie; the browser sends it on every /eve/v1/* call.
// It returns exactly the principal HTTP Basic gives the admin: eve keys session ownership on the authenticator too,
// so a different name would hide the app's chats from API clients and the other way round.
const appSession: AuthFn = async (request) => {
  const token = readCookie(request.headers.get("cookie"), SESSION_COOKIE);
  if (!(await verifySessionToken(token))) return null;
  return { authenticator: "http-basic", principalId: adminUsername(), principalType: "user", attributes: {} };
};

export default eveChannel({
  auth: [admin, appSession, localDev()],
});
