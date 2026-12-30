<script setup>
import appicon from '@/assets/appicon.png';
import { clientDownloads, downloadUrl, site } from '@/config';
import SectionHeading from './SectionHeading.vue';
import UiIcon from './UiIcon.vue';
</script>

<template>
  <section id="download" class="section download">
    <div class="download-bg" aria-hidden="true"></div>
    <div class="container">
      <SectionHeading
        v-reveal
        center
        index="04"
        kicker="Download"
        title="开始你的下一次调试"
        sub="网页端即刻使用，客户端按平台下载。需要 TCP / UDP？直接选客户端。"
      />

      <div class="download-layout">
        <!-- 网页端入口 -->
        <div v-reveal class="web-card">
          <div class="web-top">
            <span class="web-mark"><img :src="appicon" alt="mocom" width="50" height="50" /></span>
            <span class="web-badge">WEB 版 · 免安装</span>
          </div>
          <h3>在线使用网页版</h3>
          <p class="web-desc">收藏网址，随时打开。支持串口与 WebSocket，配置和日志留在本机浏览器，不经过云端。</p>

          <div class="web-url">
            <span class="mono">{{ site.webAppDisplay }}</span>
            <span class="web-tags"><span>串口</span><span>WebSocket</span></span>
          </div>

          <a class="btn btn-light btn-block" :href="site.webAppUrl" target="_blank" rel="noopener">
            立即打开
            <UiIcon name="arrow-up-right" :size="17" />
          </a>
          <p class="web-note">
            <UiIcon name="info" :size="13" />
            推荐使用 Chrome / Edge / Opera 浏览器
          </p>
        </div>

        <!-- 客户端安装包 -->
        <div v-reveal="100" class="client-card">
          <div class="client-head">
            <div class="client-heading">
              <h3>客户端安装包</h3>
              <p>原生串口 + TCP / UDP / WebSocket，覆盖桌面与移动端</p>
            </div>
            <span class="client-ver mono">CLIENT {{ site.version }}</span>
          </div>

          <ul class="dl-grid">
            <li v-for="item in clientDownloads" :key="item.id">
              <a
                class="dl-item"
                :href="downloadUrl(item.file)"
                target="_blank"
                rel="noopener"
                :aria-label="`下载 ${item.platform} ${item.detail} 安装包`"
              >
                <span class="dl-icon" :class="`tone-${item.tone}`">
                  <UiIcon :name="item.icon" :size="21" />
                </span>
                <span class="dl-info">
                  <span class="dl-title">
                    <b>{{ item.platform }}</b>
                    <i>{{ item.detail }}</i>
                  </span>
                  <span class="dl-file mono">{{ item.file }}</span>
                  <span class="dl-hint">{{ item.hint }}</span>
                </span>
                <span class="dl-btn" aria-hidden="true"><UiIcon name="download" :size="16" /></span>
              </a>
            </li>
          </ul>

          <p class="client-note">
            <UiIcon name="info" :size="13" />
            <span>macOS 安装包适用于 Apple Silicon（arm64），解压后打开 mocom.app 即可；Android x86_64 版本面向模拟器与 x86 设备。</span>
          </p>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.download {
  position: relative;
  overflow: hidden;
}

.download-bg {
  position: absolute;
  top: -60px;
  left: 50%;
  width: 900px;
  height: 520px;
  transform: translateX(-50%);
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(59, 130, 246, 0.18), transparent);
  pointer-events: none;
}

.download .container {
  position: relative;
}

.download-layout {
  display: grid;
  grid-template-columns: minmax(0, 0.82fr) minmax(0, 1.45fr);
  gap: 20px;
  align-items: stretch;
}

/* ---------- 网页端卡片 ---------- */

.web-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 30px 28px 26px;
  border-radius: 26px;
  border: 1px solid rgba(147, 197, 253, 0.36);
  background: linear-gradient(155deg, #3b82f6 0%, #1d4ed8 48%, #16328f 100%);
  box-shadow: 0 32px 64px -32px rgba(37, 99, 235, 0.7);
  color: #ffffff;
  overflow: hidden;
  isolation: isolate;
}

.web-card::before {
  content: '';
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255, 255, 255, 0.08) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255, 255, 255, 0.08) 1px, transparent 1px);
  background-size: 32px 32px;
  mask-image: radial-gradient(ellipse 95% 75% at 85% 8%, #000 10%, transparent 78%);
  -webkit-mask-image: radial-gradient(ellipse 95% 75% at 85% 8%, #000 10%, transparent 78%);
  pointer-events: none;
  z-index: -1;
}

.web-card::after {
  content: '';
  position: absolute;
  top: -120px;
  right: -110px;
  width: 300px;
  height: 300px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(76, 216, 245, 0.55), transparent);
  filter: blur(10px);
  pointer-events: none;
  z-index: -1;
}

.web-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 24px;
}

.web-mark {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  flex: none;
  border-radius: 17px;
  background: linear-gradient(160deg, #ffffff 0%, #e3edff 100%);
  box-shadow: 0 14px 28px -12px rgba(2, 6, 23, 0.55);
  overflow: hidden;
}

.web-mark img {
  width: 52px;
  height: 52px;
}

.web-badge {
  display: inline-flex;
  align-items: center;
  height: 28px;
  padding: 0 11px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.26);
  background: rgba(255, 255, 255, 0.14);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
  font-size: 11.5px;
  font-weight: 600;
  letter-spacing: 0.03em;
  white-space: nowrap;
}

.web-card h3 {
  margin-bottom: 10px;
  font-size: clamp(24px, 2.5vw, 30px);
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: -0.02em;
}

.web-desc {
  font-size: 14px;
  line-height: 1.82;
  color: rgba(235, 244, 255, 0.88);
  text-wrap: pretty;
}

.web-url {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  margin-top: auto;
  margin-bottom: 12px;
  padding: 12px 14px;
  border-radius: 14px;
  border: 1px solid rgba(255, 255, 255, 0.18);
  background: rgba(5, 14, 40, 0.34);
}

.web-url .mono {
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 0.01em;
  overflow-wrap: anywhere;
}

.web-tags {
  display: inline-flex;
  gap: 6px;
}

.web-tags span {
  padding: 2px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.16);
  font-size: 11px;
  white-space: nowrap;
}

.web-card .btn-light {
  height: 50px;
  margin-top: 0;
  background: #ffffff;
  color: #1d4ed8;
  font-size: 15.5px;
  box-shadow: 0 14px 28px -14px rgba(2, 6, 23, 0.6);
}

.web-card .btn-light:hover {
  transform: translateY(-2px);
  background: #f2f7ff;
}

.web-note {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
  font-size: 11.5px;
  color: rgba(219, 234, 254, 0.8);
  text-align: center;
}

/* ---------- 客户端卡片 ---------- */

.client-card {
  display: flex;
  flex-direction: column;
  padding: 28px;
  border-radius: 26px;
  border: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(15, 26, 47, 0.88) 0%, rgba(8, 14, 27, 0.92) 100%);
}

.client-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 14px;
}

.client-heading h3 {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.015em;
  line-height: 1.35;
  color: var(--text);
}

.client-heading p {
  margin-top: 4px;
  font-size: 13.5px;
  line-height: 1.7;
  color: var(--text-2);
}

.client-ver {
  flex: none;
  padding: 4px 9px;
  border-radius: 7px;
  border: 1px solid var(--line);
  background: rgba(148, 163, 184, 0.06);
  font-size: 10.5px;
  letter-spacing: 0.04em;
  color: var(--text-3);
  white-space: nowrap;
}

.dl-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
  margin-top: 22px;
}

.dl-grid li {
  display: flex;
  min-width: 0;
}

.dl-item {
  display: flex;
  align-items: center;
  gap: 12px;
  width: 100%;
  padding: 13px 12px 13px 13px;
  border-radius: 15px;
  border: 1px solid var(--line);
  background: rgba(148, 163, 184, 0.035);
  transition:
    border-color 0.25s ease,
    background-color 0.25s ease,
    transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1),
    box-shadow 0.25s ease;
}

.dl-item:hover {
  transform: translateY(-2px);
  border-color: var(--line-blue);
  background: rgba(91, 149, 255, 0.06);
  box-shadow: 0 16px 32px -22px rgba(59, 130, 246, 0.8);
}

.dl-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  flex: none;
  border-radius: 13px;
  border: 1px solid var(--tone-line);
  background: var(--tone-soft);
  color: var(--tone);
}

.dl-info {
  display: flex;
  flex-direction: column;
  gap: 2px;
  flex: 1;
  min-width: 0;
}

.dl-title {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
}

.dl-title b {
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
  line-height: 1.4;
  white-space: nowrap;
}

.dl-title i {
  font-family: var(--font-mono);
  font-size: 11px;
  font-style: normal;
  color: var(--text-2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dl-file {
  font-size: 10.5px;
  color: var(--text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dl-hint {
  font-size: 11.5px;
  color: var(--text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.dl-btn {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: rgba(148, 163, 184, 0.06);
  color: var(--text-2);
  transition:
    background-color 0.25s ease,
    border-color 0.25s ease,
    color 0.25s ease;
}

.dl-item:hover .dl-btn {
  border-color: transparent;
  background: var(--blue-deep);
  color: #ffffff;
}

.client-note {
  display: flex;
  align-items: flex-start;
  gap: 7px;
  margin-top: 18px;
  padding-top: 16px;
  border-top: 1px dashed rgba(148, 163, 184, 0.18);
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--text-3);
}

.client-note .ui-icon {
  flex: none;
  margin-top: 3px;
  color: var(--blue);
}

/* ---------- 响应式 ---------- */

@media (max-width: 1020px) {
  .download-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .web-url {
    margin-top: 22px;
  }
}

@media (max-width: 680px) {
  .dl-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .client-card {
    padding: 22px 20px 20px;
    border-radius: 22px;
  }
  .client-head {
    flex-direction: column;
    gap: 10px;
  }
  .web-card {
    padding: 24px 20px 22px;
    border-radius: 22px;
  }
}

@media (max-width: 560px) {
  .web-card .btn-light {
    margin-top: 4px;
  }
}

@media (max-width: 380px) {
  .dl-btn {
    width: 32px;
    height: 32px;
  }
  .dl-item {
    gap: 10px;
    padding: 12px 10px;
  }
  .dl-icon {
    width: 40px;
    height: 40px;
  }
}
</style>
