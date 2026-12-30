<script setup>
import { site } from '@/config';
import AppMock from './AppMock.vue';
import UiIcon from './UiIcon.vue';

const stats = [
  { value: '4', unit: '种', label: '连接协议', sub: 'Serial · TCP · UDP · WS' },
  { value: '4', unit: '大', label: '客户端平台', sub: 'macOS · Windows · Android · iOS' },
  { value: '0', unit: '', label: '云端上传', sub: '配置与日志只留在本机' },
];
</script>

<template>
  <section id="top" class="hero">
    <div class="hero-bg" aria-hidden="true">
      <div class="hero-grid"></div>
      <div class="hero-glow glow-a"></div>
      <div class="hero-glow glow-b"></div>
      <div class="hero-glow glow-c"></div>
    </div>

    <div class="container hero-inner">
      <div class="hero-copy">
        <p class="eyebrow">
          <span class="eyebrow-dot" aria-hidden="true"></span>
          <span>串口 / TCP / UDP / WebSocket 调试工具</span>
          <span class="eyebrow-sep" aria-hidden="true">/</span>
          <span class="eyebrow-ver mono">{{ site.version }}</span>
        </p>

        <h1 class="hero-title">
          <span class="title-line">把调试接口，</span>
          <span class="title-line">收进<em class="grad">一个窗口</em>。</span>
        </h1>

        <p class="hero-lead">
          mocom 把<strong>串口、TCP、UDP 与 WebSocket</strong> 收进同一套清爽的工作台。网页端打开即用，客户端解锁原生 Socket，覆盖桌面与移动端。
        </p>

        <div class="hero-cta">
          <a class="btn btn-primary btn-lg" :href="site.webAppUrl" target="_blank" rel="noopener">
            在线使用 Web 版
            <UiIcon name="arrow-up-right" :size="18" />
          </a>
          <a class="btn btn-secondary btn-lg" href="#download">
            <UiIcon name="download" :size="18" />
            下载客户端
          </a>
        </div>

        <p class="hero-note">
          <UiIcon name="info" :size="14" />
          <span>网页端支持串口 + WebSocket；需要 TCP / UDP 请使用客户端</span>
        </p>
      </div>

      <div class="hero-stage">
        <div class="stage-glow" aria-hidden="true"></div>
        <AppMock />
        <p class="stage-caption">
          <span class="caption-dot" aria-hidden="true"></span>
          界面交互演示 · 数据为本地模拟，点击连接、发送或预设卡片试试
        </p>
      </div>

      <dl class="hero-stats">
        <div v-for="item in stats" :key="item.label" class="stat">
          <dt>
            <span class="stat-value">{{ item.value }}</span>
            <span v-if="item.unit" class="stat-unit">{{ item.unit }}</span>
          </dt>
          <dd>
            <span class="stat-label">{{ item.label }}</span>
            <span class="stat-sub mono">{{ item.sub }}</span>
          </dd>
        </div>
      </dl>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  padding: calc(var(--header-h) + 76px) 0 104px;
  overflow: hidden;
}

/* ---------- 背景 ---------- */

.hero-bg {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.hero-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(148, 163, 184, 0.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148, 163, 184, 0.07) 1px, transparent 1px);
  background-size: 56px 56px;
  background-position: center top;
  mask-image: radial-gradient(ellipse 78% 58% at 50% 22%, #000 20%, transparent 76%);
  -webkit-mask-image: radial-gradient(ellipse 78% 58% at 50% 22%, #000 20%, transparent 76%);
}

.hero-glow {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.7;
}

.glow-a {
  top: -220px;
  left: 50%;
  width: 760px;
  height: 520px;
  transform: translateX(-50%);
  background: radial-gradient(closest-side, rgba(59, 130, 246, 0.5), transparent);
}

.glow-b {
  top: 180px;
  left: -180px;
  width: 520px;
  height: 520px;
  background: radial-gradient(closest-side, rgba(34, 211, 238, 0.2), transparent);
  opacity: 0.55;
}

.glow-c {
  top: 420px;
  right: -200px;
  width: 620px;
  height: 620px;
  background: radial-gradient(closest-side, rgba(124, 58, 237, 0.28), transparent);
  opacity: 0.55;
}

.hero-inner {
  position: relative;
}

/* ---------- 文案 ---------- */

.hero-copy {
  max-width: 920px;
  margin-inline: auto;
  text-align: center;
}

.eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 9px;
  height: 36px;
  padding: 0 16px;
  margin-bottom: 28px;
  border-radius: var(--radius-pill);
  border: 1px solid rgba(148, 163, 184, 0.2);
  background: rgba(11, 20, 37, 0.66);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  font-size: 13px;
  font-weight: 500;
  color: var(--text-2);
  animation: hero-rise 0.8s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.eyebrow-dot {
  position: relative;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 0 4px rgba(61, 220, 151, 0.14);
}

.eyebrow-dot::after {
  content: '';
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 1px solid rgba(61, 220, 151, 0.5);
  animation: ping 2.2s cubic-bezier(0, 0, 0.2, 1) infinite;
}

.eyebrow-sep {
  color: var(--text-3);
}

.eyebrow-ver {
  color: #9ec2ff;
  font-size: 12px;
  letter-spacing: 0.02em;
}

.hero-title {
  font-size: clamp(38px, 6.3vw, 74px);
  font-weight: 700;
  line-height: 1.13;
  letter-spacing: -0.035em;
  text-wrap: balance;
  animation: hero-rise 0.85s 0.06s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.title-line {
  display: block;
}

.hero-title em {
  font-style: normal;
  position: relative;
  padding-right: 0.04em;
}

.hero-lead {
  max-width: 660px;
  margin: 26px auto 0;
  font-size: clamp(15.5px, 1.55vw, 18px);
  line-height: 1.9;
  color: var(--text-2);
  text-wrap: pretty;
  animation: hero-rise 0.85s 0.14s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.hero-lead strong {
  color: var(--text);
  font-weight: 600;
}

.hero-cta {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 14px;
  margin-top: 36px;
  animation: hero-rise 0.85s 0.22s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.hero-note {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  margin-top: 20px;
  font-size: 13px;
  color: var(--text-3);
  animation: hero-rise 0.85s 0.28s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.hero-note .ui-icon {
  color: var(--blue);
  flex: none;
}

/* ---------- 演示窗口 ---------- */

.hero-stage {
  position: relative;
  max-width: 1128px;
  margin: 64px auto 0;
  animation: hero-rise 1s 0.32s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

.stage-glow {
  position: absolute;
  inset: 8% 6% -4%;
  border-radius: 40px;
  background: linear-gradient(110deg, rgba(59, 130, 246, 0.55), rgba(34, 211, 238, 0.32) 50%, rgba(124, 58, 237, 0.45));
  filter: blur(64px);
  opacity: 0.5;
  pointer-events: none;
  z-index: -1;
}

.stage-caption {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  margin-top: 22px;
  font-size: 12.5px;
  color: var(--text-3);
  text-align: center;
}

.caption-dot {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--blue);
  flex: none;
}

/* ---------- 数据 ---------- */

.hero-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  max-width: 980px;
  margin: 58px auto 0;
  padding: 30px 0 0;
  border-top: 1px solid var(--line);
}

.stat {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 18px;
  padding: 0 24px;
}

.stat + .stat {
  border-left: 1px solid var(--line);
}

.stat dt {
  display: flex;
  align-items: baseline;
  gap: 2px;
  flex: none;
}

.stat-value {
  font-family: var(--font-mono);
  font-size: clamp(34px, 3.6vw, 44px);
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.04em;
  background: linear-gradient(180deg, #ffffff 20%, #8eb9ff 100%);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.stat-unit {
  font-size: 14px;
  color: var(--text-3);
}

.stat dd {
  display: flex;
  flex-direction: column;
  gap: 3px;
  text-align: left;
}

.stat-label {
  font-size: 14.5px;
  font-weight: 600;
  color: var(--text);
  line-height: 1.4;
}

.stat-sub {
  font-size: 10.5px;
  letter-spacing: 0.02em;
  color: var(--text-3);
  white-space: nowrap;
}

/* ---------- 动画 ---------- */

@keyframes hero-rise {
  from {
    opacity: 0;
    transform: translateY(22px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

@keyframes ping {
  0% {
    transform: scale(0.7);
    opacity: 0.9;
  }
  80%,
  100% {
    transform: scale(2.4);
    opacity: 0;
  }
}

/* ---------- 响应式 ---------- */

@media (max-width: 900px) {
  .hero {
    padding: calc(var(--header-h) + 52px) 0 84px;
  }
  .hero-stage {
    margin-top: 48px;
  }
  .hero-stats {
    margin-top: 46px;
    padding-top: 26px;
  }
  .stat {
    flex-direction: column;
    gap: 6px;
    padding: 0 12px;
    text-align: center;
  }
  .stat dd {
    align-items: center;
    text-align: center;
  }
  .stat-sub {
    display: none;
  }
}

@media (max-width: 560px) {
  .hero {
    padding: calc(var(--header-h) + 36px) 0 68px;
  }
  .eyebrow {
    height: auto;
    min-height: 34px;
    padding: 7px 13px;
    margin-bottom: 22px;
    font-size: 12px;
    flex-wrap: wrap;
    justify-content: center;
    gap: 6px;
  }
  .hero-title {
    font-size: clamp(34px, 10vw, 46px);
    letter-spacing: -0.03em;
  }
  .hero-lead {
    margin-top: 20px;
    font-size: 15px;
    line-height: 1.85;
  }
  .hero-cta {
    flex-direction: column;
    align-items: stretch;
    margin-top: 28px;
    gap: 12px;
  }
  .hero-note {
    margin-top: 16px;
    font-size: 12px;
    align-items: flex-start;
    text-align: left;
    max-width: 300px;
  }
  .hero-note .ui-icon {
    margin-top: 3px;
  }
  .hero-stage {
    margin-top: 36px;
  }
  .stage-caption {
    margin-top: 16px;
    font-size: 11.5px;
  }
  .hero-stats {
    margin-top: 36px;
    padding-top: 22px;
  }
  .stat-value {
    font-size: 32px;
  }
  .stat-label {
    font-size: 13px;
  }
}
</style>
