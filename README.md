# Eve Agent

A self-hosted AI agent on Railway, built on [Eve](https://github.com/vercel/eve): durable sessions on a volume,
tools with human approval, an HTTP and MCP API, and your choice of model provider.

> Work in progress. The code, the docs and the "Deploy on Railway" buttons land here once each template is tested.

## Templates in this repo

| Template | Folder | What you get |
|---|---|---|
| Eve Agent | `agent/` | The agent service alone, with a volume and a health check |
| Eve Agent + TanStack Start | `agent/` + `ui-tanstack/` | The agent plus a chat UI built with TanStack Start |
| Eve Agent + Next.js | `agent/` + `ui-next/` | The agent plus a chat UI built with Next.js |

## License

MIT for the code in this repo. Eve itself is Apache-2.0 (see its own license). Not affiliated with or endorsed by
Vercel, TanStack or Railway.
