<p align="center">
  <a href="https://vercel.com/eve"><img src="assets/brand/eve.svg" alt="Eve" height="88"></a>
</p>

<h1 align="center">Eve Agent on Railway</h1>

<p align="center">
  <!-- release badge: add back after the first release -->
  <a href="LICENSE"><img src="https://img.shields.io/github/license/TriptoAfsin/eve-agent" alt="MIT licence"></a>
  <a href="https://vercel.com/eve"><img src="https://img.shields.io/badge/built%20with-Eve-000" alt="Built with Eve"></a>
</p>

A self-hosted AI agent on Railway, built on [Eve](https://github.com/vercel/eve): durable sessions on a volume,
a shell and file sandbox, a small chat page (or a full Next.js chat app) and the full eve HTTP API, on your own model key: Claude, GPT, Gemini, Grok, DeepSeek, Kimi, GLM, any OpenAI-compatible API, or Vercel AI Gateway.

## Screenshots

<p align="center">
  <img src="docs/screenshots/chat-dark.png" alt="The chat page at /chat, dark mode" width="100%" />
</p>
<p align="center">
  <img src="docs/screenshots/sign-in.png" alt="Sign-in: the page says the password is in Railway, agent service, Variables, ADMIN_PASSWORD" width="49%" />
  <img src="docs/screenshots/chat-light.png" alt="The chat page, light mode" width="49%" />
</p>
<p align="center">
  <img src="docs/screenshots/phone-chat-dark.png" alt="The chat page on a phone" width="30%" />
</p>

## What you get

- **One service, `agent`**: the eve server (`eve start`) with the agent in `agent/`.
- **A volume** on `/app/.eve/.workflow-data`, so conversations survive redeploys.
- **A chat page** at `/chat`, and the eve API at `/eve/v1/*` for your own apps, `curl` and `eve remote connect`.
- **One admin account** from variables: `ADMIN_USERNAME` (default `admin`) and a generated `ADMIN_PASSWORD`.
  Every API call needs it, as HTTP Basic auth. Without `ADMIN_PASSWORD` the agent refuses everything.
- **A sandbox without Docker**: eve's just-bash shell and file system (with Python and JavaScript), so the agent's
  shell and file tools work on Railway.

## Deploy on Railway

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template/eve-agent?utm_medium=integration&utm_source=button&utm_campaign=eve-agent)

Add one model key on the deploy page (see [Model keys](#model-keys)). The template is a draft until it is published; the button works now.

### Model keys

Set at least one. The agent uses the first one that is set, in this order:

| Variable | Provider | `MODEL` (optional) |
|---|---|---|
| `AI_GATEWAY_API_KEY` | [Vercel AI Gateway](https://vercel.com/ai-gateway): every provider below and more with one key | A gateway ID, e.g. `anthropic/claude-sonnet-5`. Empty: `openai/gpt-6-luna-fast` |
| `ANTHROPIC_API_KEY` | [Anthropic](https://console.anthropic.com/settings/keys) (Claude) | Empty: `claude-sonnet-5` |
| `OPENAI_API_KEY` | [OpenAI](https://platform.openai.com/api-keys) (GPT) | Empty: `gpt-6-luna` |
| `GOOGLE_GENERATIVE_AI_API_KEY` | [Google AI Studio](https://aistudio.google.com/apikey) (Gemini) | Empty: `gemini-3.5-flash` |
| `XAI_API_KEY` | [xAI](https://console.x.ai) (Grok) | Empty: `grok-4.7` |
| `DEEPSEEK_API_KEY` | [DeepSeek](https://platform.deepseek.com/api_keys) | Empty: `deepseek-v4-pro` |
| `MOONSHOT_API_KEY` | [Moonshot AI](https://platform.moonshot.ai/console/api-keys) (Kimi) | Empty: `kimi-k3` |
| `ZAI_API_KEY` | [Z.ai](https://z.ai/manage-apikey/apikey-list) (GLM) | Empty: `glm-5.4` |
| `OPENAI_COMPATIBLE_API_KEY` | Any OpenAI-compatible API: OpenRouter, Groq, Together, Mistral, a local server. Also set `OPENAI_COMPATIBLE_BASE_URL` (e.g. `https://openrouter.ai/api/v1`) | Required: that service's model ID |

With a direct key, `MODEL` is the provider's own model ID (`claude-opus-5-5`, `gemini-3.1-pro-preview`). For a model
the build doesn't know yet, the chat page asks for `MODEL_CONTEXT_WINDOW` (its context window in tokens).

Without any key the agent still starts, and the chat page tells you which variable to add.

### First login

1. Open the `agent` service in Railway, then **Variables**, and copy `ADMIN_PASSWORD`.
2. Open `https://<your-agent-domain>/chat` and sign in as `admin` with that password.

Forgot it, or want a new one? Change `ADMIN_PASSWORD` in Variables and redeploy.

### Talk to it from code or the terminal

```bash
# health (public)
curl https://<your-agent-domain>/eve/v1/health

# start a session with a first message
curl -u admin:<ADMIN_PASSWORD> -H "Content-Type: application/json" \
  -d '{"message":"Hello"}' https://<your-agent-domain>/eve/v1/session

# eve's terminal UI against the deployed agent
npx eve remote connect --url https://admin:<ADMIN_PASSWORD>@<your-agent-domain>
```

## Eve Agent + Next.js

The same agent with a full chat app in front of it, built with [Next.js](https://nextjs.org) from Eve's own web
chat (`apps/web`): streaming replies with Markdown and code, tool calls as cards, approvals and questions answered
in the chat, one link per conversation (`/s/<id>`), light and dark.

<p align="center">
  <img src="docs/screenshots/next-chat-dark.png" alt="The Next.js chat app, dark mode" width="100%" />
</p>
<p align="center">
  <img src="docs/screenshots/next-sign-in.png" alt="Sign-in: the page says the password is in Railway, Variables, ADMIN_PASSWORD" width="49%" />
  <img src="docs/screenshots/next-chat-light.png" alt="The Next.js chat app, light mode" width="49%" />
</p>
<p align="center">
  <img src="docs/screenshots/next-phone-chat-dark.png" alt="The Next.js chat app on a phone" width="30%" />
</p>

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template/C8SzA-?utm_medium=integration&utm_source=button&utm_campaign=eve-agent)

- **One service, `web`**, built from `Dockerfile.next`: `next start` serves the app and runs the agent next to it
  (`eve/next`), forwarding `/eve/v1/*` to it. Same volume, same model keys.
- **Sign-in** with the admin password (web → Variables → `ADMIN_PASSWORD`), kept in a cookie for 30 days and
  signed with `SESSION_SECRET`. Changing either one signs every browser out. The API still takes HTTP Basic auth.
- **First login:** open the `web` service's domain, paste the password, and chat.

Locally: `npm run bootstrap`, add a model key to `.env`, then `npm run dev:web` and open http://localhost:3000.
Production build: `npm run build && npm run build:web && npm run start:web`.

## Eve Agent Headless

Only the agent: no chat page and no web app, just the HTTP API (`/eve/v1/*`) for your own apps, scripts, Slack bots
or eve's terminal client. Same agent, model keys, volume and health check as the other templates.

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template/TEMPLATE_CODE_HEADLESS?utm_medium=integration&utm_source=button&utm_campaign=eve-agent)

- **One service, `agent`**, built from `Dockerfile.headless`, which leaves out the `/chat` channel.
- **Auth:** HTTP Basic with `admin` and the password in agent → Variables → `ADMIN_PASSWORD`. `/eve/v1/health` is public.
- **First call:**

  ```bash
  curl -u admin:$ADMIN_PASSWORD -H 'content-type: application/json' \
    -d '{"message":"Hello"}' https://<your-domain>/eve/v1/session
  ```

  It answers `202` with a session ID; read the reply at `/eve/v1/session/<id>/stream`.

## Run it locally

```bash
git clone https://github.com/TriptoAfsin/eve-agent.git
cd eve-agent
npm install
npm run bootstrap   # writes .env with a generated ADMIN_PASSWORD; add one model key to it
npm run dev         # eve's dev server and terminal UI
npm run dev:web     # or: the Next.js chat app, with the agent behind it
```

Node 24 or newer. No database and no Docker: eve keeps sessions in `.eve/`. For a production run, `npm run build`
then `npm start`, and open `/chat`.

## Make the code yours

On Railway, open the `agent` service, then **Settings**, then **Source**, and choose **Eject**. Railway copies this
repo to your GitHub account and deploys from your copy. Then change the agent:

- `agent/instructions.md`: who the agent is and how it answers
- `agent/agent.ts`: how the model is chosen (`MODEL` picks one without a code change)
- `agent/tools/`, `agent/skills/`, `agent/connections/`: tools, skills and MCP servers (see eve's docs in
  `node_modules/eve/docs` after `npm install`)
- `agent/channels/eve.ts`: who may call the API
- `apps/web/`: the Next.js chat app (colours in `app/globals.css`, the chat in `app/_components/`)

## Templates in this repo

| Template | What you get |
|---|---|
| Eve Agent | The agent service with its chat page, a volume and a health check |
| Eve Agent + <picture><source media="(prefers-color-scheme: dark)" srcset="assets/brand/tanstack-emblem-white.svg"><img src="assets/brand/tanstack-emblem-black.svg" alt="" height="14"></picture> [TanStack Start](https://tanstack.com/start/latest) | Planned: the agent plus a chat app built with TanStack Start |
| Eve Agent + Next.js | The agent plus the Next.js chat app in one service (`Dockerfile.next`) |
| Eve Agent Headless | The agent and its HTTP API only, no chat page (`Dockerfile.headless`) |

## Releases

Versions follow [Semantic Versioning](https://semver.org) and are listed under
[Releases](https://github.com/TriptoAfsin/eve-agent/releases) and in `CHANGELOG.md`. Release Please opens a release
PR from conventional commits (`feat:`, `fix:` ...); merging it tags `vX.Y.Z` and publishes the release. The first
release ships with the first working template.

## License

MIT for the code in this repo. Eve itself is Apache-2.0 (see its own license). Community template: not affiliated
with or endorsed by Vercel, Next.js, TanStack, Railway or any model provider named here. Their logos are used only to show what this is built with.
