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

const key = /^ANTHROPIC_API_KEY=(.+)$/m.exec(readFileSync(".env", "utf8"))?.[1]?.trim();
console.log(
  key
    ? "Ready. Run: npm run dev"
    : "Next: put your Anthropic key in .env as ANTHROPIC_API_KEY (https://console.anthropic.com/settings/keys), then run: npm run dev",
);
