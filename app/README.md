# mocom 客户端（Wails v3）

桌面与移动端原生客户端，支持串口（macOS / Windows 仅桌面端）、TCP、UDP、WebSocket。

## 环境要求

- Go 1.25+
- Node.js 20+
- Wails v3 CLI，版本与 `go.mod` 一致：

  ```bash
  go install github.com/wailsapp/wails/v3/cmd/wails3@v3.0.0-alpha2.117
  ```

- 平台工具链：macOS 需 Xcode；Windows 无需额外安装；Android 需 JDK 21 与 Android SDK/NDK（`sdkmanager 'ndk;26.3.11579264'`）；iOS 需 Xcode 与 iOS SDK。

## 开发

```bash
wails3 dev     # 热重载开发模式
```

## 打包

使用根目录的 `@build` 脚本（封装了 `wails3 task`），产物统一输出到 `bin/dist/`：

```bash
./@build windows            # windows:amd64 + windows:arm64
./@build darwin             # 当前 Mac 架构
./@build android            # android:arm64 + android:x86_64
./@build ios:device         # iOS 真机 .ipa
./@build all                # 全部平台
./@build --list             # 列出所有目标
./@build -f windows:amd64   # -f 强制重建
```

产物文件名：

| 平台 | 文件名 |
| --- | --- |
| Windows x64 | `mocom-windows-amd64.exe` |
| Windows ARM64 | `mocom-windows-arm64.exe` |
| macOS | `mocom-darwin-<arch>.app`（发布时打包为 `mocom-darwin-arm64.zip`） |
| Android arm64-v8a | `mocom-android-arm64-v8a.apk` |
| Android x86_64 | `mocom-android-x86_64.apk` |
| iOS 真机 | `mocom-ios-device.ipa` |

> macOS 与 iOS 产物为 ad-hoc 签名（未公证 / 未使用开发者证书），首次打开需在系统设置中允许。Android release APK 未配置签名时使用 debug keystore 签名，仅用于测试分发。

## 目录

```
app/
├── main.go                  # 入口，注册服务与窗口
├── backend/core/            # 传输层（串口 / TCP / UDP / WebSocket）、文件与剪贴板
├── frontend/                # Vue 3 + Vite 界面，bindings/ 由 wails3 生成（已入库，可离线构建）
├── build/                   # 各平台打包配置、图标、Info.plist、Android Gradle 工程
├── Taskfile.yml             # wails3 task 定义
└── @build                   # 多平台打包脚本
```

不带参数直接执行 `wails3 build` / `wails3 package` 也可以，但产物在 `bin/` 下且文件名不同；发布统一使用 `./@build`。
