<script setup>
import SectionHeading from './SectionHeading.vue';
import UiIcon from './UiIcon.vue';

const connRows = [
  { icon: 'serial', tone: 'blue', name: 'STM32 调试口', proto: 'Serial', state: '已连接', kind: 'on', bytes: 'RX 8.6 KB', active: true },
  { icon: 'globe', tone: 'green', name: '设备云端', proto: 'WebSocket', state: '已连接', kind: 'on', bytes: 'RX 2.1 KB' },
  { icon: 'tcp', tone: 'amber', name: '网关服务', proto: 'TCP', state: '监听中', kind: 'wait', bytes: '2 clients' },
  { icon: 'udp', tone: 'violet', name: '局域网广播', proto: 'UDP', state: '就绪', kind: 'idle', bytes: 'TX 42 B' },
];
</script>

<template>
  <section id="features" class="section features">
    <div class="container">
      <SectionHeading
        v-reveal
        index="02"
        kicker="Workbench"
        title="为长时间的调试而设计"
        sub="从第一条日志到最后一次导出，mocom 把高频操作都放在顺手的位置：收发、预设、定时、搜索、主题，一个都不少。"
      />

      <div class="bento">
        <!-- 01 多连接 -->
        <article v-reveal class="bento-card b-wide tone-blue">
          <div class="bento-head">
            <span class="bento-icon"><UiIcon name="layers" :size="21" /></span>
            <h3>多连接，同时在线</h3>
          </div>
          <p class="bento-desc">
            串口、WebSocket、TCP、UDP 连接可以同时建立，各自保存收发记录与 TX / RX 流量统计；点击左侧列表即可切换，互不干扰。
          </p>
          <div class="card-visual" aria-hidden="true">
            <div class="vcn">
              <div v-for="row in connRows" :key="row.name" class="vcn-row" :class="[{ 'is-active': row.active }, `tone-${row.tone}`]">
                <span class="vcn-ic"><UiIcon :name="row.icon" :size="13" /></span>
                <span class="vcn-name">{{ row.name }}</span>
                <span class="vcn-proto">{{ row.proto }}</span>
                <span class="vcn-state" :class="row.kind"><i></i>{{ row.state }}</span>
                <span class="vcn-bytes">{{ row.bytes }}</span>
              </div>
            </div>
          </div>
        </article>

        <!-- 02 预设指令 -->
        <article v-reveal="80" class="bento-card b-wide tone-cyan">
          <div class="bento-head">
            <span class="bento-icon"><UiIcon name="bookmark" :size="20" /></span>
            <h3>预设指令工作台</h3>
          </div>
          <p class="bento-desc">
            把常用指令收进分组，支持拖拽排序与 JSON 导入导出。点击卡片即刻发送，ASCII 与 HEX 预设可以混排。
          </p>
          <div class="card-visual" aria-hidden="true">
            <div class="vpr">
              <div class="vpr-tabs">
                <span class="on">常用</span>
                <span>模组</span>
                <span class="vpr-add">+</span>
              </div>
              <div class="vpr-grid">
                <div class="vpr-card">
                  <div class="vpr-top"><b>查询版本</b><em class="ascii">ASCII</em></div>
                  <code>AT+VER?</code>
                  <span class="vpr-end">\r\n</span>
                </div>
                <div class="vpr-card">
                  <div class="vpr-top"><b>重启模组</b><em class="ascii">ASCII</em></div>
                  <code>AT+RESET</code>
                  <span class="vpr-foot">
                    <span class="vpr-end">\r\n</span>
                    <span class="vpr-timer"><UiIcon name="clock" :size="10" />1s × ∞</span>
                  </span>
                </div>
                <div class="vpr-card">
                  <div class="vpr-top"><b>读寄存器</b><em class="hex">HEX</em></div>
                  <code>AA 55 01 0C</code>
                  <span class="vpr-end">4 bytes</span>
                </div>
              </div>
            </div>
          </div>
        </article>

        <!-- 03 定时循环 & 自动应答 -->
        <article v-reveal class="bento-card b-third tone-amber">
          <div class="bento-head">
            <span class="bento-icon"><UiIcon name="zap" :size="20" /></span>
            <h3>定时循环 &amp; 自动应答</h3>
          </div>
          <p class="bento-desc">
            为预设设置毫秒级间隔与循环次数，0 即无限循环；也能监听接收内容，命中正则规则时自动发送一次。
          </p>
          <div class="card-visual" aria-hidden="true">
            <div class="vtm">
              <div class="vtm-block">
                <div class="vtm-head">
                  <span class="vtm-name"><UiIcon name="clock" :size="12" />定时循环</span>
                  <span class="vtm-chips"><i>1000 ms</i><i>× ∞</i></span>
                </div>
                <div class="vtm-track">
                  <span v-for="n in 7" :key="n" class="vtm-tick" :class="{ on: n === 5 }"></span>
                </div>
              </div>
              <div class="vtm-flow">
                <span class="vtm-node rx">RX <b>READY</b></span>
                <span class="vtm-arrow">
                  <small>正则 ^READY$</small>
                  <UiIcon name="arrow-right" :size="15" />
                </span>
                <span class="vtm-node tx">TX <b>AT+START</b></span>
              </div>
            </div>
          </div>
        </article>

        <!-- 04 ASCII / HEX -->
        <article v-reveal="80" class="bento-card b-third tone-green">
          <div class="bento-head">
            <span class="bento-icon"><UiIcon name="code" :size="20" /></span>
            <h3>ASCII / HEX 双模</h3>
          </div>
          <p class="bento-desc">
            收发两端各自切换文本与十六进制；文本支持转义、换行与 JSON 格式化显示，发送可追加
            <code>\n</code>、<code>\r</code>、<code>\r\n</code>。
          </p>
          <div class="card-visual" aria-hidden="true">
            <div class="vcd">
              <div class="vcd-row">
                <span class="vcd-tag hex">HEX</span>
                <code>48 65 6C 6C 6F 2C 20 6D 6F 63 6F 6D</code>
              </div>
              <div class="vcd-mid"><span></span><i><UiIcon name="code" :size="11" /></i><span></span></div>
              <div class="vcd-row">
                <span class="vcd-tag ascii">ASCII</span>
                <code>Hello, mocom</code>
              </div>
              <div class="vcd-chips">
                <span>转义</span><span>换行</span><span>JSON</span>
                <span class="vcd-end">\n</span><span class="vcd-end">\r\n</span>
              </div>
            </div>
          </div>
        </article>

        <!-- 05 接收区工具 -->
        <article v-reveal="160" class="bento-card b-third tone-blue">
          <div class="bento-head">
            <span class="bento-icon"><UiIcon name="terminal" :size="20" /></span>
            <h3>接收区好帮手</h3>
          </div>
          <p class="bento-desc">
            毫秒级时间戳、关键词搜索与上下跳转、自动换行；需要归档时，一键把当前日志保存为 txt 文件。
          </p>
          <div class="card-visual" aria-hidden="true">
            <div class="vlg">
              <div class="vlg-line">
                <span class="vlg-ts">22:14:08.126</span><span class="vlg-tag rx">RX</span
                ><span class="vlg-text">AT+VER? → <mark>OK</mark> mocom-fw 1.2.3</span>
              </div>
              <div class="vlg-line">
                <span class="vlg-ts">22:14:08.420</span><span class="vlg-tag rx">RX</span
                ><span class="vlg-text">EVT sample=1023 seq=0041</span>
              </div>
              <div class="vlg-line">
                <span class="vlg-ts">22:14:09.015</span><span class="vlg-tag tx">TX</span
                ><span class="vlg-text">AT+STATUS?\r\n</span>
              </div>
              <div class="vlg-bar">
                <span class="vlg-search"><UiIcon name="search" :size="11" />搜索 <b>OK</b></span>
                <span class="vlg-count">1 / 2</span>
                <span class="vlg-save"><UiIcon name="save" :size="11" />导出 .txt</span>
              </div>
            </div>
          </div>
        </article>

        <!-- 06 数据合并 & 自动重连 -->
        <article v-reveal class="bento-card b-third tone-violet">
          <div class="bento-head">
            <span class="bento-icon"><UiIcon name="merge" :size="20" /></span>
            <h3>数据合并 &amp; 自动重连</h3>
          </div>
          <p class="bento-desc">
            150 ms 内同方向连续到达的碎片自动合并成一条消息，不再被刷屏；WebSocket 在下次打开时静默重连。
          </p>
          <div class="card-visual" aria-hidden="true">
            <div class="vmg">
              <div class="vmg-chunks">
                <span>RX · EVT 10</span><span>RX · EVT 21</span><span>RX · EVT 23</span>
              </div>
              <div class="vmg-join"><i></i><small>150 ms 窗口</small><i></i></div>
              <div class="vmg-merged"><span class="vmg-tag">RX</span>EVT 10 · EVT 21 · EVT 23</div>
              <div class="vmg-bottom">
                <UiIcon name="globe" :size="12" />
                <span class="vmg-url">wss://iot.example.com/ws</span>
                <b><i></i>已自动重连</b>
              </div>
            </div>
          </div>
        </article>

        <!-- 07 本地优先 -->
        <article v-reveal="80" class="bento-card b-third tone-green">
          <div class="bento-head">
            <span class="bento-icon"><UiIcon name="shield" :size="20" /></span>
            <h3>本地优先</h3>
          </div>
          <p class="bento-desc">
            配置保存在 localStorage，收发记录写入 IndexedDB，内存中最多保留 5000 条消息——全部留在本机，不经过云端服务器。
          </p>
          <div class="card-visual" aria-hidden="true">
            <div class="vlc">
              <div class="vlc-tile">
                <span class="vlc-k">localStorage</span>
                <b>配置与预设</b>
              </div>
              <div class="vlc-tile">
                <span class="vlc-k">IndexedDB</span>
                <b>历史消息</b>
              </div>
              <div class="vlc-tile is-zero">
                <span class="vlc-k">云端上传</span>
                <b>0</b>
              </div>
            </div>
          </div>
        </article>

        <!-- 08 主题与语言 -->
        <article v-reveal="160" class="bento-card b-third tone-cyan">
          <div class="bento-head">
            <span class="bento-icon"><UiIcon name="palette" :size="20" /></span>
            <h3>暗色模式 &amp; 中英双语</h3>
          </div>
          <p class="bento-desc">
            亮色、暗色或跟随系统，中文 / English 一键切换。调试到深夜，也有一双舒服的眼睛。
          </p>
          <div class="card-visual" aria-hidden="true">
            <div class="vth">
              <div class="vth-swatch is-light">
                <span class="vth-bar"><i></i><i></i><i></i></span>
                <span class="vth-line w70"></span>
                <span class="vth-line w45"></span>
                <span class="vth-orb"><UiIcon name="sun" :size="11" /></span>
              </div>
              <div class="vth-swatch is-dark">
                <span class="vth-bar"><i></i><i></i><i></i></span>
                <span class="vth-line w70"></span>
                <span class="vth-line w45"></span>
                <span class="vth-orb"><UiIcon name="moon" :size="11" /></span>
              </div>
              <div class="vth-lang">
                <span class="on">中文</span>
                <span>English</span>
                <span class="vth-hint">一键切换</span>
              </div>
            </div>
          </div>
        </article>
      </div>
    </div>
  </section>
</template>

<style scoped>
.features {
  overflow: hidden;
}

.features::before {
  content: '';
  position: absolute;
  top: -180px;
  right: -180px;
  width: 640px;
  height: 640px;
  border-radius: 50%;
  background: radial-gradient(closest-side, rgba(59, 130, 246, 0.13), transparent);
  pointer-events: none;
}

.bento {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 18px;
}

.bento-card {
  position: relative;
  display: flex;
  flex-direction: column;
  min-width: 0;
  padding: 26px 26px 24px;
  border-radius: 22px;
  border: 1px solid var(--line);
  background: linear-gradient(180deg, rgba(14, 25, 45, 0.84) 0%, rgba(8, 14, 27, 0.88) 100%);
  overflow: hidden;
  transition:
    transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1),
    border-color 0.35s ease,
    box-shadow 0.35s ease;
}

.bento-card::before {
  content: '';
  position: absolute;
  top: -80px;
  left: -60px;
  width: 220px;
  height: 220px;
  border-radius: 50%;
  background: radial-gradient(closest-side, var(--tone-soft), transparent);
  opacity: 0.75;
  pointer-events: none;
}

.bento-card:hover {
  transform: translateY(-4px);
  border-color: var(--tone-line);
  box-shadow: 0 28px 54px -32px rgba(0, 0, 0, 0.85);
}

.bento-card > * {
  position: relative;
  z-index: 1;
}

.b-wide {
  grid-column: span 3;
}

.b-third {
  grid-column: span 2;
}

.bento-head {
  display: flex;
  align-items: center;
  gap: 12px;
  margin-bottom: 14px;
}

.bento-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex: none;
  border-radius: 12px;
  background: var(--tone-soft);
  border: 1px solid var(--tone-line);
  color: var(--tone);
}

.bento-head h3 {
  font-size: 19px;
  font-weight: 700;
  line-height: 1.35;
  letter-spacing: -0.015em;
  color: var(--text);
  text-wrap: balance;
}

.b-wide .bento-head h3 {
  font-size: 22px;
}

.bento-desc {
  font-size: 14px;
  line-height: 1.8;
  color: var(--text-2);
  text-wrap: pretty;
}

.b-wide .bento-desc {
  max-width: 94%;
  font-size: 14.5px;
}

.bento-desc code {
  padding: 1px 5px;
  border-radius: 5px;
  background: rgba(91, 149, 255, 0.11);
  font-family: var(--font-mono);
  font-size: 0.88em;
  color: #cfe0ff;
  white-space: nowrap;
}

.card-visual {
  margin-top: auto;
  padding-top: 24px;
}

/* ============================================
   视觉 1：多连接列表
   ============================================ */

.vcn {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 10px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: rgba(5, 9, 18, 0.5);
}

.vcn-row {
  display: grid;
  grid-template-columns: 24px minmax(0, 1fr) 68px 64px 70px;
  align-items: center;
  gap: 8px;
  height: 36px;
  padding: 0 10px 0 6px;
  border-radius: 9px;
  border: 1px solid transparent;
  background: rgba(15, 26, 47, 0.72);
}

.vcn-row.is-active {
  border-color: var(--tone-line);
  background: var(--tone-soft);
}

.vcn-ic {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 7px;
  background: var(--tone-soft);
  color: var(--tone);
}

.vcn-name {
  font-size: 12.5px;
  font-weight: 500;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vcn-proto {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-3);
  white-space: nowrap;
}

.vcn-state {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 11px;
  color: var(--text-2);
  white-space: nowrap;
}

.vcn-state i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  flex: none;
}

.vcn-state.on i {
  background: var(--green);
  box-shadow: 0 0 0 3px rgba(61, 220, 151, 0.14);
}

.vcn-state.wait i {
  background: var(--amber);
  box-shadow: 0 0 0 3px rgba(246, 183, 60, 0.14);
}

.vcn-state.idle i {
  background: var(--violet);
  box-shadow: 0 0 0 3px rgba(167, 139, 250, 0.14);
}

.vcn-bytes {
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--text-3);
  text-align: right;
  white-space: nowrap;
}

/* ============================================
   视觉 2：预设指令
   ============================================ */

.vpr {
  padding: 10px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: rgba(5, 9, 18, 0.5);
}

.vpr-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 8px;
}

.vpr-tabs span {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  height: 24px;
  padding: 0 11px;
  border-radius: 7px;
  font-size: 11px;
  color: var(--text-3);
}

.vpr-tabs span.on {
  background: rgba(148, 163, 184, 0.12);
  border: 1px solid var(--line);
  color: var(--text);
  font-weight: 600;
}

.vpr-add {
  width: 24px;
  padding: 0 !important;
  border: 1px dashed var(--line-2) !important;
  color: var(--text-2) !important;
  font-size: 13px !important;
  margin-left: auto;
}

.vpr-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}

.vpr-card {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
  padding: 10px 10px 9px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: rgba(15, 26, 47, 0.8);
  transition: border-color 0.2s ease;
}

.vpr-card:first-child {
  border-color: rgba(76, 216, 245, 0.32);
}

.vpr-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}

.vpr-top b {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vpr-top em {
  flex: none;
  padding: 1px 4px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 8px;
  font-style: normal;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.vpr-top em.ascii {
  color: var(--green);
  background: rgba(61, 220, 151, 0.12);
}

.vpr-top em.hex {
  color: var(--blue);
  background: rgba(91, 149, 255, 0.13);
}

.vpr-card code {
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: #bcd3ff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vpr-end {
  align-self: flex-start;
  padding: 0 4px;
  border-radius: 4px;
  border: 1px solid var(--line);
  background: rgba(5, 9, 18, 0.45);
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--text-3);
  white-space: nowrap;
}

.vpr-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 4px;
}

.vpr-timer {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--cyan);
  white-space: nowrap;
}

/* ============================================
   视觉 3：定时循环 & 自动应答
   ============================================ */

.vtm {
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: rgba(5, 9, 18, 0.5);
}

.vtm-block {
  padding: 10px 12px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: rgba(15, 26, 47, 0.78);
}

.vtm-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-bottom: 12px;
}

.vtm-name {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 12px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}

.vtm-name .ui-icon {
  color: var(--amber);
}

.vtm-chips {
  display: inline-flex;
  gap: 4px;
}

.vtm-chips i {
  padding: 2px 6px;
  border-radius: 5px;
  background: rgba(246, 183, 60, 0.12);
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-style: normal;
  color: #ffd07a;
  white-space: nowrap;
}

.vtm-track {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 18px;
}

.vtm-track::before {
  content: '';
  position: absolute;
  inset: 50% 4px auto 4px;
  height: 1px;
  background: repeating-linear-gradient(90deg, var(--line-2) 0 4px, transparent 4px 8px);
}

.vtm-tick {
  position: relative;
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--panel-3);
  border: 1px solid var(--line-2);
}

.vtm-tick.on {
  background: var(--amber);
  border-color: var(--amber);
  box-shadow: 0 0 0 4px rgba(246, 183, 60, 0.18);
}

.vtm-tick.on::after {
  content: '';
  position: absolute;
  inset: -6px;
  border-radius: 50%;
  border: 1px solid rgba(246, 183, 60, 0.55);
  animation: tick-ping 2s ease-out infinite;
}

.vtm-flow {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  align-items: center;
  gap: 6px;
  padding: 9px 10px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: rgba(15, 26, 47, 0.78);
  font-family: var(--font-mono);
  font-size: 10px;
}

.vtm-node {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 7px;
  border-radius: 6px;
  white-space: nowrap;
  color: var(--text-2);
  font-size: 9px;
  font-weight: 600;
}

.vtm-node b {
  font-weight: 600;
  font-size: 10px;
}

.vtm-node.rx {
  background: rgba(61, 220, 151, 0.11);
  color: var(--green);
}

.vtm-node.tx {
  background: rgba(91, 149, 255, 0.13);
  color: #8ab7ff;
}

.vtm-arrow {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 2px;
  min-width: 0;
  color: var(--amber);
}

.vtm-arrow small {
  font-size: 8.5px;
  color: var(--text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 100%;
}

/* ============================================
   视觉 4：ASCII / HEX
   ============================================ */

.vcd {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: rgba(5, 9, 18, 0.5);
}

.vcd-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 9px;
  border: 1px solid var(--line);
  background: rgba(15, 26, 47, 0.78);
  min-width: 0;
}

.vcd-tag {
  flex: none;
  padding: 2px 5px;
  border-radius: 5px;
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
}

.vcd-tag.hex {
  color: var(--blue);
  background: rgba(91, 149, 255, 0.14);
}

.vcd-tag.ascii {
  color: var(--green);
  background: rgba(61, 220, 151, 0.12);
}

.vcd-row code {
  min-width: 0;
  font-family: var(--font-mono);
  font-size: 10.5px;
  color: #cfe0ff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vcd-mid {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 4px;
}

.vcd-mid span {
  flex: 1;
  height: 1px;
  background: var(--line);
}

.vcd-mid i {
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  border-radius: 50%;
  border: 1px solid rgba(61, 220, 151, 0.3);
  background: rgba(61, 220, 151, 0.1);
  color: var(--green);
}

.vcd-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
  padding-top: 2px;
}

.vcd-chips span {
  padding: 2px 7px;
  border-radius: 5px;
  border: 1px solid var(--line);
  background: rgba(15, 26, 47, 0.7);
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--text-2);
  white-space: nowrap;
}

.vcd-chips .vcd-end {
  color: #8ab7ff;
  border-color: rgba(91, 149, 255, 0.24);
  background: rgba(91, 149, 255, 0.08);
}

/* ============================================
   视觉 5：接收区
   ============================================ */

.vlg {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: rgba(5, 9, 18, 0.5);
  font-family: var(--font-mono);
  font-size: 9.5px;
  line-height: 1.6;
}

.vlg-line {
  display: flex;
  align-items: baseline;
  gap: 6px;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
}

.vlg-ts {
  flex: none;
  font-size: 9px;
  color: var(--text-3);
}

.vlg-tag {
  flex: none;
  padding: 0 4px;
  border-radius: 4px;
  font-size: 8px;
  font-weight: 700;
  line-height: 1.5;
}

.vlg-tag.rx {
  color: var(--green);
  background: rgba(61, 220, 151, 0.12);
}

.vlg-tag.tx {
  color: var(--blue);
  background: rgba(91, 149, 255, 0.13);
}

.vlg-text {
  min-width: 0;
  color: var(--text-2);
  overflow: hidden;
  text-overflow: ellipsis;
}

.vlg-text mark {
  padding: 0 2px;
  border-radius: 3px;
  background: rgba(246, 183, 60, 0.3);
  color: #ffe2a6;
}

.vlg-bar {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 5px;
  padding-top: 9px;
  border-top: 1px dashed var(--line);
  font-family: var(--font-sans);
}

.vlg-search {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: rgba(15, 26, 47, 0.8);
  font-size: 10px;
  color: var(--text-2);
  white-space: nowrap;
}

.vlg-search b {
  font-family: var(--font-mono);
  font-weight: 600;
  color: var(--amber);
}

.vlg-count {
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--text-3);
  white-space: nowrap;
}

.vlg-save {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  height: 24px;
  margin-left: auto;
  padding: 0 8px;
  border-radius: 6px;
  border: 1px solid rgba(91, 149, 255, 0.28);
  background: rgba(91, 149, 255, 0.1);
  font-size: 10px;
  font-weight: 500;
  color: #a9c9ff;
  white-space: nowrap;
}

/* ============================================
   视觉 6：数据合并 & 自动重连
   ============================================ */

.vmg {
  display: flex;
  flex-direction: column;
  gap: 7px;
  padding: 12px;
  border-radius: 14px;
  border: 1px solid var(--line);
  background: rgba(5, 9, 18, 0.5);
  font-family: var(--font-mono);
}

.vmg-chunks {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.vmg-chunks span {
  padding: 3px 7px;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: rgba(15, 26, 47, 0.78);
  font-size: 9.5px;
  color: var(--text-2);
  white-space: nowrap;
}

.vmg-join {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 4px;
}

.vmg-join i {
  width: 1px;
  height: 14px;
  background: linear-gradient(180deg, var(--violet), transparent);
}

.vmg-join small {
  font-family: var(--font-sans);
  font-size: 10px;
  color: var(--violet);
  white-space: nowrap;
}

.vmg-merged {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 8px 9px;
  border-radius: 9px;
  border: 1px solid var(--tone-line);
  background: var(--tone-soft);
  font-size: 10px;
  color: #ddd3ff;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vmg-tag {
  flex: none;
  padding: 0 4px;
  border-radius: 4px;
  background: rgba(167, 139, 250, 0.22);
  font-size: 8px;
  font-weight: 700;
  color: #c4b5fd;
}

.vmg-bottom {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-top: 2px;
  padding-top: 8px;
  border-top: 1px dashed var(--line);
  font-size: 9.5px;
  color: var(--text-3);
  min-width: 0;
}

.vmg-url {
  flex: 1;
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.vmg-bottom b {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  flex: none;
  font-family: var(--font-sans);
  font-size: 10px;
  font-weight: 500;
  color: var(--green);
  white-space: nowrap;
}

.vmg-bottom b i {
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--green);
  box-shadow: 0 0 0 3px rgba(61, 220, 151, 0.14);
}

/* ============================================
   视觉 7：本地优先
   ============================================ */

.vlc {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 7px;
}

.vlc-tile {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
  padding: 12px 10px 11px;
  border-radius: 11px;
  border: 1px solid var(--line);
  background: rgba(15, 26, 47, 0.78);
}

.vlc-k {
  font-family: var(--font-mono);
  font-size: 8.5px;
  letter-spacing: 0.02em;
  color: var(--text-3);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.vlc-tile b {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--text);
  white-space: nowrap;
}

.vlc-tile.is-zero {
  border-color: rgba(61, 220, 151, 0.28);
  background: rgba(61, 220, 151, 0.08);
}

.vlc-tile.is-zero b {
  font-family: var(--font-mono);
  font-size: 22px;
  line-height: 1;
  color: var(--green);
}

/* ============================================
   视觉 8：主题与语言
   ============================================ */

.vth {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.vth-swatch {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 6px;
  height: 88px;
  padding: 10px;
  border-radius: 12px;
  overflow: hidden;
}

.vth-swatch.is-light {
  background: linear-gradient(160deg, #ffffff, #e9eff9);
  border: 1px solid #d7e0ee;
  color: #1e293b;
}

.vth-swatch.is-dark {
  background: linear-gradient(160deg, #14213b, #0a1120);
  border: 1px solid #24365a;
  color: #dbe7fb;
}

.vth-bar {
  display: flex;
  gap: 4px;
  margin-bottom: 2px;
}

.vth-bar i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: currentColor;
  opacity: 0.28;
}

.vth-line {
  height: 5px;
  border-radius: 99px;
  background: currentColor;
  opacity: 0.2;
}

.vth-line.w70 {
  width: 68%;
}

.vth-line.w45 {
  width: 42%;
}

.vth-orb {
  position: absolute;
  right: 9px;
  bottom: 9px;
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border-radius: 8px;
  background: rgba(91, 149, 255, 0.16);
  color: #3b82f6;
}

.vth-swatch.is-light .vth-orb {
  color: #d97706;
  background: rgba(217, 119, 6, 0.12);
}

.vth-swatch.is-dark .vth-orb {
  color: #8ab7ff;
  background: rgba(91, 149, 255, 0.2);
}

.vth-lang {
  grid-column: 1 / -1;
  display: flex;
  align-items: center;
  gap: 5px;
  padding: 5px 6px;
  border-radius: 10px;
  border: 1px solid var(--line);
  background: rgba(15, 26, 47, 0.78);
}

.vth-lang span {
  padding: 3px 9px;
  border-radius: 6px;
  font-size: 10.5px;
  color: var(--text-3);
  white-space: nowrap;
}

.vth-lang span.on {
  background: rgba(76, 216, 245, 0.14);
  color: #9fe8f8;
  font-weight: 600;
}

.vth-hint {
  margin-left: auto;
  font-size: 10px !important;
  color: var(--text-3) !important;
}

/* ============================================
   动画 & 响应式
   ============================================ */

@keyframes tick-ping {
  0% {
    transform: scale(0.7);
    opacity: 0.9;
  }
  80%,
  100% {
    transform: scale(2.1);
    opacity: 0;
  }
}

@media (max-width: 1080px) {
  .bento {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .b-wide {
    grid-column: span 2;
  }
  .b-third {
    grid-column: span 1;
  }
  .b-wide .bento-desc {
    max-width: 100%;
  }
}

@media (max-width: 720px) {
  .bento {
    grid-template-columns: minmax(0, 1fr);
    gap: 14px;
  }
  .b-wide,
  .b-third {
    grid-column: span 1;
  }
  .bento-card {
    padding: 22px 20px 20px;
    border-radius: 18px;
  }
  .vcn-row {
    grid-template-columns: 24px minmax(0, 1fr) 62px 66px;
  }
  .vcn-proto {
    display: none;
  }
}

@media (max-width: 420px) {
  .vcn-bytes {
    display: none;
  }
  .vcn-row {
    grid-template-columns: 24px minmax(0, 1fr) 66px;
  }
  .vpr-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .vpr-card {
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
  }
  .vpr-top {
    flex: 1;
    min-width: 0;
  }
  .vpr-foot {
    flex: none;
    gap: 6px;
  }
  .vtm-flow {
    grid-template-columns: minmax(0, 1fr);
    justify-items: center;
  }
  .vtm-arrow {
    flex-direction: row;
    gap: 6px;
    transform: rotate(90deg);
    padding: 2px 0;
  }
  .vtm-arrow small {
    display: none;
  }
  .vlg-ts {
    display: none;
  }
  .vlc {
    grid-template-columns: minmax(0, 1fr);
  }
  .vlc-tile {
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
  }
}
</style>
