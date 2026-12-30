/**
 * 宣传页统一配置：链接、版本与客户端安装包清单。
 * 部署到 GitHub Pages 后，以下默认值即指向 GitHub 上的实际地址：
 *   落地页   https://ablehack.github.io/mocom/
 *   网页版   https://ablehack.github.io/mocom/web/
 *   安装包   https://github.com/ablehack/mocom/releases/latest/download/<file>
 *
 * 也可以用 Vite 环境变量覆盖（写入 .env.local 或 CI 环境变量）：
 *   VITE_WEB_APP_URL=https://example.com/mocom/web/
 *   VITE_DOWNLOAD_BASE=https://cdn.example.com/mocom/downloads/
 */
const env = import.meta.env || {};

const OWNER = 'ablehack';
const REPO = 'mocom';
const PAGES_URL = `https://${OWNER}.github.io/${REPO}/`;
const REPO_URL = `https://github.com/${OWNER}/${REPO}`;
// Release 资产的固定下载前缀：每次发布新 tag，同一文件名都指向最新版本
const LATEST_DOWNLOAD = `${REPO_URL}/releases/latest/download`;

export const site = {
  name: 'mocom',
  version: 'v0.1.0',
  webVersion: 'v0.0.6',
  description: '串口 / TCP / UDP / WebSocket 调试工具',
  repoUrl: REPO_URL,
  releasesUrl: `${REPO_URL}/releases`,
  webAppUrl: env.VITE_WEB_APP_URL || `${PAGES_URL}web/`,
  webAppDisplay: 'ablehack.github.io/mocom/web',
  downloadBase: env.VITE_DOWNLOAD_BASE || LATEST_DOWNLOAD,
  icp: '粤ICP备2026169296号-1',
  police: '粤公网安备 44030602005527号',
  year: 2026,
};

export function downloadUrl(file) {
  const base = site.downloadBase.endsWith('/') ? site.downloadBase : `${site.downloadBase}/`;
  return `${base}${file}`;
}

/** 客户端安装包（由 GitHub Release 的资产提供） */
export const clientDownloads = [
  {
    id: 'macos-arm64',
    platform: 'macOS',
    detail: 'Apple Silicon',
    meta: 'arm64 · .zip',
    file: 'mocom-darwin-arm64.zip',
    hint: '解压后打开 mocom.app',
    icon: 'laptop',
    tone: 'blue',
  },
  {
    id: 'windows-x64',
    platform: 'Windows',
    detail: 'x64',
    meta: '.exe 安装包',
    file: 'mocom-windows-amd64.exe',
    hint: '适用于 Intel / AMD 设备',
    icon: 'windows',
    tone: 'amber',
  },
  {
    id: 'windows-arm64',
    platform: 'Windows',
    detail: 'ARM64',
    meta: '.exe 安装包',
    file: 'mocom-windows-arm64.exe',
    hint: '适用于 Windows on ARM',
    icon: 'windows',
    tone: 'amber',
  },
  {
    id: 'android-arm64',
    platform: 'Android',
    detail: 'arm64-v8a',
    meta: '.apk 安装包',
    file: 'mocom-android-arm64-v8a.apk',
    hint: '适用于绝大多数安卓设备',
    icon: 'smartphone',
    tone: 'green',
  },
  {
    id: 'android-x86_64',
    platform: 'Android',
    detail: 'x86_64',
    meta: '.apk 安装包',
    file: 'mocom-android-x86_64.apk',
    hint: '适用于模拟器与 x86 设备',
    icon: 'smartphone',
    tone: 'green',
  },
  {
    id: 'ios-device',
    platform: 'iOS',
    detail: '真机',
    meta: '.ipa 安装包',
    file: 'mocom-ios-device.ipa',
    hint: '面向 iPhone / iPad 真机',
    icon: 'tablet',
    tone: 'violet',
  },
];

export const navLinks = [
  { href: '#protocols', label: '连接方式' },
  { href: '#features', label: '功能特性' },
  { href: '#editions', label: '网页端 / 客户端' },
  { href: '#download', label: '下载' },
];
