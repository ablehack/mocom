<script setup>
import { site } from '@/config';
import SectionHeading from './SectionHeading.vue';
import UiIcon from './UiIcon.vue';

const protocols = [
  {
    no: '01',
    name: '串口',
    en: 'Serial',
    icon: 'serial',
    tone: 'blue',
    desc: '原生串口枚举与完整参数配置，面向 MCU、模组与板卡的日常调试。',
    points: ['波特率 / 数据位 / 停止位 / 校验位 / 流控', '网页端基于 Web Serial API，客户端为原生串口', '端口自动枚举，设备拔出后仍保留已选配置'],
    web: true,
  },
  {
    no: '02',
    name: 'TCP',
    en: 'TCP Socket',
    icon: 'tcp',
    tone: 'amber',
    desc: '既能主动连接设备，也能在本机监听端口，等待设备或客户端连入。',
    points: ['客户端 / 服务端两种模式', '服务端可接受多个客户端，发送时广播给全部连接', '监听地址留空，即监听所有网卡'],
    web: false,
  },
  {
    no: '03',
    name: 'UDP',
    en: 'UDP Socket',
    icon: 'udp',
    tone: 'violet',
    desc: '面向广播发现、组播数据流与无连接设备的轻量调试。',
    points: ['单播 / 广播 / 组播三种模式', '可绑定固定本地端口，0 表示由系统自动分配', '接收任意源地址与端口返回的回复报文'],
    web: false,
  },
  {
    no: '04',
    name: 'WebSocket',
    en: 'WebSocket',
    icon: 'globe',
    tone: 'green',
    desc: '调试实时推送、云端指令与本地 WS 服务，网页端与客户端都能胜任。',
    points: ['支持 ws:// 与 wss://', '自动解析协议、地址与端口', '记住已连接的地址，再次打开时自动重连'],
    web: true,
  },
];
</script>

<template>
  <section id="protocols" class="section protocols">
    <div class="container">
      <SectionHeading
        v-reveal
        index="01"
        kicker="Connections"
        title="四种协议，同一套收发逻辑"
        sub="无论是板卡上的串口，还是网络里的 Socket，在 mocom 里都是左侧列表中的一个连接：独立配置、独立收发、独立统计。"
      />

      <div class="protocol-grid">
        <article
          v-for="(item, index) in protocols"
          :key="item.name"
          v-reveal="index * 80"
          class="proto-card"
          :class="`tone-${item.tone}`"
        >
          <div class="proto-top">
            <span class="proto-icon"><UiIcon :name="item.icon" :size="24" /></span>
            <span class="proto-no mono">{{ item.no }}</span>
          </div>

          <div class="proto-title">
            <h3>{{ item.name }}</h3>
            <span class="proto-en mono">{{ item.en }}</span>
          </div>
          <p class="proto-desc">{{ item.desc }}</p>

          <ul class="proto-points">
            <li v-for="point in item.points" :key="point">
              <span class="point-dot" aria-hidden="true"></span>
              <span>{{ point }}</span>
            </li>
          </ul>

          <div class="proto-foot">
            <div class="avail" :class="{ 'is-off': !item.web }">
              <span class="avail-mark">
                <UiIcon :name="item.web ? 'check' : 'minus'" :size="12" :stroke-width="2.4" />
              </span>
              <span class="avail-label">网页端</span>
              <span class="avail-val">{{ item.web ? '可用' : '不支持' }}</span>
            </div>
            <div class="avail">
              <span class="avail-mark">
                <UiIcon name="check" :size="12" :stroke-width="2.4" />
              </span>
              <span class="avail-label">客户端</span>
              <span class="avail-val">可用</span>
            </div>
          </div>
        </article>
      </div>

      <div v-reveal class="web-callout">
        <div class="callout-main">
          <span class="callout-icon"><UiIcon name="lock" :size="19" /></span>
          <strong class="callout-title">网页端的串口依赖 Web Serial API</strong>
          <span class="callout-desc">请使用 Chrome 89+、Edge 89+ 或 Opera 75+，并在 HTTPS 或 localhost 安全上下文中访问；WebSocket 在所有现代浏览器中均可使用。</span>
        </div>
        <a class="btn btn-secondary btn-sm callout-btn" :href="site.webAppUrl" target="_blank" rel="noopener">
          在线体验
          <UiIcon name="arrow-up-right" :size="15" />
        </a>
      </div>
    </div>
  </section>
</template>

<style scoped>
.protocols {
  background: linear-gradient(180deg, var(--bg) 0%, var(--bg-soft) 12%, var(--bg-soft) 88%, var(--bg) 100%);
  border-top: 1px solid rgba(148, 163, 184, 0.06);
}

.protocol-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 18px;
}

.proto-card {
  position: relative;
  display: flex;
  flex-direction: column;
  padding: 26px 24px 22px;
  border-radius: 22px;
  border: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(15, 26, 47, 0.88) 0%, rgba(9, 16, 30, 0.9) 100%);
  overflow: hidden;
  transition:
    transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1),
    border-color 0.35s ease,
    box-shadow 0.35s ease;
}

.proto-card::before {
  content: '';
  position: absolute;
  inset: 0 0 auto 0;
  height: 2px;
  background: linear-gradient(90deg, transparent 4%, var(--tone) 50%, transparent 96%);
  opacity: 0.65;
}

.proto-card::after {
  content: '';
  position: absolute;
  top: -90px;
  right: -80px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--tone-soft), transparent);
  opacity: 0.85;
  pointer-events: none;
  transition: opacity 0.35s ease;
}

.proto-card:hover {
  transform: translateY(-5px);
  border-color: var(--tone-line);
  box-shadow:
    0 28px 54px -30px rgba(0, 0, 0, 0.85),
    0 0 0 1px var(--tone-soft);
}

.proto-card:hover::after {
  opacity: 1.6;
}

.proto-card > * {
  position: relative;
  z-index: 1;
}

.proto-top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  margin-bottom: 22px;
}

.proto-icon {
  display: grid;
  place-items: center;
  width: 50px;
  height: 50px;
  border-radius: 14px;
  background: var(--tone-soft);
  border: 1px solid var(--tone-line);
  color: var(--tone);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.07);
}

.proto-no {
  font-size: 12px;
  letter-spacing: 0.08em;
  color: var(--text-3);
}

.proto-title {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 4px 10px;
  margin-bottom: 10px;
}

.proto-title h3 {
  font-size: 22px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1.3;
}

.proto-en {
  font-size: 11px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--tone);
}

.proto-desc {
  min-height: 4.9em;
  font-size: 14px;
  line-height: 1.72;
  color: var(--text-2);
  text-wrap: pretty;
}

.proto-points {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px dashed rgba(148, 163, 184, 0.18);
}

.proto-points li {
  display: flex;
  align-items: flex-start;
  gap: 9px;
  font-size: 13px;
  line-height: 1.65;
  color: var(--text-2);
  text-wrap: pretty;
}

.point-dot {
  flex: none;
  width: 5px;
  height: 5px;
  margin-top: 8px;
  border-radius: 50%;
  background: var(--tone);
  box-shadow: 0 0 0 3px var(--tone-soft);
}

.proto-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: auto;
  padding-top: 24px;
}

.avail {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 28px;
  padding: 0 9px 0 5px;
  border-radius: 999px;
  border: 1px solid rgba(61, 220, 151, 0.22);
  background: rgba(61, 220, 151, 0.07);
  font-size: 11.5px;
  line-height: 1;
  white-space: nowrap;
}

.avail-mark {
  display: grid;
  place-items: center;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: rgba(61, 220, 151, 0.16);
  color: var(--green);
}

.avail-label {
  color: var(--text-2);
}

.avail-val {
  font-weight: 600;
  color: var(--green);
}

.avail.is-off {
  border-color: var(--line);
  background: rgba(148, 163, 184, 0.05);
}

.avail.is-off .avail-mark {
  background: rgba(148, 163, 184, 0.14);
  color: var(--text-3);
}

.avail.is-off .avail-label,
.avail.is-off .avail-val {
  color: var(--text-3);
  font-weight: 500;
}

/* ---------- Web Serial 提示条 ---------- */

.web-callout {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-top: 22px;
  padding: 18px 22px;
  border-radius: 18px;
  border: 1px solid var(--line);
  background: rgba(11, 20, 37, 0.72);
}

.callout-main {
  display: grid;
  grid-template-columns: 42px minmax(0, 1fr);
  column-gap: 16px;
  align-items: center;
  flex: 1;
  min-width: 0;
}

.callout-icon {
  grid-row: 1 / span 2;
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 12px;
  background: rgba(91, 149, 255, 0.12);
  border: 1px solid rgba(91, 149, 255, 0.26);
  color: var(--blue);
}

.callout-title {
  font-size: 14px;
  font-weight: 600;
  color: var(--text);
  line-height: 1.5;
}

.callout-desc {
  font-size: 13px;
  line-height: 1.7;
  color: var(--text-2);
  text-wrap: pretty;
}

.callout-btn {
  flex: none;
}

/* ---------- 响应式 ---------- */

@media (max-width: 1080px) {
  .protocol-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .proto-desc {
    min-height: 0;
  }
}

@media (max-width: 760px) {
  .web-callout {
    flex-wrap: wrap;
    padding: 18px;
  }
  .callout-main {
    flex: 1 1 100%;
    align-items: center;
    row-gap: 8px;
  }
  .callout-icon {
    grid-row: 1;
  }
  .callout-desc {
    grid-column: 1 / -1;
  }
  .callout-btn {
    width: 100%;
  }
}

@media (max-width: 600px) {
  .protocol-grid {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
  .proto-card {
    padding: 22px 20px 18px;
    border-radius: 18px;
  }
  .proto-top {
    margin-bottom: 16px;
  }
}
</style>
