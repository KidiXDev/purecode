<p align="center">
  <img src="./assets/prod/purecode-black-web-icon-192x192.png" alt="PureCode icon" width="72" height="72" />
</p>

<h1 align="center">PureCode</h1>

<p align="center">
  A lightweight, local-first GUI for the coding agents you already pay for.
</p>

<p align="center">
  <a href="https://github.com/KidiXDev/purecode/releases/latest"><img alt="Latest release" src="https://img.shields.io/github/v/release/KidiXDev/purecode?label=release" /></a>
  <a href="./LICENSE"><img alt="MIT license" src="https://img.shields.io/github/license/KidiXDev/purecode" /></a>
</p>

PureCode runs Codex, Claude Code, Cursor, OpenCode and other agents on your own machine and gives
them one fast desktop and web app. Bring your own subscriptions: PureCode drives each agent's
official CLI, so your existing logins and plans keep working.

It is an unofficial fork of [T3 Code](https://github.com/pingdotgg/t3code), trimmed down to the
local app. The cloud account, relay, mobile app and product analytics are gone.

## Features

- **Many agents, one app.** Switch between providers per thread, with each agent's own models,
  permission modes and usage limits.
- **Worktrees built in.** Run a thread in the current checkout or in an isolated git worktree.
- **Source control.** Review diffs, commit, and open or follow pull requests without leaving the
  thread.
- **Terminal, files and previews.** Integrated terminal, file viewer and browser previews next to
  the chat.
- **Work from anywhere.** Reach your machine from other devices over LAN, Tailscale or SSH. There
  is no cloud relay.
- **Runs in the background.** Keep the server running as a system service and reconnect any time.
- **Private by default.** Threads, settings and logs stay on your computer.

## Install

### Desktop app

Download the latest build from [Releases](https://github.com/KidiXDev/purecode/releases/latest):

| Platform | File                                                                  |
| -------- | --------------------------------------------------------------------- |
| macOS    | `PureCode-<version>-arm64.dmg` (Apple silicon) or `-x64.dmg` (Intel)  |
| Windows  | `PureCode-<version>-x64.exe` or `-arm64.exe`                          |
| Linux    | `PureCode-x86_64.AppImage` / `PureCode-arm64.AppImage`, or the `.deb` |

The app updates itself when a new release is published.

> [!NOTE]
> Builds are not code-signed yet. On macOS, right-click the app and choose **Open** the first time,
> or run `xattr -cr /Applications/PureCode*.app`. On Windows, choose **More info → Run anyway** in
> the SmartScreen prompt.

### Command line (server and web app)

```bash
curl -fsSL https://raw.githubusercontent.com/KidiXDev/purecode/main/scripts/install.sh | sh
```

On Windows, in PowerShell:

```powershell
irm https://raw.githubusercontent.com/KidiXDev/purecode/main/scripts/install.ps1 | iex
```

Then run `purecode` to start the server and open the web app. `purecode up` shares it with your
other devices, and `purecode service install` keeps it running in the background.

## Supported agents

Install and sign in to at least one agent, then enable it in **Settings → Providers**:

[Codex](./docs/user/providers-codex.md) ·
[Claude Code](./docs/user/providers-claude.md) ·
[Cursor](./docs/user/cursor.md) ·
[OpenCode](./docs/user/providers-opencode.md) ·
[Antigravity](./docs/user/providers-antigravity.md) ·
[Kiro](./docs/user/providers-kiro.md) ·
[Pi](./docs/user/providers-pi.md) ·
[Muse Code](./docs/user/providers-muse.md) ·
[fx](./docs/user/providers-fx.md) ·
Grok Build · [ACP Registry agents](./docs/user/providers-acp.md) such as GitHub Copilot

## Documentation

- [Install and set up providers](./docs/user/install.md)
- [Remote access](./docs/user/remote-access.md)
- [Running in the background](./docs/user/background-service.md)
- [Keyboard shortcuts](./docs/user/keybindings.md)
- [Privacy](./docs/user/privacy.md)
- [All user guides](./docs/README.md)

## Build from source

PureCode uses [Vite+](https://viteplus.dev/guide/) (`vp`), which provides the pinned Node version:

```bash
git clone https://github.com/KidiXDev/purecode.git
cd purecode
vp i
vp run dev          # server + web app
vp run dev:desktop  # Electron app
```

Open the pairing URL the dev runner prints. The
[development runbook](./docs/operations/00_development.md) covers testing, packaging and
releases.

## License

[MIT](./LICENSE). PureCode is based on [T3 Code](https://github.com/pingdotgg/t3code) by T3 Tools
Inc. and is not affiliated with or endorsed by its authors. See the
[trademark policy](./TRADEMARK.md).
