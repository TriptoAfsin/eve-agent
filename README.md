<p align="center">
  <a href="https://vercel.com/eve"><img src="assets/brand/eve.svg" alt="Eve" height="88"></a>
</p>

<h1 align="center">Eve Agent on Railway</h1>

<p align="center">
  <a href="https://github.com/TriptoAfsin/eve-agent/releases"><img src="https://img.shields.io/github/v/release/TriptoAfsin/eve-agent?label=release" alt="Latest release"></a>
  <a href="LICENSE"><img src="https://img.shields.io/github/license/TriptoAfsin/eve-agent" alt="MIT licence"></a>
  <a href="https://vercel.com/eve"><img src="https://img.shields.io/badge/built%20with-Eve-000" alt="Built with Eve"></a>
</p>

A self-hosted AI agent on Railway, built on [Eve](https://github.com/vercel/eve): durable sessions on a volume,
tools with human approval, an HTTP and MCP API, and your choice of model provider.

> Work in progress. The code, the docs and the "Deploy on Railway" buttons land here once each template is tested.

## Templates in this repo

| Template | Folder | What you get |
|---|---|---|
| Eve Agent | `agent/` | The agent service alone, with a volume and a health check |
| Eve Agent + <picture><source media="(prefers-color-scheme: dark)" srcset="assets/brand/tanstack-emblem-white.svg"><img src="assets/brand/tanstack-emblem-black.svg" alt="" height="14"></picture> [TanStack Start](https://tanstack.com/start/latest) | `agent/` + `ui-tanstack/` | The agent plus a chat UI built with TanStack Start |
| Eve Agent + Next.js | `agent/` + `ui-next/` | The agent plus a chat UI built with Next.js |

## Releases

Versions follow [Semantic Versioning](https://semver.org) and are listed under
[Releases](https://github.com/TriptoAfsin/eve-agent/releases) and in `CHANGELOG.md`. Release Please opens a release
PR from conventional commits (`feat:`, `fix:` ...); merging it tags `vX.Y.Z` and publishes the release. The first
release ships with the first working template.

## License

MIT for the code in this repo. Eve itself is Apache-2.0 (see its own license). Community template: not affiliated
with or endorsed by Vercel, TanStack or Railway. Their logos are used only to show what this is built with.
