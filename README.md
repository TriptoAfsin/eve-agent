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
a shell and file sandbox, a small chat page and the full eve HTTP API, on your own model key: Anthropic, OpenAI, or any provider through Vercel AI Gateway.

## What you get

- **One service, `agent`**: the eve server (`eve start`) with the agent in `agent/`.
- **A volume** on `/app/.eve/.workflow-data`, so conversations survive redeploys.
- **A chat page** at `/chat`, and the eve API at `/eve/v1/*` for your own apps, `curl` and `eve remote connect`.
- **One admin account** from variables: `ADMIN_USERNAME` (default `admin`) and a generated `ADMIN_PASSWORD`.
  Every API call needs it, as HTTP Basic auth. Without `ADMIN_PASSWORD` the agent refuses everything.
- **A sandbox without Docker**: eve's just-bash shell and file system (with Python and JavaScript), so the agent's
  shell and file tools work on Railway.

## Deploy on Railway

[![Deploy on Railway](https://railway.com/button.svg)](https://railway.com/new/template/yhMTep?utm_medium=integration&utm_source=button&utm_campaign=eve-agent)

Add one model key on the deploy page (see [Model keys](#model-keys)). The template is a draft until it is published; the button works now.

### Model keys

Set at least one. The agent uses the first one that is set, in this order:

| Variable | Provider | `MODEL` (optional) |
|---|---|---|
| `AI_GATEWAY_API_KEY` | [Vercel AI Gateway](https://vercel.com/ai-gateway): Anthropic, OpenAI, Google, xAI and more with one key | A gateway ID, e.g. `anthropic/claude-sonnet-5`. Empty: `openai/gpt-6-luna-fast` |
| `ANTHROPIC_API_KEY` | Anthropic | A Claude model ID. Empty: eve's default Claude model |
| `OPENAI_API_KEY` | OpenAI | An OpenAI model ID. Empty: eve's default OpenAI model |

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

## Run it locally

```bash
git clone https://github.com/TriptoAfsin/eve-agent.git
cd eve-agent
npm install
npm run bootstrap   # writes .env with a generated ADMIN_PASSWORD; add one model key to it
npm run dev         # eve's dev server and terminal UI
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

## Templates in this repo

| Template | What you get |
|---|---|
| Eve Agent | The agent service with its chat page, a volume and a health check |
| Eve Agent + <picture><source media="(prefers-color-scheme: dark)" srcset="assets/brand/tanstack-emblem-white.svg"><img src="assets/brand/tanstack-emblem-black.svg" alt="" height="14"></picture> [TanStack Start](https://tanstack.com/start/latest) | Planned: the agent plus a chat app built with TanStack Start |
| Eve Agent + Next.js | Planned: the agent plus a chat app built with Next.js |

## Releases

Versions follow [Semantic Versioning](https://semver.org) and are listed under
[Releases](https://github.com/TriptoAfsin/eve-agent/releases) and in `CHANGELOG.md`. Release Please opens a release
PR from conventional commits (`feat:`, `fix:` ...); merging it tags `vX.Y.Z` and publishes the release. The first
release ships with the first working template.

## License

MIT for the code in this repo. Eve itself is Apache-2.0 (see its own license). Community template: not affiliated
with or endorsed by Vercel, TanStack or Railway. Their logos are used only to show what this is built with.
