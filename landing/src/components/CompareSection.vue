<script setup>
import { site } from '@/config';
import SectionHeading from './SectionHeading.vue';
import UiIcon from './UiIcon.vue';

const webCaps = [
  { name: '串口', icon: 'serial', on: true },
  { name: 'WebSocket', icon: 'globe', on: true },
  { name: 'TCP', icon: 'tcp', on: false },
  { name: 'UDP', icon: 'udp', on: false },
];

const clientCaps = [
  { name: '串口', icon: 'serial', on: true },
  { name: 'WebSocket', icon: 'globe', on: true },
  { name: 'TCP', icon: 'tcp', on: true },
  { name: 'UDP', icon: 'udp', on: true },
];

const webFeatures = [
  '无需安装，浏览器打开即用',
  '基于 Web Serial API 访问串口，端口随选随用',
  'WebSocket 支持 ws:// 与 wss://，再次打开自动重连',
  '多连接、预设指令、定时循环、自动应答全部可用',
  '配置与日志保存在本机浏览器（localStorage + IndexedDB）',
];

const clientFeatures = [
  '原生串口，自动枚举系统串口设备',
  '原生 TCP（客户端 / 服务端）与 UDP（单播 / 广播 / 组播）',
  '原生 WebSocket，与网页端一致的使用体验',
  '多连接、预设指令、定时循环、自动应答同样齐全',
  '覆盖 macOS、Windows、Android 与 iOS',
];
</script>

<template>
  <section id="editions" class="section editions">
    <div class="container">
      <SectionHeading
        v-reveal
        index="03"
        kicker="Editions"
        title="两种形态，按场景选择"
        sub="同一套交互、同一套预设，能力按浏览器与原生环境各取所长。临时看一眼日志用网页端，要调 Socket 就交给客户端。"
      />

      <div class="edition-grid">
        <!-- 网页端 -->
        <article v-reveal class="edition-card edition--web tone-blue">
          <div class="edition-top">
            <span class="edition-label"><UiIcon name="monitor" :size="15" /> WEB 版</span>
            <span class="edition-ver mono">{{ site.webVersion }}</span>
          </div>
          <div class="edition-head">
            <h3>网页端</h3>
            <span class="edition-pill">免安装 · 打开即用</span>
          </div>
          <p class="edition-desc">
            适合快速查看串口日志、调试 WebSocket 服务，或在任意一台电脑上临时开工。不用下载，收藏一个网址就够了。
          </p>

          <div class="caps" aria-label="网页端支持的协议">
            <div v-for="cap in webCaps" :key="cap.name" class="cap" :class="{ 'is-off': !cap.on }">
              <span class="cap-ic"><UiIcon :name="cap.icon" :size="15" /></span>
              <span class="cap-name">{{ cap.name }}</span>
              <span class="cap-state">
                <UiIcon :name="cap.on ? 'check' : 'minus'" :size="13" :stroke-width="2.4" />
                {{ cap.on ? '支持' : '不支持' }}
              </span>
            </div>
          </div>

          <ul class="edition-list">
            <li v-for="item in webFeatures" :key="item">
              <span class="li-check"><UiIcon name="check" :size="12" :stroke-width="2.4" /></span>
              <span>{{ item }}</span>
            </li>
          </ul>

          <div class="edition-foot">
            <a class="btn btn-primary" :href="site.webAppUrl" target="_blank" rel="noopener">
              打开 Web 版
              <UiIcon name="arrow-up-right" :size="17" />
            </a>
            <span class="edition-url mono">{{ site.webAppDisplay }}</span>
          </div>
          <p class="edition-note">
            <UiIcon name="info" :size="14" />
            <span>串口功能需使用 Chrome 89+ / Edge 89+ / Opera 75+，并在 HTTPS 或 localhost 下访问；TCP / UDP 受浏览器限制，网页端暂不支持。</span>
          </p>
        </article>

        <!-- 客户端 -->
        <article v-reveal="100" class="edition-card edition--client tone-cyan">
          <div class="edition-top">
            <span class="edition-label"><UiIcon name="laptop" :size="15" /> CLIENT</span>
            <span class="edition-ver mono">{{ site.version }}</span>
          </div>
          <div class="edition-head">
            <h3>桌面 &amp; 移动客户端</h3>
            <span class="edition-pill">完整能力 · 原生 Socket</span>
          </div>
          <p class="edition-desc">
            基于 Wails 构建的原生应用。需要 TCP / UDP、原生串口，或者想把工具随身带在身上时，选择客户端。
          </p>

          <div class="caps" aria-label="客户端支持的协议">
            <div v-for="cap in clientCaps" :key="cap.name" class="cap">
              <span class="cap-ic"><UiIcon :name="cap.icon" :size="15" /></span>
              <span class="cap-name">{{ cap.name }}</span>
              <span class="cap-state">
                <UiIcon name="check" :size="13" :stroke-width="2.4" />
                支持
              </span>
            </div>
          </div>

          <ul class="edition-list">
            <li v-for="item in clientFeatures" :key="item">
              <span class="li-check"><UiIcon name="check" :size="12" :stroke-width="2.4" /></span>
              <span>{{ item }}</span>
            </li>
          </ul>

          <div class="edition-foot">
            <a class="btn btn-primary" href="#download">
              <UiIcon name="download" :size="17" />
              下载客户端
            </a>
            <span class="edition-url mono">macOS · Windows · Android · iOS</span>
          </div>
          <p class="edition-note">
            <UiIcon name="info" :size="14" />
            <span>客户端与网页端共享一致的界面与操作习惯：连接列表、接收 / 发送区、预设抽屉，上手几乎零成本。</span>
          </p>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.editions {
  background: linear-gradient(180deg, var(--bg) 0%, var(--bg-soft) 14%, var(--bg-soft) 88%, var(--bg) 100%);
  border-top: 1px solid rgba(148, 163, 184, 0.06);
  overflow: hidden;
}

.editions::before {
  content: '';
  position: absolute;
  top: 10%;
  left: -200px;
  width: 560px;
  height: 560px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(59, 130, 246, 0.16), transparent);
  pointer-events: none;
}

.editions::after {
  content: '';
  position: absolute;
  right: -220px;
  bottom: 0;
  width: 620px;
  height: 620px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(61, 220, 151, 0.1), transparent);
  pointer-events: none;
}

.edition-grid {
  position: relative;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 22px;
}

.edition-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 32px 32px 28px;
  border-radius: 26px;
  border: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(16, 28, 51, 0.9) 0%, rgba(8, 14, 27, 0.93) 100%);
  overflow: hidden;
  transition:
    border-color 0.35s ease,
    transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1),
    box-shadow 0.35s ease;
}

.edition-card::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 3px;
  background: linear-gradient(90deg, var(--blue) 0%, var(--cyan) 55%, transparent 100%);
}

.edition--client::before {
  background: linear-gradient(90deg, var(--cyan) 0%, var(--green) 45%, var(--violet) 100%);
}

.edition-card::after {
  content: '';
  position: absolute;
  top: -140px;
  right: -120px;
  width: 340px;
  height: 340px;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--tone-soft), transparent);
  opacity: 0.8;
  pointer-events: none;
}

.edition-card:hover {
  transform: translateY(-4px);
  border-color: var(--tone-line);
  box-shadow: 0 32px 60px -34px rgba(0, 0, 0, 0.85);
}

.edition-card > * {
  position: relative;
  z-index: 1;
}

.edition-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 22px;
}

.edition-label {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  height: 30px;
  padding: 0 12px;
  border-radius: 999px;
  border: 1px solid var(--tone-line);
  background: var(--tone-soft);
  font-family: var(--font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.1em;
  color: var(--tone);
}

.edition-ver {
  font-size: 11.5px;
  color: var(--text-3);
  letter-spacing: 0.03em;
}

.edition-head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 14px;
  margin-bottom: 12px;
}

.edition-head h3 {
  font-size: clamp(26px, 2.8vw, 34px);
  font-weight: 700;
  letter-spacing: -0.025em;
  line-height: 1.25;
  color: var(--text);
}

.edition-pill {
  display: inline-flex;
  align-items: center;
  height: 26px;
  padding: 0 10px;
  border-radius: 999px;
  border: 1px solid var(--line);
  background: rgba(148, 163, 184, 0.07);
  font-size: 12px;
  font-weight: 500;
  color: var(--text-2);
  white-space: nowrap;
}

.edition-desc {
  font-size: 15px;
  line-height: 1.82;
  color: var(--text-2);
  text-wrap: pretty;
}

/* ---------- 协议能力 ---------- */

.caps {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 8px;
  margin-top: 24px;
}

.cap {
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 0;
  padding: 9px 11px 9px 9px;
  border-radius: 12px;
  border: 1px solid rgba(61, 220, 151, 0.24);
  background: rgba(61, 220, 151, 0.06);
}

.cap-ic {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  flex: none;
  border-radius: 9px;
  background: rgba(61, 220, 151, 0.13);
  color: var(--green);
}

.cap-name {
  flex: 1;
  min-width: 0;
  font-size: 13.5px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.cap-state {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex: none;
  font-size: 11.5px;
  font-weight: 500;
  color: var(--green);
  white-space: nowrap;
}

.cap.is-off {
  border-color: var(--line);
  background: rgba(148, 163, 184, 0.035);
}

.cap.is-off .cap-ic {
  background: rgba(148, 163, 184, 0.1);
  color: var(--text-3);
}

.cap.is-off .cap-name {
  color: var(--text-3);
  font-weight: 500;
}

.cap.is-off .cap-state {
  color: var(--text-3);
}

/* ---------- 功能列表 ---------- */

.edition-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px dashed rgba(148, 163, 184, 0.2);
}

.edition-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 14px;
  line-height: 1.7;
  color: var(--text-2);
}

.li-check {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  flex: none;
  margin-top: 2px;
  border-radius: 50%;
  background: rgba(61, 220, 151, 0.13);
  color: var(--green);
}

/* ---------- 底部 ---------- */

.edition-foot {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 16px;
  margin-top: auto;
  padding-top: 28px;
}

.edition-url {
  font-size: 12px;
  color: var(--text-3);
  letter-spacing: 0.01em;
  overflow-wrap: anywhere;
}

.edition-note {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  margin-top: 16px;
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--text-3);
}

.edition-note .ui-icon {
  flex: none;
  margin-top: 3px;
  color: var(--tone);
}

/* ---------- 响应式 ---------- */

@media (max-width: 960px) {
  .edition-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 18px;
  }
}

@media (max-width: 560px) {
  .edition-card {
    padding: 24px 20px 22px;
    border-radius: 20px;
  }
  .edition-top {
    margin-bottom: 16px;
  }
  .edition-desc {
    font-size: 14px;
  }
  .caps {
    margin-top: 20px;
  }
  .edition-list {
    margin-top: 20px;
    padding-top: 20px;
  }
  .edition-foot .btn {
    width: 100%;
  }
}

@media (max-width: 420px) {
  .caps {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
