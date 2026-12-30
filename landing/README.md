# mocom 宣传页（landing）

mocom 的产品宣传 / 下载落地页，独立于 `web/`（网页版应用）和 `app/`（桌面与移动客户端）。

- 技术栈：Vue 3 + Vite，原生 CSS（CSS 变量、Grid / Flex）与内联 SVG 图标，无额外 UI 库
- 深色开发者工具风格，响应式适配 320px – 1440px+
- 首屏内置 **可交互的界面演示**：切换串口 / WebSocket / TCP / UDP、连接 / 断开、发送数据、点击预设指令、ASCII / HEX 切换、搜索、时间戳、换行、导出日志、明暗主题切换（数据均为本地模拟）

## 页面结构

| 区块 | 说明 |
| --- | --- |
| 顶部导航 | 全站锚点 + 「在线使用」入口，移动端折叠菜单 |
| Hero | 标题、核心卖点、双 CTA、数据指标、交互式演示窗口 |
| 连接方式 `#protocols` | 串口 / TCP / UDP / WebSocket 四种协议卡片，标明网页端与客户端是否可用，附 Web Serial API 浏览器要求 |
| 功能特性 `#features` | 8 张 Bento 卡片：多连接、预设指令、定时循环与自动应答、ASCII / HEX、接收区工具、数据合并与自动重连、本地优先、主题与双语 |
| 网页端 / 客户端 `#editions` | 两种形态的能力对比（网页端不支持 TCP / UDP） |
| 下载 `#download` | 网页版入口 + 6 个客户端安装包（macOS / Windows ×2 / Android ×2 / iOS） |
| 页脚 | 站内导航、快捷入口、备案信息 |

## 快速开始

```bash
cd landing
npm install
npm run dev       # http://localhost:5174
npm run build     # 产物输出到 dist/
npm run preview   # http://localhost:4174 预览构建产物
```

客户端安装包不再随页面一起构建，下载链接直接指向 GitHub Release 的资产（见下文「修改链接与版本」）。

## 修改链接与版本

所有对外链接、版本号与安装包清单集中在 `src/config.js`：

```js
export const site = {
  version: 'v0.1.0',           // 客户端版本
  webVersion: 'v0.0.6',        // 网页端版本
  webAppUrl: 'https://ablehack.github.io/mocom/web/',
  downloadBase: 'https://github.com/ablehack/mocom/releases/latest/download',
  // ...
};
```

也支持通过环境变量覆盖（写入 `.env.local` 或部署命令前）：

| 变量 | 作用 |
| --- | --- |
| `VITE_WEB_APP_URL` | 「在线使用」跳转地址 |
| `VITE_DOWNLOAD_BASE` | 安装包下载前缀，默认指向 `releases/latest/download`，可改为 CDN 或对象存储 |

安装包经由 GitHub Release 发布：`releases/latest/download/<file>` 始终指向最新一次 Release 的资产，因此发版后落地页无需改动。若客户端在 Intel Mac 或 Universal 下打包，需要同步调整 `src/config.js` 中 `clientDownloads` 的 `file` 字段与 Release 资产文件名。

## 部署

`vite.config.js` 中设置了 `base: './'`，`dist/` 是纯静态站点，资源全部使用相对路径，可直接放到任意域名、子目录或 FTP 目录，无需服务端路由回退。

仓库已配置 GitHub Actions（`.github/workflows/pages.yml`）：推送到 `main` 后自动构建，将 `landing/dist` 部署到站点根路径 `/`，并把 `web/dist` 部署到 `/mocom/web/`。

- 落地页：`https://ablehack.github.io/mocom/`
- 网页版：`https://ablehack.github.io/mocom/web/`
- 页面不加载任何外部字体、脚本或统计服务，所有数据留在浏览器本地。

## 目录

```
landing/
├── index.html                 # HTML 入口与 SEO meta
├── vite.config.js             # base: './'，开发端口 5174，预览端口 4174
├── public/
│   ├── favicon.svg            # 内嵌猫头图标的 SVG favicon
│   └── apple-touch-icon.png
└── src/
    ├── main.js                # 应用入口 + v-reveal 滚动显现指令
    ├── App.vue
    ├── config.js              # 站点链接、版本、安装包清单
    ├── styles/main.css        # 设计变量、按钮、标签、响应式基础
    ├── assets/appicon.png     # 来自 app/build/appicon.png
    └── components/
        ├── SiteHeader.vue
        ├── HeroSection.vue
        ├── AppMock.vue        # 可交互的产品界面演示
        ├── ProtocolSection.vue
        ├── FeatureSection.vue
        ├── CompareSection.vue
        ├── DownloadSection.vue
        ├── SiteFooter.vue
        ├── SectionHeading.vue
        └── UiIcon.vue
```

## 内容口径

- 客户端版本 `v0.1.0`（桌面 + 移动，Wails v3），网页端版本 `v0.0.6`
- 网页端仅支持串口（Web Serial API）与 WebSocket；TCP / UDP 仅在客户端提供
- 客户端产物：macOS Apple Silicon、Windows x64 / ARM64、Android arm64-v8a / x86_64、iOS 真机
- 功能描述均对应 `web/` 与 `app/` 现有实现（多连接、预设指令分组与 JSON 导入导出、定时循环、正则自动应答、数据合并 150 ms、IndexedDB 持久化、5000 条内存上限、WebSocket 自动重连等）
