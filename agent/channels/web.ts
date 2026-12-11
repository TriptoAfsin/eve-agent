import { defineChannel, GET } from "eve/channels";
import { chatPage } from "../web/chat-page.js";

// Serves the built-in chat page at "/chat" (eve keeps "/" for its own status page). The page holds no secrets: it asks for the admin password and
// sends it as HTTP Basic auth on every call to the eve API (/eve/v1/*), which checks it in channels/eve.ts.
export default defineChannel({
  routes: [
    GET("/chat", async () =>
      new Response(chatPage, {
        headers: {
          "content-type": "text/html; charset=utf-8",
          "cache-control": "no-store",
          "content-security-policy":
            "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
          "x-content-type-options": "nosniff",
          "referrer-policy": "no-referrer",
        },
      }),
    ),
  ],
});
