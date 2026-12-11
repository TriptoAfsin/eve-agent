import type { NextConfig } from "next";
import { withEve } from "eve/next";
import { fileURLToPath } from "node:url";

// The agent project is the repo root. withEve makes `next dev` and `next start` run the agent next to the app and
// forward /eve/v1/* to it, so one service serves both.
const eveRoot = fileURLToPath(new URL("../..", import.meta.url));

// Read the root .env (written by `npm run bootstrap`) so the app and the agent share ADMIN_PASSWORD locally.
// Variables already set, such as Railway's, win.
try {
  process.loadEnvFile(`${eveRoot}.env`);
} catch {
  // No .env: fine on Railway.
}

const nextConfig: NextConfig = {
  // The app imports the agent's sign-in helper from ../../agent/lib.
  turbopack: { root: eveRoot },
  outputFileTracingRoot: eveRoot,
  poweredByHeader: false,
};

export default withEve(nextConfig, { eveRoot });
