// One-time local setup: writes .env from .env.example with a generated ADMIN_PASSWORD and SESSION_SECRET.
// Never overwrites an existing .env. No database or Docker needed: eve keeps sessions in .eve/.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { randomBytes } from "node:crypto";

if (existsSync(".env")) {
  console.log(".env already exists, left as it is.");
} else {
  const password = randomBytes(18).toString("base64url");
  const env = readFileSync(".env.example", "utf8")
    .replace(/^ADMIN_PASSWORD=.*$/m, `ADMIN_PASSWORD=${password}`)
    .replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET=${randomBytes(32).toString("base64url")}`);
  writeFileSync(".env", env);
  console.log("Wrote .env with a generated ADMIN_PASSWORD and SESSION_SECRET.");
}

const text = readFileSync(".env", "utf8");
const key = [
  "AI_GATEWAY_API_KEY",
  "ANTHROPIC_API_KEY",
  "OPENAI_API_KEY",
  "GOOGLE_GENERATIVE_AI_API_KEY",
  "XAI_API_KEY",
  "DEEPSEEK_API_KEY",
  "MOONSHOT_API_KEY",
  "ZAI_API_KEY",
  "OPENAI_COMPATIBLE_API_KEY",
].some((name) =>
  new RegExp(`^${name}=\\S+`, "m").test(text),
);
console.log(
  key
    ? "Ready. Run: npm run dev (the agent in the terminal) or npm run dev:web (the Next.js chat app)"
    : "Next: put one model key in .env (Anthropic, OpenAI, Gemini, Grok, DeepSeek, Kimi, GLM or AI Gateway; see the list there), then run: npm run dev or npm run dev:web",
);
