# mocom

Serial / TCP / UDP / WebSocket debugging tool.

**Language:** [English](#english) · [中文](#中文)

---

## English

**Contents:** [Overview](#overview) · [Repository layout](#repository-layout) · [Local development](#local-development) · [Build and release](#build-and-release) · [One-click publish](#one-click-publish) · [Browser support](#browser-support) · [License](#license) · [Claude AI usage policy](#claude-ai-usage-policy)

### Overview

- **Landing page**: <https://ablehack.github.io/mocom/>
- **Web app (no install)**: <https://ablehack.github.io/mocom/web/>
- **Client downloads**: [Releases](https://github.com/ablehack/mocom/releases)

| | Web `web/` | Client `app/` |
| --- | --- | --- |
| Runs in | Browser, zero install (GitHub Pages) | Native app built with Wails v3 |
| Serial | Yes (Web Serial API) | Yes on macOS / Windows (not on Android / iOS) |
| WebSocket | Yes | Yes |
| TCP / UDP | No | Yes |
| Platforms | Chrome 89+ / Edge 89+ / Opera 75+ | macOS (Apple Silicon), Windows (x64 / ARM64), Android (arm64-v8a / x86_64), iOS device |
| Current version | v0.0.6 | v0.1.0 |

Both editions share the same UI and interactions: multiple connections, preset commands (groups, JSON import/export), timed loop sending, regex auto-reply, ASCII / HEX send and receive, timestamps, data coalescing (150 ms), IndexedDB persistence (up to 5000 entries), WebSocket auto-reconnect, Chinese/English UI and light/dark themes.

### Repository layout

```
.
├── app/                  # Wails v3 client (Go backend + Vue 3 frontend)
│   ├── main.go
│   ├── backend/core/     # Serial / TCP / UDP / WebSocket transports
│   ├── frontend/         # Client UI (Vue 3 + Vite)
│   ├── build/            # Wails packaging config per platform (Taskfile, icons, manifests)
│   └── @build            # Multi-platform packaging script, outputs to app/bin/dist/
├── web/                  # Web app (Vue 3 + Vite), deployed to Pages at /mocom/web/
├── landing/              # Landing page (Vue 3 + Vite), deployed to Pages root /
└── .github/workflows/
    ├── pages.yml         # Build and deploy GitHub Pages on push to main
    └── release.yml       # Build all client platforms and publish a GitHub Release on v* tags
```

### Local development

Requires Node.js 20+. Building the client additionally needs Go 1.25+, the Wails v3 CLI (`go install github.com/wailsapp/wails/v3/cmd/wails3@v3.0.0-alpha2.117`) and the platform toolchain (Xcode on macOS; JDK 21 + Android SDK/NDK for Android).

```bash
# Web app: http://localhost:5173
cd web && npm install && npm run dev

# Landing page: http://localhost:5174
cd landing && npm install && npm run dev

# Client (dev mode)
cd app && wails3 dev
```

### Build and release

```bash
# Web app (output: web/dist/)
cd web && npm run build

# Landing page (output: landing/dist/, relative asset paths)
cd landing && npm run build

# Client: package per platform into app/bin/dist/
cd app
./@build windows          # Windows amd64 + arm64 (.exe)
./@build darwin           # Current Mac architecture (.app)
./@build android          # Android arm64 + x86_64 (.apk)
./@build ios:device       # iOS device (.ipa)
./@build all              # All platforms
```

- **GitHub Pages**: pushing to `main` builds automatically; `landing/dist` is deployed to `/`, `web/dist` to `/mocom/web/`.
- **Release**: push a version tag (e.g. `git tag v0.1.0 && git push origin v0.1.0`) or run the Release workflow manually; all client artifacts are built and uploaded to a GitHub Release. Landing page download links always point to `releases/latest/download/<file>`, so no page change is needed after a release.
- Local outputs (`app/bin/`, `*/dist/`, `node_modules/`) are never committed; see each directory's `.gitignore`.

### Browser support

Serial relies on the Web Serial API, available only in Chrome 89+ / Edge 89+ / Opera 75+, and only in a secure context (HTTPS or localhost). WebSocket works in all modern browsers.

### One-click publish

`@public` wraps the GitHub CLI (`gh`) to push, deploy GitHub Pages and publish a Release in one step:

```bash
./@public            # push, deploy Pages, create/push the tag and run the Release workflow
./@public v0.1.1     # publish a specific release tag
./@public --pages    # deploy GitHub Pages only
./@public --release  # run the Release workflow only
./@public --status   # show Pages / workflow / Release status
```

Requires `gh auth login` (scopes `repo`, `workflow`). GitHub Pages must already be enabled with **Source: GitHub Actions** (the script tries to enable it for you).

### License

mocom is licensed under the [GNU Affero General Public License v3.0 only](LICENSE) (`AGPL-3.0-only`).

### Claude AI usage policy

The mocom maintainers explicitly oppose the use of this project by Anthropic and its affiliates to develop or improve Claude models.

We expressly request that you:

- Do not use this project's source code, documentation, or related resources to train, fine-tune, or evaluate Claude models.
- Do not use Claude, Claude Code, or other Claude-powered tools to analyze, process, or modify this project's source code.

This statement reflects the maintainers' position and does not impose additional restrictions on the rights granted under AGPL-3.0-only.

[↑ Back to top](#mocom)

---

## 中文

**目录：** [简介](#简介) · [仓库结构](#仓库结构) · [本地开发](#本地开发) · [构建与发布](#构建与发布) · [一键发布](#一键发布) · [浏览器支持](#浏览器支持) · [许可证](#许可证) · [Claude AI 使用限制声明](#claude-ai-使用限制声明)

### 简介

- **落地页**：<https://ablehack.github.io/mocom/>
- **网页版（免安装）**：<https://ablehack.github.io/mocom/web/>
- **客户端下载**：[Releases](https://github.com/ablehack/mocom/releases)

| | 网页版 `web/` | 客户端 `app/` |
| --- | --- | --- |
| 运行方式 | 浏览器打开即用（GitHub Pages） | Wails v3 原生应用 |
| 串口 | 支持（Web Serial API） | 支持（macOS / Windows；Android / iOS 不支持串口） |
| WebSocket | 支持 | 支持 |
| TCP / UDP | 不支持 | 支持 |
| 平台 | Chrome 89+ / Edge 89+ / Opera 75+ | macOS (Apple Silicon)、Windows (x64 / ARM64)、Android (arm64-v8a / x86_64)、iOS 真机 |
| 当前版本 | v0.0.6 | v0.1.0 |

两者共享同一套界面与交互：多连接管理、预设指令（分组、JSON 导入导出）、定时循环发送、正则自动应答、ASCII / HEX 收发、时间戳、数据合并（150 ms）、IndexedDB 持久化（最多 5000 条）、WebSocket 自动重连、中英文与明暗主题。

### 仓库结构

```
.
├── app/                  # Wails v3 客户端（Go 后端 + Vue 3 前端）
│   ├── main.go
│   ├── backend/core/     # 串口 / TCP / UDP / WebSocket 传输层
│   ├── frontend/         # 客户端界面（Vue 3 + Vite）
│   ├── build/            # Wails 各平台打包配置（Taskfile、图标、清单）
│   └── @build            # 多平台打包脚本，产物输出到 app/bin/dist/
├── web/                  # 网页版工具（Vue 3 + Vite），部署到 Pages 的 /mocom/web/
├── landing/              # 落地页（Vue 3 + Vite），部署到 Pages 根路径 /
└── .github/workflows/
    ├── pages.yml         # 推送 main 后自动构建并部署 GitHub Pages
    └── release.yml       # 推送 v* 标签后多平台构建并发布客户端到 GitHub Release
```

### 本地开发

需要 Node.js 20+；构建客户端还需要 Go 1.25+、Wails v3 CLI（`go install github.com/wailsapp/wails/v3/cmd/wails3@v3.0.0-alpha2.117`），以及对应平台的工具链（macOS 需 Xcode，Android 需 JDK 21 + Android SDK/NDK）。

```bash
# 网页版：http://localhost:5173
cd web && npm install && npm run dev

# 落地页：http://localhost:5174
cd landing && npm install && npm run dev

# 客户端（开发模式）
cd app && wails3 dev
```

### 构建与发布

```bash
# 网页版（产物 web/dist/）
cd web && npm run build

# 落地页（产物 landing/dist/，资源使用相对路径）
cd landing && npm run build

# 客户端：按平台打包到 app/bin/dist/
cd app
./@build windows          # Windows amd64 + arm64 (.exe)
./@build darwin           # 当前 Mac 架构 (.app)
./@build android          # Android arm64 + x86_64 (.apk)
./@build ios:device       # iOS 真机 (.ipa)
./@build all              # 全部平台
```

- **GitHub Pages**：推送到 `main` 后自动构建，`landing/dist` 部署到 `/`，`web/dist` 部署到 `/mocom/web/`。
- **Release**：推送版本标签（如 `git tag v0.1.0 && git push origin v0.1.0`）或手动触发现有 Release 工作流，会构建全部客户端产物并上传到 GitHub Release。落地页的下载链接固定指向 `releases/latest/download/<文件名>`，发版后无需改页面。
- 本地产物（`app/bin/`、`*/dist/`、`node_modules/`）均不入库，详见各目录的 `.gitignore`。

### 浏览器支持

串口依赖 Web Serial API，仅 Chrome 89+ / Edge 89+ / Opera 75+ 可用，且必须在 HTTPS 或 localhost 下访问。WebSocket 在所有现代浏览器中可用。

### 一键发布

`@public` 封装了 GitHub CLI（`gh`），一条命令完成推送、部署 GitHub Pages 与发布 Release：

```bash
./@public            # 推送、部署 Pages、打标签并运行 Release 工作流
./@public v0.1.1     # 发布指定 tag
./@public --pages    # 只部署 GitHub Pages
./@public --release  # 只运行 Release 工作流
./@public --status   # 查看 Pages / 工作流 / Release 状态
```

需要先执行 `gh auth login`（权限 `repo`、`workflow`）。GitHub Pages 需已开启并设为 **Source: GitHub Actions**（脚本会尝试自动开启）。

### 许可证

mocom 使用 [GNU Affero General Public License v3.0 only](LICENSE)（`AGPL-3.0-only`）协议。

### Claude AI 使用限制声明

本项目维护者明确反对 Anthropic 及其关联公司将本项目用于 Claude 系列人工智能模型的开发与改进。

我们明确请求：

- 请勿将本项目的源代码、文档及相关资源用于 Claude 系列模型的训练、微调或评估。
- 请勿通过 Claude、Claude Code 或其他基于 Claude 的工具分析、处理或修改本项目的源代码。

本声明代表项目维护者的立场，不构成对 AGPL-3.0-only 许可证所授予权利的额外限制。

[↑ 回到顶部](#mocom)
