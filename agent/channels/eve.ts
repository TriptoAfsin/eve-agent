import { eveChannel } from "eve/channels/eve";
import { localDev, verifyHttpBasic, type AuthFn } from "eve/channels/auth";

// One admin account from the environment: ADMIN_USERNAME (default "admin") and ADMIN_PASSWORD.
// Without ADMIN_PASSWORD every production request is refused. No WWW-Authenticate challenge is sent,
// so a wrong password shows the chat page's own error instead of the browser's login box.
const admin: AuthFn = (request) => {
  const password = process.env.ADMIN_PASSWORD?.trim();
  if (!password) return null;
  const result = verifyHttpBasic(request.headers.get("authorization"), {
    username: process.env.ADMIN_USERNAME?.trim() || "admin",
    password,
  });
  return result.ok ? result.sessionAuth : null;
};

export default eveChannel({
  auth: [admin, localDev()],
});
