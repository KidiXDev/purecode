<p align="center">
  <img src="./assets/prod/purecode-black-web-icon-192x192.png" alt="PureCode icon" width="64" height="64" />
</p>

# PureCode

PureCode is a local-first desktop and web client for coding agents such as Codex, Claude Code, and other ACP-compatible agents. It focuses on performance and privacy. PureCode is an unofficial fork of [T3 Code](https://github.com/pingdotgg/t3code).

## Run from source

Use the Node version in [package.json](./package.json), then run:

```sh
pnpm install
pnpm dev
```

Use `pnpm dev:desktop` for the Electron client. The [development runbook](./docs/operations/00_development.md) covers build and packaging commands.

Install and sign in to at least one [supported coding agent](./docs/user/providers-acp.md) before starting a thread. New threads use the current checkout by default. Choose **New worktree** when you want an isolated checkout, or set a project default in Settings.

Direct remote access is available over LAN, Tailscale, and SSH. Local diagnostics include resource monitoring, error logs, and token usage.

## License

[MIT](./LICENSE). See the [upstream trademark policy](./TRADEMARK.md).
