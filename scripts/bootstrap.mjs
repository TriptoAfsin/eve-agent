// One-time local setup: writes .env from .env.example with a generated ADMIN_PASSWORD.
// Never overwrites an existing .env. No database or Docker needed: eve keeps sessions in .eve/.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

if (existsSync(".env")) {
  console.log(".env already exists, left as it is.");
} else {
  const password = randomBytes(18).toString("base64url");
  const env = readFileSync(".env.example", "utf8").replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD=${password}`);
  writeFileSync(".env", env);
  console.log("Wrote .env with a generated ADMIN_PASSWORD.");
}

const text = readFileSync(".env", "utf8");
const key = ["AI_GATEWAY_API_KEY", "ANTHROPIC_API_KEY", "OPENAI_API_KEY"].some((name) =>
  new RegExp(`^${name}=\\S+`, "m").test(text),
);
console.log(
  key
    ? "Ready. Run: npm run dev"
    : "Next: put one model key in .env (AI_GATEWAY_API_KEY, ANTHROPIC_API_KEY or OPENAI_API_KEY), then run: npm run dev",
);
