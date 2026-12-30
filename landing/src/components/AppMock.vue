<script setup>
import { computed, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue';
import appicon from '@/assets/appicon.png';
import UiIcon from './UiIcon.vue';

/* ============================================
   工具函数
   ============================================ */

const pad = (n, len = 2) => String(n).padStart(len, '0');

function formatTs(ts) {
  const d = new Date(ts);
  return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}.${pad(d.getMilliseconds(), 3)}`;
}

function textToHex(text) {
  return Array.from(new TextEncoder().encode(text), (b) => b.toString(16).toUpperCase().padStart(2, '0')).join(' ');
}

function formatBytes(n) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / 1024 / 1024).toFixed(2)} MB`;
}

function makeMsg(def, ts = Date.now()) {
  return {
    id: ++uid,
    dir: def.dir,
    text: def.text,
    hex: def.hex ?? textToHex(def.text),
    ts,
  };
}

let uid = 0;
const startedAt = Date.now();

/* ============================================
   演示数据（按协议区分）
   ============================================ */

const CONNECTION_DEFS = [
  {
    key: 'serial',
    name: 'STM32 调试口',
    short: '串口',
    icon: 'serial',
    tone: 'blue',
    connectedLine: '● 串口已打开  cu.usbserial-1420 @ 115200 8N1',
    draftDefault: 'AT+STATUS?',
    hexDraft: 'AA 55 01 00',
    initialStatus: 'connected',
    txBytes: 1284,
    rxBytes: 8642,
    config: [
      ['端口', 'cu.usbserial-1420'],
      ['波特率', '115200'],
      ['数据位', '8'],
      ['停止位', '1'],
      ['校验位', '无 (None)'],
      ['流控', '无'],
    ],
    initial: [
      { dir: 'rx', text: 'BOOT  mocom-boot 1.4.2  reset=power_on', offset: -5200 },
      { dir: 'tx', text: 'AT+VER?\\r\\n', offset: -4100 },
      { dir: 'rx', text: 'mocom-fw 1.2.3 (build 20261208)', offset: -3940 },
      { dir: 'tx', text: 'AT+CFG?\\r\\n', offset: -2600 },
      { dir: 'rx', text: 'OK  uart=115200,8N1  mode=station  rssi=-52dBm', offset: -2440 },
      { dir: 'rx', text: 'AA 55 01 0C 10 20 3F 7E', hex: 'AA 55 01 0C 10 20 3F 7E', offset: -900 },
    ],
    stream: [
      'EVT  [0x2A] sample=1023  seq=0041',
      'EVT  [0x2A] sample=1021  seq=0042',
      'HB   station=ready  queue=0  rssi=-51dBm',
      'EVT  [0x2B] temp=36.4C  vbat=3.31V',
    ],
    reply(text) {
      if (/VER/i.test(text)) return 'VER  mocom-fw 1.2.3  hw=rev.C';
      if (/RESET/i.test(text)) return 'OK  rebooting...  BOOT mocom-boot 1.4.2';
      if (/STATUS/i.test(text)) return 'OK  uptime=00:14:35  mode=station  rssi=-52dBm';
      if (/FACTORY/i.test(text)) return 'OK  restored defaults  AT+CFG? to verify';
      if (/cfg/i.test(text)) return 'OK  uart=115200,8N1  mode=station';
      return `OK  echo="${text.slice(0, 24)}"`;
    },
    presetGroups: [
      {
        name: '常用',
        presets: [
          { name: '查询版本', content: 'AT+VER?', mode: 'ascii', ending: '\\r\\n' },
          { name: '查询状态', content: 'AT+STATUS?', mode: 'ascii', ending: '\\r\\n' },
          { name: '读寄存器', content: 'AA 55 01 0C', mode: 'hex' },
        ],
      },
      {
        name: '模组',
        presets: [
          { name: '重启模组', content: 'AT+RESET', mode: 'ascii', ending: '\\r\\n', timer: '1s × ∞' },
          { name: '恢复默认', content: 'AT+FACTORY', mode: 'ascii', ending: '\\r\\n' },
        ],
      },
    ],
  },
  {
    key: 'websocket',
    name: '设备云端',
    short: 'WS',
    icon: 'globe',
    tone: 'green',
    connectedLine: '● WebSocket 已连接  wss://iot.example.com/ws',
    draftDefault: '{"cmd":"ping"}',
    hexDraft: '7B 7D',
    config: [
      ['URL', 'wss://iot.example.com/ws'],
      ['协议', 'wss'],
      ['地址', 'iot.example.com'],
      ['端口', '443'],
    ],
    initial: [
      { dir: 'rx', text: '{"type":"welcome","session":"s-7f3a","heartbeat":30}', offset: -6200 },
      { dir: 'tx', text: '{"cmd":"subscribe","topic":"telemetry"}', offset: -5300 },
      { dir: 'rx', text: '{"type":"ack","topic":"telemetry","interval":1000}', offset: -5100 },
      { dir: 'rx', text: '{"type":"telemetry","temp":24.6,"hum":58,"ts":1798352040}', offset: -2400 },
      { dir: 'rx', text: '{"type":"telemetry","temp":24.7,"hum":58,"ts":1798352041}', offset: -1300 },
    ],
    stream: [
      '{"type":"telemetry","temp":24.8,"hum":57,"ts":1798352042}',
      '{"type":"telemetry","temp":24.8,"hum":57,"ts":1798352043}',
      '{"type":"event","code":"PIR","value":1,"ts":1798352044}',
      '{"type":"heartbeat","seq":18}',
    ],
    reply(text) {
      const echo = text.replace(/\\/g, '').replace(/\s+/g, ' ').slice(0, 32);
      return `{"ok":true,"echo":${JSON.stringify(echo)},"rtt":12}`;
    },
    presetGroups: [
      {
        name: '常用',
        presets: [
          { name: 'Ping', content: '{"cmd":"ping"}', mode: 'ascii' },
          { name: '订阅遥测', content: '{"cmd":"subscribe","topic":"telemetry"}', mode: 'ascii' },
          { name: '查询会话', content: '{"cmd":"session"}', mode: 'ascii' },
        ],
      },
      {
        name: '控制',
        presets: [
          { name: '开启心跳', content: '{"cmd":"heartbeat","interval":30}', mode: 'ascii', timer: '30s × ∞' },
          { name: '断开订阅', content: '{"cmd":"unsubscribe","topic":"telemetry"}', mode: 'ascii' },
        ],
      },
    ],
  },
  {
    key: 'tcp',
    name: 'TCP 服务端',
    short: 'TCP',
    icon: 'tcp',
    tone: 'amber',
    connectedLine: '● 正在监听  0.0.0.0:9000  等待客户端接入',
    draftDefault: 'INFO?',
    hexDraft: '01 03 00 00 00 02 C4 0B',
    config: [
      ['模式', '服务端'],
      ['监听地址', '0.0.0.0'],
      ['监听端口', '9000'],
    ],
    initial: [
      { dir: 'rx', text: '[accept] 192.168.1.36:51422 connected  (1 client)', offset: -6800 },
      { dir: 'tx', text: 'HELLO  mocom-tcp-server', offset: -6400 },
      { dir: 'rx', text: 'INFO?', offset: -4200 },
      { dir: 'tx', text: 'DEVICE=gw-01  FW=0.9.7  UPTIME=86214', offset: -4040 },
      { dir: 'rx', text: '01 03 00 00 00 02 C4 0B', hex: '01 03 00 00 00 02 C4 0B', offset: -1500 },
    ],
    stream: [
      { dir: 'rx', text: '01 03 04 00 64 00 C8 3B 4A', hex: '01 03 04 00 64 00 C8 3B 4A' },
      { dir: 'rx', text: '[accept] 192.168.1.42:51430 connected  (2 clients)' },
      { dir: 'rx', text: '[rx] HEARTBEAT  seq=19  rssi=-48' },
      { dir: 'rx', text: '[close] 192.168.1.42:51430 disconnected  (1 client)' },
    ],
    reply(text) {
      if (/INFO/i.test(text)) return 'DEVICE=gw-01  FW=0.9.7  UPTIME=86219';
      if (/PING/i.test(text)) return 'PONG  seq=20';
      if (/REBOOT/i.test(text)) return '[broadcast] REBOOT accepted, closing in 1s';
      return `[broadcast → 1 client] ACK  ${text.slice(0, 30)}`;
    },
    presetGroups: [
      {
        name: '常用',
        presets: [
          { name: '查询设备', content: 'INFO?', mode: 'ascii', ending: '\\r\\n' },
          { name: '心跳', content: 'PING', mode: 'ascii', ending: '\\r\\n', timer: '5s × ∞' },
          { name: '读保持寄存器', content: '01 03 00 00 00 02 C4 0B', mode: 'hex' },
        ],
      },
      {
        name: '控制',
        presets: [{ name: '重启设备', content: 'REBOOT', mode: 'ascii', ending: '\\r\\n' }],
      },
    ],
  },
  {
    key: 'udp',
    name: 'UDP 广播',
    short: 'UDP',
    icon: 'udp',
    tone: 'violet',
    connectedLine: '● UDP 套接字已就绪  本地端口由系统自动分配',
    draftDefault: 'DISCOVER  mocom/0.1',
    hexDraft: 'AA 55 02 00',
    config: [
      ['模式', '广播'],
      ['主机', '255.255.255.255'],
      ['端口', '8000'],
      ['本地端口', '0 (自动)'],
    ],
    initial: [
      { dir: 'tx', text: 'DISCOVER  mocom/0.1', offset: -7200 },
      { dir: 'rx', text: '192.168.1.80:8000  OFFER  id=gw-01  fw=0.9.7', offset: -7050 },
      { dir: 'tx', text: 'HEARTBEAT  id=gw-01', offset: -3600 },
      { dir: 'rx', text: '192.168.1.80:8000  ACK  ttl=60  rssi=-49', offset: -3470 },
    ],
    stream: [
      '192.168.1.80:8000  TELEMETRY  temp=24.7  hum=57',
      '192.168.1.91:8000  OFFER  id=gw-02  fw=1.0.1',
      '192.168.1.80:8000  ACK  ttl=59  rssi=-49',
    ],
    reply(text) {
      return `192.168.1.80:8000  ACK  ${text.slice(0, 30)}`;
    },
    presetGroups: [
      {
        name: '常用',
        presets: [
          { name: '发现设备', content: 'DISCOVER  mocom/0.1', mode: 'ascii' },
          { name: '心跳', content: 'HEARTBEAT  id=gw-01', mode: 'ascii', timer: '10s × ∞' },
        ],
      },
      {
        name: '控制',
        presets: [
          { name: '查询配置', content: 'GET /config', mode: 'ascii' },
          { name: '重启指令', content: 'AA 55 02 00', mode: 'hex' },
        ],
      },
    ],
  },
];

const connections = reactive(
  CONNECTION_DEFS.map((def) => ({
    ...def,
    status: def.initialStatus || 'disconnected',
    txBytes: def.txBytes || 0,
    rxBytes: def.rxBytes || 0,
    messages: def.initial.map((m, i) => makeMsg(m, startedAt + (m.offset || 0) + i)),
    streamIndex: 0,
    draft: def.draftDefault,
  })),
);

/* ============================================
   状态
   ============================================ */

const activeId = ref('serial');
const activeConn = computed(() => connections.find((c) => c.key === activeId.value) || connections[0]);

const mockTheme = ref('light');
const displayMode = ref('ascii');
const sendMode = ref('ascii');
const lineEnding = ref('none');
const showTimestamp = ref(true);
const wordWrap = ref(true);
const searchOpen = ref(false);
const searchQuery = ref('');
const activeGroup = ref(0);
const logRef = ref(null);

const ENDING_SUFFIX = { none: '', lf: '\\n', crlf: '\\r\\n' };

const statusInfo = computed(() => {
  const status = activeConn.value.status;
  if (status === 'connected') return { label: '已连接', cls: 'connected' };
  if (status === 'connecting') return { label: '连接中...', cls: 'connecting' };
  return { label: '未连接', cls: 'disconnected' };
});

const connectLabel = computed(() => {
  const status = activeConn.value.status;
  if (status === 'connected') return '断开连接';
  if (status === 'connecting') return '连接中...';
  return '连接';
});

const activeGroups = computed(() => activeConn.value.presetGroups || []);
const activePresets = computed(() => activeGroups.value[activeGroup.value]?.presets || []);

const filteredMessages = computed(() => {
  const list = activeConn.value.messages;
  if (!searchOpen.value) return list;
  const q = searchQuery.value.trim().toLowerCase();
  if (!q) return list;
  return list.filter((m) => (displayMode.value === 'hex' ? m.hex : m.text).toLowerCase().includes(q));
});

const draftBytes = computed(() => {
  const raw = (activeConn.value.draft || '').trim();
  if (!raw) return 0;
  if (sendMode.value === 'hex') {
    return raw.replace(/\s+/g, ' ').split(' ').filter(Boolean).length;
  }
  return new TextEncoder().encode(raw).length + ENDING_SUFFIX[lineEnding.value].length;
});

const canSend = computed(() => {
  const conn = activeConn.value;
  if (conn.status !== 'connected') return false;
  const raw = (conn.draft || '').trim();
  if (!raw) return false;
  if (sendMode.value === 'hex') {
    const compact = raw.replace(/\s+/g, '');
    return /^[0-9a-fA-F]+$/.test(compact) && compact.length % 2 === 0;
  }
  return true;
});

/* ============================================
   交互逻辑
   ============================================ */

function selectConn(key) {
  if (activeId.value === key) return;
  activeId.value = key;
}

function toggleSearch() {
  searchOpen.value = !searchOpen.value;
  if (!searchOpen.value) searchQuery.value = '';
}

function closeSearch() {
  searchOpen.value = false;
  searchQuery.value = '';
}

function setSendMode(mode) {
  if (sendMode.value === mode) return;
  sendMode.value = mode;
  const conn = activeConn.value;
  const raw = (conn.draft || '').trim();
  const isHex = /^[0-9a-fA-F\s]+$/.test(raw) && raw.replace(/\s+/g, '').length % 2 === 0 && raw !== '';
  if (mode === 'hex' && !isHex) conn.draft = conn.hexDraft;
  if (mode === 'ascii' && isHex) conn.draft = conn.draftDefault;
}

function pushMessage(conn, def, bytes = 0) {
  const msg = makeMsg(def);
  conn.messages.push(msg);
  if (conn.messages.length > 80) conn.messages.splice(0, conn.messages.length - 80);
  const size = bytes || new TextEncoder().encode(def.text).length;
  if (def.dir === 'tx') conn.txBytes += size;
  else conn.rxBytes += size;
  if (conn.key === activeId.value) scrollToBottom();
}

function scrollToBottom() {
  nextTick(() => {
    const el = logRef.value;
    if (el) el.scrollTop = el.scrollHeight;
  });
}

const replyTimers = new Set();
const connectTimers = new Set();
let streamTimer = null;

function scheduleReply(conn, userText) {
  const timer = setTimeout(() => {
    replyTimers.delete(timer);
    if (conn.status !== 'connected') return;
    const text = conn.reply(userText);
    const def = { dir: 'rx', text };
    // 模拟数据里若本身就是十六进制字节串，则 HEX 视图保持一致
    if (/^(?:[0-9A-F]{2} )+[0-9A-F]{2}$/.test(text) && conn.key === 'tcp') def.hex = text;
    pushMessage(conn, def);
  }, 520);
  replyTimers.add(timer);
}

function toggleConnect(conn) {
  if (conn.status === 'connecting') return;
  if (conn.status === 'connected') {
    conn.status = 'disconnected';
    return;
  }
  conn.status = 'connecting';
  const timer = setTimeout(() => {
    connectTimers.delete(timer);
    conn.status = 'connected';
    const def = { dir: 'rx', text: conn.connectedLine };
    pushMessage(conn, def);
  }, 520);
  connectTimers.add(timer);
}

function sendCurrent() {
  if (!canSend.value) return;
  const conn = activeConn.value;
  const raw = conn.draft.trim();

  if (sendMode.value === 'hex') {
    const normalized = raw.replace(/\s+/g, ' ').toUpperCase();
    const bytes = normalized.split(' ').filter(Boolean).length;
    pushMessage(conn, { dir: 'tx', text: normalized, hex: normalized }, bytes);
    conn.draft = '';
    scheduleReply(conn, normalized);
    return;
  }

  const suffix = ENDING_SUFFIX[lineEnding.value];
  const text = raw + suffix;
  const bytes = new TextEncoder().encode(raw).length + suffix.length;
  pushMessage(conn, { dir: 'tx', text, hex: textToHex(text) }, bytes);
  conn.draft = '';
  scheduleReply(conn, raw);
}

function sendPreset(preset) {
  const conn = activeConn.value;
  if (conn.status !== 'connected') return;
  if (preset.mode === 'hex') {
    const normalized = preset.content.replace(/\s+/g, ' ').toUpperCase();
    const bytes = normalized.split(' ').filter(Boolean).length;
    pushMessage(conn, { dir: 'tx', text: normalized, hex: normalized }, bytes);
  } else {
    const text = preset.content + (preset.ending || '');
    const bytes = new TextEncoder().encode(text).length;
    pushMessage(conn, { dir: 'tx', text, hex: textToHex(text) }, bytes);
  }
  scheduleReply(conn, preset.content);
}

function clearMessages() {
  activeConn.value.messages.splice(0);
}

function lineText(msg) {
  return displayMode.value === 'hex' ? msg.hex : msg.text;
}

function segmentsFor(text) {
  const q = searchOpen.value ? searchQuery.value.trim() : '';
  if (!q) return [{ text, hit: false }];
  const lower = text.toLowerCase();
  const ql = q.toLowerCase();
  const out = [];
  let cursor = 0;
  while (cursor < text.length) {
    const idx = lower.indexOf(ql, cursor);
    if (idx === -1) {
      out.push({ text: text.slice(cursor), hit: false });
      break;
    }
    if (idx > cursor) out.push({ text: text.slice(cursor, idx), hit: false });
    out.push({ text: text.slice(idx, idx + q.length), hit: true });
    cursor = idx + q.length;
  }
  return out.length ? out : [{ text, hit: false }];
}

function saveLog() {
  const conn = activeConn.value;
  const lines = conn.messages.map((m) => `[${formatTs(m.ts)}] ${m.dir.toUpperCase()} ${lineText(m)}`);
  const blob = new Blob([`${lines.join('\n')}\n`], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `mocom-demo-${conn.key}.log`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* ============================================
   模拟数据流
   ============================================ */

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function startStream() {
  if (reduceMotion) return;
  streamTimer = setInterval(() => {
    if (document.hidden) return;
    const conn = activeConn.value;
    if (conn.status !== 'connected' || !conn.stream?.length) return;
    const next = conn.stream[conn.streamIndex % conn.stream.length];
    conn.streamIndex += 1;
    const def = typeof next === 'string' ? { dir: 'rx', text: next } : next;
    pushMessage(conn, { dir: def.dir || 'rx', text: def.text, hex: def.hex });
  }, 3200);
}

watch(activeId, () => {
  activeGroup.value = 0;
  searchOpen.value = false;
  searchQuery.value = '';
  scrollToBottom();
});

watch(
  () => [filteredMessages.value.length, displayMode.value, searchOpen.value],
  () => scrollToBottom(),
);

onMounted(() => {
  scrollToBottom();
  startStream();
});

onBeforeUnmount(() => {
  if (streamTimer) clearInterval(streamTimer);
  replyTimers.forEach((t) => clearTimeout(t));
  connectTimers.forEach((t) => clearTimeout(t));
  replyTimers.clear();
  connectTimers.clear();
});
</script>

<template>
  <div class="app-mock" :data-theme="mockTheme" role="region" aria-label="mocom 界面交互演示">
    <!-- 窗口标题栏 -->
    <div class="m-titlebar">
      <div class="m-title-left">
        <span class="m-traffic" aria-hidden="true"><i></i><i></i><i></i></span>
        <span class="m-app-badge"><img :src="appicon" alt="" width="20" height="20" /></span>
        <span class="m-app-name">mocom</span>
        <span class="m-app-ver">v0.1.0</span>
      </div>
      <div class="m-title-right">
        <span class="m-status" :class="statusInfo.cls"><i></i>{{ statusInfo.label }}</span>
        <button
          class="m-theme-btn"
          type="button"
          :title="mockTheme === 'light' ? '切换到暗色（演示）' : '切换到亮色（演示）'"
          :aria-label="mockTheme === 'light' ? '切换演示窗口为暗色主题' : '切换演示窗口为亮色主题'"
          @click="mockTheme = mockTheme === 'light' ? 'dark' : 'light'"
        >
          <UiIcon :name="mockTheme === 'light' ? 'sun' : 'moon'" :size="14" />
        </button>
      </div>
    </div>

    <div class="m-body">
      <!-- 左侧：连接列表 + 配置 -->
      <aside class="m-side" aria-label="连接列表与配置">
        <div class="m-side-scroll">
          <div class="m-side-head">
            <span>连接列表</span>
            <span class="m-side-plus" aria-hidden="true"><UiIcon name="plus" :size="13" /></span>
          </div>
          <ul class="m-conns">
            <li v-for="conn in connections" :key="conn.key">
              <div
                class="m-conn"
                :class="[{ active: conn.key === activeId }, conn.tone]"
                role="button"
                tabindex="0"
                :aria-current="conn.key === activeId ? 'true' : undefined"
                :aria-label="`切换到 ${conn.name}`"
                @click="selectConn(conn.key)"
                @keydown.enter="selectConn(conn.key)"
                @keydown.space.prevent="selectConn(conn.key)"
              >
                <span class="m-conn-icon"><UiIcon :name="conn.icon" :size="14" /></span>
                <span class="m-conn-name">{{ conn.name }}</span>
                <span class="m-conn-dot" :class="conn.status" aria-hidden="true"></span>
                <button
                  class="m-conn-power"
                  :class="conn.status"
                  type="button"
                  :title="conn.status === 'connected' ? '断开' : '连接'"
                  :aria-label="`${conn.status === 'connected' ? '断开' : '连接'} ${conn.name}`"
                  @click.stop="toggleConnect(conn)"
                >
                  <UiIcon name="power" :size="12" />
                </button>
              </div>
            </li>
          </ul>

          <div class="m-side-divider"></div>

          <div class="m-side-head"><span>连接配置</span></div>
          <div class="m-config">
            <div class="m-config-name">{{ activeConn.name }}</div>
            <div v-for="[label, value] in activeConn.config" :key="label" class="m-config-row">
              <span class="m-config-label">{{ label }}</span>
              <span class="m-config-value" :title="value">{{ value }}</span>
            </div>
          </div>
        </div>

        <div class="m-side-foot">
          <div class="m-stats" :class="{ muted: activeConn.status !== 'connected' }">
            <span class="m-stat"><i>TX</i><b>{{ formatBytes(activeConn.txBytes) }}</b></span>
            <span class="m-stat rx"><i>RX</i><b>{{ formatBytes(activeConn.rxBytes) }}</b></span>
          </div>
          <button
            class="m-connect-btn"
            :class="activeConn.status"
            type="button"
            :disabled="activeConn.status === 'connecting'"
            @click="toggleConnect(activeConn)"
          >
            {{ connectLabel }}
          </button>
        </div>
      </aside>

      <!-- 中间：接收 + 发送 -->
      <main class="m-main">
        <!-- 窄屏下的连接切换条 -->
        <div class="m-mobile-bar">
          <button
            v-for="conn in connections"
            :key="conn.key"
            class="m-mobile-tab"
            :class="[{ on: conn.key === activeId }, conn.tone]"
            type="button"
            :aria-pressed="conn.key === activeId"
            @click="selectConn(conn.key)"
          >
            <UiIcon :name="conn.icon" :size="13" />
            {{ conn.short }}
            <i class="m-conn-dot" :class="conn.status"></i>
          </button>
          <button
            class="m-mobile-power"
            :class="activeConn.status"
            type="button"
            :disabled="activeConn.status === 'connecting'"
            @click="toggleConnect(activeConn)"
          >
            {{ activeConn.status === 'connected' ? '断开' : activeConn.status === 'connecting' ? '...' : '连接' }}
          </button>
        </div>

        <section class="m-recv">
          <div class="m-panel-head">
            <div class="m-panel-title">
              <UiIcon name="terminal" :size="15" />
              <b>接收数据</b>
              <span class="m-count">{{ activeConn.messages.length }} 条</span>
            </div>
            <div class="m-tools">
              <div class="m-seg" role="group" aria-label="接收显示模式">
                <button type="button" :class="{ on: displayMode === 'ascii' }" @click="displayMode = 'ascii'">ASCII</button>
                <button type="button" :class="{ on: displayMode === 'hex' }" @click="displayMode = 'hex'">HEX</button>
              </div>
              <span class="m-tool-divider" aria-hidden="true"></span>
              <button
                class="m-tool"
                :class="{ on: searchOpen }"
                type="button"
                title="搜索"
                aria-label="搜索接收数据"
                @click="toggleSearch"
              >
                <UiIcon name="search" :size="14" />
              </button>
              <button
                class="m-tool"
                :class="{ on: showTimestamp }"
                type="button"
                title="时间戳"
                aria-label="切换时间戳"
                @click="showTimestamp = !showTimestamp"
              >
                <UiIcon name="clock" :size="14" />
              </button>
              <button
                class="m-tool"
                :class="{ on: wordWrap }"
                type="button"
                title="自动换行"
                aria-label="切换自动换行"
                @click="wordWrap = !wordWrap"
              >
                <UiIcon name="wrap" :size="14" />
              </button>
              <button class="m-tool" type="button" title="保存日志" aria-label="保存日志（演示）" @click="saveLog">
                <UiIcon name="save" :size="14" />
              </button>
              <button class="m-tool" type="button" title="清空" aria-label="清空接收区" @click="clearMessages">
                <UiIcon name="trash" :size="14" />
              </button>
            </div>
          </div>

          <div v-if="searchOpen" class="m-search">
            <UiIcon name="search" :size="13" />
            <input v-model="searchQuery" type="text" placeholder="搜索接收数据..." aria-label="搜索接收数据" />
            <span class="m-search-count">{{ filteredMessages.length }} / {{ activeConn.messages.length }}</span>
            <button type="button" aria-label="关闭搜索" @click="closeSearch"><UiIcon name="close" :size="13" /></button>
          </div>

          <div ref="logRef" class="m-log" :class="{ wrap: wordWrap }" role="log" aria-label="收发日志演示">
            <div v-if="filteredMessages.length === 0" class="m-empty">
              {{ searchOpen && searchQuery.trim() ? '无匹配结果' : '暂无数据，连接后收发的数据将显示在此处' }}
            </div>
            <div v-for="msg in filteredMessages" :key="msg.id" class="m-line" :class="msg.dir">
              <span v-if="showTimestamp" class="m-ts">[{{ formatTs(msg.ts) }}]</span>
              <span class="m-dir">{{ msg.dir.toUpperCase() }}</span>
              <span class="m-text"
                ><template v-for="(seg, i) in segmentsFor(lineText(msg))" :key="i"
                  ><mark v-if="seg.hit">{{ seg.text }}</mark
                  ><template v-else>{{ seg.text }}</template></template
                ></span
              >
            </div>
            <div v-if="activeConn.status === 'connected'" class="m-caret" aria-hidden="true"><span></span></div>
          </div>
        </section>

        <section class="m-send">
          <div class="m-panel-head">
            <div class="m-panel-title">
              <UiIcon name="send" :size="14" />
              <b>发送数据</b>
            </div>
            <div class="m-tools">
              <div class="m-seg" role="group" aria-label="发送模式">
                <button type="button" :class="{ on: sendMode === 'ascii' }" @click="setSendMode('ascii')">ASCII</button>
                <button type="button" :class="{ on: sendMode === 'hex' }" @click="setSendMode('hex')">HEX</button>
              </div>
              <span class="m-tool-divider" aria-hidden="true"></span>
              <label class="m-ending">
                换行
                <select v-model="lineEnding" aria-label="发送换行符">
                  <option value="none">无</option>
                  <option value="lf">\n</option>
                  <option value="crlf">\r\n</option>
                </select>
              </label>
            </div>
          </div>
          <div class="m-input-wrap">
            <textarea
              v-model="activeConn.draft"
              class="m-textarea"
              rows="2"
              spellcheck="false"
              aria-label="发送内容"
              :placeholder="
                sendMode === 'hex'
                  ? '输入十六进制数据，如：AA 55 01 0C'
                  : activeConn.status === 'connected'
                    ? '输入要发送的文本，Ctrl / ⌘ + Enter 发送'
                    : '请先连接设备，或直接点击右侧连接'
              "
              @keydown.ctrl.enter.prevent="sendCurrent"
              @keydown.meta.enter.prevent="sendCurrent"
            ></textarea>
          </div>
          <div class="m-send-foot">
            <button class="m-send-btn" type="button" :disabled="!canSend" @click="sendCurrent">
              发送 <span>⌘/Ctrl + Enter</span>
            </button>
            <button class="m-clear-btn" type="button" @click="activeConn.draft = ''">清空</button>
            <span class="m-bytes">{{ draftBytes }} 字节</span>
          </div>
        </section>
      </main>

      <!-- 右侧：预设指令 -->
      <aside class="m-presets" aria-label="预设指令演示">
        <div class="m-preset-handle">
          <span class="m-handle-label">预设指令</span>
          <span class="m-grip" aria-hidden="true"><i></i><i></i><i></i></span>
        </div>
        <div class="m-preset-inner">
          <div class="m-preset-head">
            <b>预设指令</b>
            <span class="m-preset-hint">点击卡片发送</span>
          </div>
          <div class="m-preset-tabs" role="tablist" aria-label="预设分组">
            <button
              v-for="(group, gi) in activeGroups"
              :key="group.name"
              class="m-preset-tab"
              :class="{ on: activeGroup === gi }"
              type="button"
              role="tab"
              :aria-selected="activeGroup === gi"
              @click="activeGroup = gi"
            >
              {{ group.name }}
            </button>
          </div>
          <div class="m-preset-list">
            <button
              v-for="preset in activePresets"
              :key="preset.name"
              class="m-preset"
              type="button"
              :disabled="activeConn.status !== 'connected'"
              :title="activeConn.status === 'connected' ? '点击发送' : '请先连接设备'"
              @click="sendPreset(preset)"
            >
              <span class="m-preset-top">
                <span class="m-preset-name">{{ preset.name }}</span>
                <span class="m-tag" :class="preset.mode">{{ preset.mode.toUpperCase() }}</span>
              </span>
              <span class="m-preset-content">{{ preset.content }}</span>
              <span v-if="preset.ending || preset.timer" class="m-preset-foot">
                <span v-if="preset.ending" class="m-preset-ending">{{ preset.ending }}</span>
                <span v-if="preset.timer" class="m-preset-timer">
                  <UiIcon name="clock" :size="10" />{{ preset.timer }}
                </span>
              </span>
            </button>
          </div>
        </div>
      </aside>
    </div>
  </div>
</template>

<style scoped>
/* ============================================
   主题变量（演示窗口独立于宣传页主题）
   ============================================ */

.app-mock {
  --m-bg: #eef2f7;
  --m-panel: #ffffff;
  --m-panel-2: #f8fafc;
  --m-titlebar: #ffffff;
  --m-log-bg: #fbfcfe;
  --m-input: #f8fafc;
  --m-hover: #f1f5f9;
  --m-line: #e2e8f0;
  --m-line-2: #cbd5e1;
  --m-ink: #1e293b;
  --m-ink-2: #64748b;
  --m-ink-3: #94a3b8;
  --m-primary: #2563eb;
  --m-primary-soft: rgba(37, 99, 235, 0.1);
  --m-rx: #059669;
  --m-rx-soft: rgba(5, 150, 105, 0.1);
  --m-tx: #2563eb;
  --m-tx-soft: rgba(37, 99, 235, 0.09);
  --m-mark: #fde68a;
  --m-danger: #dc2626;

  position: relative;
  border-radius: 20px;
  overflow: hidden;
  background: var(--m-bg);
  color: var(--m-ink);
  border: 1px solid rgba(255, 255, 255, 0.16);
  box-shadow:
    0 60px 110px -45px rgba(0, 0, 0, 0.85),
    0 24px 48px -24px rgba(2, 6, 23, 0.65),
    0 0 0 1px rgba(2, 6, 23, 0.45);
  line-height: 1.5;
  text-align: left;
  font-size: 12px;
  isolation: isolate;
}

.app-mock[data-theme='dark'] {
  --m-bg: #0a1120;
  --m-panel: #101a2e;
  --m-panel-2: #0d1628;
  --m-titlebar: #0f192c;
  --m-log-bg: #0b1424;
  --m-input: #0b1424;
  --m-hover: #17253f;
  --m-line: #1e2e4a;
  --m-line-2: #2d4164;
  --m-ink: #e6eefb;
  --m-ink-2: #9db0cc;
  --m-ink-3: #647896;
  --m-primary: #5b95ff;
  --m-primary-soft: rgba(91, 149, 255, 0.16);
  --m-rx: #3ddc97;
  --m-rx-soft: rgba(61, 220, 151, 0.13);
  --m-tx: #6aa5ff;
  --m-tx-soft: rgba(91, 149, 255, 0.15);
  --m-mark: rgba(250, 204, 21, 0.38);
  --m-danger: #ef4444;
  border-color: rgba(148, 163, 184, 0.22);
}

/* 协议色：亮 / 暗两套，保证图标对比度 */
.app-mock .tone-blue {
  --tone: #2563eb;
  --tone-soft: rgba(37, 99, 235, 0.1);
  --tone-line: rgba(37, 99, 235, 0.34);
}
.app-mock .tone-green {
  --tone: #059669;
  --tone-soft: rgba(5, 150, 105, 0.1);
  --tone-line: rgba(5, 150, 105, 0.34);
}
.app-mock .tone-amber {
  --tone: #d97706;
  --tone-soft: rgba(217, 119, 6, 0.11);
  --tone-line: rgba(217, 119, 6, 0.36);
}
.app-mock .tone-violet {
  --tone: #7c3aed;
  --tone-soft: rgba(124, 58, 237, 0.1);
  --tone-line: rgba(124, 58, 237, 0.34);
}
.app-mock[data-theme='dark'] .tone-blue {
  --tone: #6aa5ff;
  --tone-soft: rgba(91, 149, 255, 0.16);
}
.app-mock[data-theme='dark'] .tone-green {
  --tone: #3ddc97;
  --tone-soft: rgba(61, 220, 151, 0.14);
}
.app-mock[data-theme='dark'] .tone-amber {
  --tone: #f6b73c;
  --tone-soft: rgba(246, 183, 60, 0.14);
}
.app-mock[data-theme='dark'] .tone-violet {
  --tone: #b09bff;
  --tone-soft: rgba(167, 139, 250, 0.16);
}

.app-mock button {
  cursor: pointer;
}

.app-mock button:disabled {
  cursor: not-allowed;
}

/* ============================================
   标题栏
   ============================================ */

.m-titlebar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 46px;
  padding: 0 14px;
  background: var(--m-titlebar);
  border-bottom: 1px solid var(--m-line);
}

.m-title-left {
  display: flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
}

.m-traffic {
  display: flex;
  gap: 6px;
  margin-right: 6px;
}

.m-traffic i {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #ff5f57;
}
.m-traffic i:nth-child(2) {
  background: #febc2e;
}
.m-traffic i:nth-child(3) {
  background: #28c840;
}

.m-app-badge {
  display: grid;
  place-items: center;
  width: 23px;
  height: 23px;
  border-radius: 6px;
  background: #ffffff;
  border: 1px solid var(--m-line);
  overflow: hidden;
  flex: none;
}

.m-app-badge img {
  width: 20px;
  height: 20px;
}

.m-app-name {
  font-size: 13.5px;
  font-weight: 700;
  letter-spacing: -0.02em;
  line-height: 1;
}

.m-app-ver {
  padding: 2px 5px;
  border-radius: 5px;
  border: 1px solid var(--m-line);
  background: var(--m-input);
  font-family: var(--font-mono);
  font-size: 9px;
  color: var(--m-ink-2);
  line-height: 1.3;
}

.m-title-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.m-status {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  height: 24px;
  padding: 0 9px;
  border-radius: 999px;
  border: 1px solid var(--m-line);
  background: var(--m-input);
  font-size: 10.5px;
  font-weight: 500;
  color: var(--m-ink-2);
  white-space: nowrap;
}

.m-status i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--m-ink-3);
}

.m-status.connected {
  color: var(--m-rx);
  background: var(--m-rx-soft);
  border-color: transparent;
}

.m-status.connected i {
  background: var(--m-rx);
  animation: m-pulse 2s ease-out infinite;
}

.m-status.connecting {
  color: #d97706;
  background: rgba(217, 119, 6, 0.1);
  border-color: transparent;
}

.m-status.connecting i {
  background: #d97706;
  animation: m-blink 0.9s steps(2) infinite;
}

.m-theme-btn {
  display: grid;
  place-items: center;
  width: 27px;
  height: 27px;
  border-radius: 7px;
  border: 1px solid var(--m-line);
  background: var(--m-input);
  color: var(--m-ink-2);
  transition:
    color 0.15s ease,
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.m-theme-btn:hover {
  color: var(--m-primary);
  border-color: var(--m-primary);
  background: var(--m-primary-soft);
}

/* ============================================
   主体三栏布局
   ============================================ */

.m-body {
  display: grid;
  grid-template-columns: 228px minmax(0, 1fr) 208px;
  height: 588px;
}

/* ---------- 左侧栏 ---------- */

.m-side {
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--m-panel-2);
  border-right: 1px solid var(--m-line);
}

.m-side-scroll {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 12px 10px 8px;
}

.m-side-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 2px 6px 8px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--m-ink-2);
}

.m-side-plus {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border-radius: 6px;
  color: var(--m-ink-3);
  background: var(--m-input);
  border: 1px solid var(--m-line);
}

.m-conns {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.m-conn {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 6px 6px 7px;
  border-radius: 9px;
  border: 1px solid transparent;
  cursor: pointer;
  user-select: none;
  transition:
    background-color 0.15s ease,
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.m-conn:hover {
  background: var(--m-hover);
}

.m-conn.active {
  background: var(--m-panel);
  border-color: var(--m-line-2);
  box-shadow: 0 1px 3px rgba(15, 23, 42, 0.08);
}

.m-conn-icon {
  display: grid;
  place-items: center;
  width: 25px;
  height: 25px;
  border-radius: 7px;
  flex: none;
  background: var(--tone-soft);
  color: var(--tone);
}

.m-conn-name {
  flex: 1;
  min-width: 0;
  font-size: 12px;
  font-weight: 500;
  color: var(--m-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.m-conn-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex: none;
  background: var(--m-line-2);
}

.m-conn-dot.connected {
  background: var(--m-rx);
  box-shadow: 0 0 0 3px var(--m-rx-soft);
}

.m-conn-dot.connecting {
  background: #d97706;
  animation: m-blink 0.9s steps(2) infinite;
}

.m-conn-power {
  display: grid;
  place-items: center;
  width: 21px;
  height: 21px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--m-ink-3);
  flex: none;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.m-conn-power:hover {
  background: var(--m-hover);
  color: var(--m-ink);
}

.m-conn-power.connected {
  color: var(--m-rx);
}

.m-conn-power.connecting {
  color: #d97706;
  opacity: 0.7;
}

.m-side-divider {
  height: 1px;
  margin: 10px 4px;
  background: var(--m-line);
}

.m-config {
  display: flex;
  flex-direction: column;
  gap: 5px;
  padding: 0 4px 4px;
}

.m-config-name {
  margin-bottom: 2px;
  padding: 5px 8px;
  border: 1px solid var(--m-line);
  border-radius: 7px;
  background: var(--m-input);
  font-size: 11px;
  color: var(--m-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.m-config-row {
  display: flex;
  align-items: center;
  gap: 7px;
}

.m-config-label {
  width: 54px;
  flex: none;
  text-align: right;
  font-size: 10px;
  color: var(--m-ink-2);
  white-space: nowrap;
}

.m-config-value {
  flex: 1;
  min-width: 0;
  padding: 2px 6px;
  border: 1px solid var(--m-line);
  border-radius: 6px;
  background: var(--m-input);
  font-family: var(--font-mono);
  font-size: 9.5px;
  line-height: 1.65;
  color: var(--m-ink);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.m-side-foot {
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: none;
  padding: 10px 12px 12px;
  border-top: 1px solid var(--m-line);
  background: var(--m-panel-2);
}

.m-stats {
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--m-ink-2);
}

.m-stats.muted {
  opacity: 0.45;
}

.m-stat i {
  margin-right: 4px;
  font-style: normal;
  color: var(--m-ink-3);
}

.m-stat b {
  font-weight: 600;
  color: var(--m-tx);
}

.m-stat.rx b {
  color: var(--m-rx);
}

.m-connect-btn {
  height: 32px;
  border: none;
  border-radius: 8px;
  background: var(--m-primary);
  color: #ffffff;
  font-size: 12px;
  font-weight: 600;
  transition:
    filter 0.15s ease,
    background-color 0.15s ease;
}

.m-connect-btn:hover:not(:disabled) {
  filter: brightness(1.07);
}

.m-connect-btn.connected {
  background: var(--m-danger);
}

.m-connect-btn.connecting {
  opacity: 0.7;
}

/* ---------- 中间主区域 ---------- */

.m-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
  background: var(--m-panel);
}

.m-mobile-bar {
  display: none;
}

.m-recv {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-height: 0;
}

.m-panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  height: 40px;
  flex: none;
  padding: 0 12px;
  border-bottom: 1px solid var(--m-line);
}

.m-panel-title {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
  font-size: 12px;
  color: var(--m-ink);
  white-space: nowrap;
}

.m-panel-title .ui-icon {
  color: var(--m-ink-2);
}

.m-panel-title b {
  font-weight: 600;
}

.m-count {
  margin-left: 2px;
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--m-ink-3);
}

.m-tools {
  display: flex;
  align-items: center;
  gap: 2px;
  flex: none;
}

.m-seg {
  display: inline-flex;
  padding: 2px;
  border-radius: 7px;
  border: 1px solid var(--m-line);
  background: var(--m-input);
}

.m-seg button {
  padding: 3px 7px;
  border: none;
  border-radius: 5px;
  background: transparent;
  font-family: var(--font-mono);
  font-size: 9px;
  font-weight: 600;
  letter-spacing: 0.03em;
  line-height: 1.25;
  color: var(--m-ink-2);
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.m-seg button.on {
  background: var(--m-primary);
  color: #ffffff;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.16);
}

.m-tool-divider {
  width: 1px;
  height: 16px;
  margin: 0 4px;
  background: var(--m-line);
}

.m-tool {
  display: grid;
  place-items: center;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 6px;
  background: transparent;
  color: var(--m-ink-3);
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.m-tool:hover {
  background: var(--m-hover);
  color: var(--m-ink);
}

.m-tool.on {
  color: var(--m-primary);
  background: var(--m-primary-soft);
}

.m-search {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
  padding: 5px 12px;
  border-bottom: 1px solid var(--m-line);
  background: var(--m-panel-2);
  color: var(--m-ink-3);
}

.m-search input {
  flex: 1;
  min-width: 0;
  height: 24px;
  padding: 0 8px;
  border: 1px solid var(--m-line);
  border-radius: 6px;
  background: var(--m-input);
  font-size: 11px;
  color: var(--m-ink);
  outline: none;
}

.m-search input:focus {
  border-color: var(--m-primary);
}

.m-search-count {
  font-family: var(--font-mono);
  font-size: 9.5px;
  white-space: nowrap;
}

.m-search button {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  border: none;
  border-radius: 5px;
  background: transparent;
  color: var(--m-ink-3);
}

.m-search button:hover {
  background: var(--m-hover);
  color: var(--m-ink);
}

.m-log {
  position: relative;
  flex: 1;
  min-height: 0;
  padding: 8px 12px 10px;
  overflow-y: auto;
  overflow-x: hidden;
  background: var(--m-log-bg);
  font-family: var(--font-mono);
  font-size: 10.5px;
  line-height: 1.7;
}

.m-log:not(.wrap) {
  overflow-x: auto;
}

.m-log:not(.wrap) .m-line {
  white-space: pre;
  width: max-content;
  min-width: 100%;
}

.m-line {
  display: flex;
  align-items: baseline;
  gap: 6px;
  padding: 1.5px 0;
}

.m-ts {
  flex: none;
  font-size: 9.5px;
  color: var(--m-ink-3);
}

.m-dir {
  flex: none;
  padding: 0 4px;
  border-radius: 4px;
  font-size: 8.5px;
  font-weight: 700;
  line-height: 1.55;
  letter-spacing: 0.02em;
}

.m-line.rx .m-dir {
  color: var(--m-rx);
  background: var(--m-rx-soft);
}

.m-line.tx .m-dir {
  color: var(--m-tx);
  background: var(--m-tx-soft);
}

.m-text {
  color: var(--m-ink);
}

.m-log.wrap .m-text {
  min-width: 0;
  white-space: pre-wrap;
  word-break: break-word;
}

.m-text mark {
  padding: 0 1px;
  border-radius: 2px;
  background: var(--m-mark);
  color: inherit;
}

.m-empty {
  padding: 28px 8px;
  text-align: center;
  font-family: var(--font-sans);
  font-size: 12px;
  color: var(--m-ink-3);
}

.m-caret {
  padding: 2px 0 0 0;
}

.m-caret span {
  display: inline-block;
  width: 6px;
  height: 11px;
  background: var(--m-primary);
  vertical-align: middle;
  animation: m-blink 1.1s steps(2) infinite;
}

/* ---------- 发送区 ---------- */

.m-send {
  flex: none;
  padding-bottom: 10px;
  border-top: 1px solid var(--m-line);
  background: var(--m-panel);
}

.m-ending {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: 10.5px;
  color: var(--m-ink-2);
  white-space: nowrap;
}

.m-ending select {
  height: 24px;
  padding: 0 3px;
  border: 1px solid var(--m-line);
  border-radius: 6px;
  background: var(--m-input);
  font-family: var(--font-mono);
  font-size: 10px;
  color: var(--m-ink);
  outline: none;
  cursor: pointer;
}

.m-input-wrap {
  padding: 10px 12px 8px;
}

.m-textarea {
  display: block;
  width: 100%;
  height: 56px;
  padding: 8px 10px;
  resize: none;
  border: 1px solid var(--m-line);
  border-radius: 9px;
  background: var(--m-input);
  font-family: var(--font-mono);
  font-size: 11px;
  line-height: 1.55;
  color: var(--m-ink);
  outline: none;
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease;
}

.m-textarea:focus {
  border-color: var(--m-primary);
  box-shadow: 0 0 0 3px var(--m-primary-soft);
}

.m-textarea::placeholder {
  color: var(--m-ink-3);
}

.m-send-foot {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 0 12px;
}

.m-send-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 30px;
  padding: 0 14px;
  border: none;
  border-radius: 8px;
  background: var(--m-primary);
  color: #ffffff;
  font-size: 11.5px;
  font-weight: 600;
  transition:
    filter 0.15s ease,
    opacity 0.15s ease;
}

.m-send-btn span {
  font-family: var(--font-mono);
  font-size: 8.5px;
  font-weight: 500;
  opacity: 0.75;
}

.m-send-btn:hover:not(:disabled) {
  filter: brightness(1.07);
}

.m-send-btn:disabled {
  opacity: 0.42;
}

.m-clear-btn {
  height: 30px;
  padding: 0 11px;
  border: 1px solid var(--m-line);
  border-radius: 8px;
  background: transparent;
  font-size: 11px;
  color: var(--m-ink-2);
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.m-clear-btn:hover {
  background: var(--m-hover);
  color: var(--m-ink);
}

.m-bytes {
  margin-left: auto;
  font-family: var(--font-mono);
  font-size: 9.5px;
  color: var(--m-ink-3);
  white-space: nowrap;
}

/* ---------- 右侧预设抽屉 ---------- */

.m-presets {
  display: flex;
  min-height: 0;
  background: var(--m-panel-2);
  border-left: 1px solid var(--m-line);
}

.m-preset-handle {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  width: 26px;
  flex: none;
  padding: 12px 0;
  border-right: 1px solid var(--m-line);
}

.m-handle-label {
  writing-mode: vertical-rl;
  font-size: 10px;
  font-weight: 500;
  letter-spacing: 0.14em;
  color: var(--m-ink-2);
}

.m-grip {
  display: flex;
  flex-direction: column;
  gap: 3px;
  margin-top: auto;
  margin-bottom: 4px;
}

.m-grip i {
  width: 10px;
  height: 1px;
  background: var(--m-line-2);
}

.m-preset-inner {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  min-height: 0;
  padding: 10px 9px;
}

.m-preset-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 6px;
  padding: 2px 2px 8px;
}

.m-preset-head b {
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

.m-preset-hint {
  font-size: 9px;
  color: var(--m-ink-3);
  white-space: nowrap;
}

.m-preset-tabs {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
}

.m-preset-tab {
  flex: 1;
  height: 24px;
  border: 1px solid transparent;
  border-radius: 6px;
  background: transparent;
  font-size: 10.5px;
  color: var(--m-ink-2);
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.m-preset-tab:hover {
  background: var(--m-hover);
}

.m-preset-tab.on {
  background: var(--m-panel);
  border-color: var(--m-line-2);
  color: var(--m-ink);
  font-weight: 600;
}

.m-preset-list {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-height: 0;
  overflow-y: auto;
  padding-right: 1px;
}

.m-preset {
  display: flex;
  flex-direction: column;
  gap: 5px;
  flex: none;
  padding: 8px 8px 7px;
  text-align: left;
  border: 1px solid var(--m-line);
  border-radius: 9px;
  background: var(--m-panel);
  color: var(--m-ink);
  transition:
    border-color 0.15s ease,
    box-shadow 0.15s ease,
    transform 0.15s ease;
}

.m-preset:hover:not(:disabled) {
  transform: translateY(-1px);
  border-color: var(--m-primary);
  box-shadow: 0 4px 12px -5px rgba(37, 99, 235, 0.4);
}

.m-preset:disabled {
  opacity: 0.48;
}

.m-preset-top {
  display: flex;
  align-items: center;
  gap: 6px;
}

.m-preset-name {
  flex: 1;
  min-width: 0;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.m-tag {
  flex: none;
  padding: 1px 4px;
  border-radius: 4px;
  font-family: var(--font-mono);
  font-size: 7.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  line-height: 1.5;
}

.m-tag.ascii {
  color: var(--m-rx);
  background: var(--m-rx-soft);
}

.m-tag.hex {
  color: var(--m-tx);
  background: var(--m-tx-soft);
}

.m-preset-content {
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 2;
  overflow: hidden;
  font-family: var(--font-mono);
  font-size: 9.5px;
  line-height: 1.5;
  color: var(--m-ink-2);
  word-break: break-all;
}

.m-preset-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  font-family: var(--font-mono);
  font-size: 8.5px;
  color: var(--m-ink-3);
}

.m-preset-ending {
  padding: 0 4px;
  border: 1px solid var(--m-line);
  border-radius: 4px;
  background: var(--m-input);
}

.m-preset-timer {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  margin-left: auto;
  color: var(--m-primary);
  white-space: nowrap;
}

/* ============================================
   动画
   ============================================ */

@keyframes m-pulse {
  0% {
    box-shadow: 0 0 0 0 var(--m-rx-soft);
  }
  70% {
    box-shadow: 0 0 0 5px transparent;
  }
  100% {
    box-shadow: 0 0 0 0 transparent;
  }
}

@keyframes m-blink {
  50% {
    opacity: 0.25;
  }
}

/* ============================================
   响应式
   ============================================ */

@media (max-width: 1023px) {
  .m-body {
    grid-template-columns: 216px minmax(0, 1fr);
  }
  .m-presets {
    display: none;
  }
}

@media (max-width: 759px) {
  .app-mock {
    border-radius: 16px;
  }
  .m-body {
    grid-template-columns: minmax(0, 1fr);
    height: 560px;
  }
  .m-side {
    display: none;
  }
  .m-mobile-bar {
    display: flex;
    align-items: center;
    gap: 6px;
    flex: none;
    padding: 8px 10px;
    border-bottom: 1px solid var(--m-line);
    background: var(--m-panel-2);
    overflow-x: auto;
  }
  .m-mobile-tab {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    flex: none;
    height: 30px;
    padding: 0 9px;
    border: 1px solid var(--m-line);
    border-radius: 8px;
    background: var(--m-panel);
    color: var(--m-ink-2);
    font-size: 11px;
    font-weight: 500;
    white-space: nowrap;
  }
  .m-mobile-tab.on {
    color: var(--tone);
    border-color: var(--tone-line);
    background: var(--tone-soft);
    font-weight: 600;
  }
  .m-mobile-tab .m-conn-dot {
    width: 5px;
    height: 5px;
  }
  .m-mobile-power {
    flex: none;
    margin-left: auto;
    height: 30px;
    padding: 0 11px;
    border: none;
    border-radius: 8px;
    background: var(--m-primary);
    color: #ffffff;
    font-size: 11px;
    font-weight: 600;
    white-space: nowrap;
  }
  .m-mobile-power.connected {
    background: var(--m-danger);
  }
  .m-mobile-power.connecting {
    opacity: 0.7;
  }
  .m-panel-head {
    padding: 0 10px;
  }
  .m-send-btn span {
    display: none;
  }
  .m-log {
    padding: 8px 10px;
  }
}

@media (max-width: 420px) {
  .m-traffic {
    display: none;
  }
  .m-count {
    display: none;
  }
  .m-panel-head {
    padding: 0 8px;
    gap: 4px;
  }
  .m-tool-divider {
    margin: 0 2px;
  }
  .m-tool {
    width: 22px;
  }
  .m-preset-hint {
    display: none;
  }
  .m-textarea {
    height: 52px;
  }
  .m-input-wrap {
    padding: 8px 10px 6px;
  }
  .m-send-foot {
    padding: 0 10px;
  }
}
</style>
