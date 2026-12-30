<template>
  <div class="app">
    <!-- 顶部标题栏 -->
    <header class="app-header">
      <div class="header-left">
        <div class="brand">
          <div class="logo header-logo" v-html="logoIconRaw"></div>
          <div class="brand-text">
            <span class="app-name">{{ t('appName') }}</span>
            <span class="app-version">v0.1.0</span>
          </div>
        </div>
      </div>
      <div class="header-right">
        <span class="status-badge" :class="conns.activeStatus.value">
          <span class="status-dot"></span>
          <span class="status-text">{{ statusText }}</span>
        </span>
        <span class="tooltip" :data-tooltip="t('language')">
          <button class="btn btn--text" @click="toggleLang()">
            <span class="icon icon--18 header-icon-svg" v-html="languageIconRaw"></span>
          </button>
        </span>
        <span class="tooltip" :data-tooltip="themeLabel">
          <button class="btn btn--text" @click="toggleThemeMode">
            <span class="icon icon--18 header-icon-svg" v-html="currentThemeIcon"></span>
          </button>
        </span>
        <span class="tooltip" :data-tooltip="t('about')">
          <button class="btn btn--text" @click="showAbout = true">
            <span class="icon icon--18 header-icon-svg" v-html="infoIconRaw"></span>
          </button>
        </span>
      </div>
    </header>

    <!-- 主体区域：侧边栏 + 内容区 + 预设抽屉 -->
    <div class="app-body">
      <!-- 侧边栏 -->
      <aside class="sidebar">
        <SidebarContent
          :connections="conns.connections.value"
          :active-id="conns.activeId.value"
          :active-connection="conns.activeConnection.value"
          :active-status="conns.activeStatus.value"
          :active-rx-bytes="conns.activeRxBytes.value"
          :active-tx-bytes="conns.activeTxBytes.value"
          :status-map="statusMap"
          @set-active="conns.setActive($event)"
          @add-connection="handleAddConnection"
          @delete-connection="handleDeleteConnection"
          @rename-connection="(id, name) => conns.renameConnection(id, name)"
          @update-config="conns.updateConfig"
          @connect="handleConnect"
          @disconnect="handleDisconnect"
        />
      </aside>

      <!-- 主内容区 -->
      <main class="content-area">
        <ReceivePanel
          :messages="conns.activeMessages.value"
          @clear="handleClear"
        />

        <SendPanel
          :height="sendPanelHeight"
          :connected="conns.isActiveConnected.value"
          :send-mode="sendMode"
          :line-ending="lineEnding"
          :active-conn-id="conns.activeId.value"
          @update:height="handleSendPanelHeightChange"
          @update:send-mode="sendMode = $event; persistSendConfig()"
          @update:line-ending="lineEnding = $event; persistSendConfig()"
          @send="handleSend"
        />
      </main>

      <!-- 右侧预设抽屉 -->
      <PresetDrawer
        :presets="presets"
        :preset-groups="presetGroups"
        :connected="conns.isActiveConnected.value"
        @update:presets="handlePresetsChange"
        @update:preset-groups="handlePresetGroupsChange"
        @send="handleSendPreset"
      />
    </div>

    <!-- 关于对话框 -->
    <div v-if="showAbout" class="modal-overlay" @click.self="showAbout = false">
      <div class="modal about-modal">
        <div class="modal__header">
          <h3 class="modal__title">{{ t('aboutTitle') }}</h3>
          <button class="modal__close" @click="showAbout = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal__body about-content">
          <div class="about-hero">
            <div class="about-logo" v-html="logoIconRaw"></div>
            <h2 class="about-title">{{ t('appName') }}</h2>
            <span class="about-version">{{ t('version') }} v0.1.0 (App)</span>
          </div>
          <p class="about-desc">{{ t('description') }}</p>
          <div class="about-features">
            <div v-for="f in featureList" :key="f" class="feature-item">
              <span class="feature-icon" v-html="logoIconRaw"></span>
              <span>{{ f }}</span>
            </div>
          </div>
          <div class="about-footer">© 2026 mocom</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, inject, watch, onBeforeUnmount } from 'vue'
import SidebarContent from './SidebarContent.vue'
import ReceivePanel from './ReceivePanel.vue'
import SendPanel from './SendPanel.vue'
import PresetDrawer from './PresetDrawer.vue'
import { useConnections } from '../composables/useConnections'
import { useI18n } from '../utils/i18n'
import { loadConfig, saveConfig } from '../utils/storage'
import { useMessage } from '@/composables/useMessage'
import { hexToBytes, stringToBytes, bytesToString } from '@/utils/hex'
import { getLineEndingBytes, transformLineEndings } from '@/utils/lineEnding'

import logoIconRaw from '@/assets/icons/logo.svg?raw'
import languageIconRaw from '@/assets/icons/language.svg?raw'
import sunIconRaw from '@/assets/icons/sun.svg?raw'
import moonIconRaw from '@/assets/icons/moon.svg?raw'
import infoIconRaw from '@/assets/icons/info.svg?raw'

const { t, toggleLang: toggleLangRaw } = useI18n()
const message = useMessage()

// 主题
const themeMode = inject('themeMode')
const toggleThemeMode = inject('toggleThemeMode')
const isDark = inject('isDark')

const currentThemeIcon = computed(() => {
  if (isDark.value) return moonIconRaw
  if (themeMode.value === 'light') return sunIconRaw
  // auto 模式亮色下用太阳
  return sunIconRaw
})

const themeLabel = computed(() => {
  if (themeMode.value === 'dark') return t('darkMode')
  if (themeMode.value === 'light') return t('lightMode')
  return t('autoMode')
})

// 多连接管理
const conns = useConnections()

// 发送配置（持久化）
const savedConfig = loadConfig()
const sendMode = ref(savedConfig.sendMode || 'ascii')
const lineEnding = ref(savedConfig.lineEnding || 'none')
const sendPanelHeight = ref(savedConfig.sendPanelHeight || 200)
function normalizePreset(p) {
  const timer = p.timer || {}
  const auto = p.auto || {}
  return {
    ...p,
    timer: {
      enabled: !!timer.enabled,
      interval: Math.max(100, Number(timer.interval) || 1000),
      repeat: Math.max(0, Number(timer.repeat) || 0)
    },
    auto: {
      enabled: !!auto.enabled,
      regex: !!auto.regex,
      patterns: Array.isArray(auto.patterns) ? auto.patterns : []
    }
  }
}

function normalizePresetGroups(groups) {
  let gs = Array.isArray(groups) ? groups.map(g => ({ id: g.id, name: g.name, default: !!g.default })) : []
  if (gs.length === 0) {
    gs = [{ id: '__default__', name: t('defaultGroup'), default: true }]
  }
  if (!gs.some(g => g.default)) {
    gs[0] = { ...gs[0], default: true }
  }
  return gs
}

const presetGroups = ref(normalizePresetGroups(savedConfig.presetGroups))

const presets = ref((savedConfig.presets || []).map(p => {
  const np = normalizePreset(p)
  const validIds = new Set(presetGroups.value.map(g => g.id))
  if (!np.groupId || !validIds.has(np.groupId)) {
    const dg = presetGroups.value.find(g => g.default) || presetGroups.value[0]
    np.groupId = dg ? dg.id : null
  }
  return np
}))

function persistSendConfig() {
  const cfg = loadConfig()
  cfg.sendMode = sendMode.value
  cfg.lineEnding = lineEnding.value
  cfg.sendPanelHeight = sendPanelHeight.value
  cfg.presets = presets.value
  cfg.presetGroups = presetGroups.value
  saveConfig(cfg)
}

function handlePresetsChange(val) {
  presets.value = val
  persistSendConfig()
}

function handlePresetGroupsChange(val) {
  presetGroups.value = val
  persistSendConfig()
}

function handleSendPanelHeightChange(val) {
  sendPanelHeight.value = val
  persistSendConfig()
}

// ===== 预设定时循环发送 =====
const presetTimers = new Map() // id -> { sig, handle }

function presetTimerSig(p) {
  const tm = p.timer || {}
  return `${tm.enabled ? 1 : 0}:${tm.interval || 0}:${tm.repeat || 0}:${p.mode}:${p.lineEnding || 'none'}:${p.content}`
}

function stopPresetTimer(id) {
  const item = presetTimers.get(id)
  if (item) {
    clearInterval(item.handle)
    presetTimers.delete(id)
  }
}

function startPresetTimer(preset) {
  stopPresetTimer(preset.id)
  const tm = preset.timer || {}
  if (!tm.enabled) return

  const interval = Math.max(100, Number(tm.interval) || 1000)
  let remaining = Math.max(0, Number(tm.repeat) || 0)

  const handle = setInterval(() => {
    if (!conns.isActiveConnected.value) return // 未连接则跳过本次
    handleSendPreset(preset)
    if (remaining > 0) {
      remaining -= 1
      if (remaining <= 0) {
        stopPresetTimer(preset.id)
        const idx = presets.value.findIndex(p => p.id === preset.id)
        if (idx >= 0) {
          const cur = presets.value[idx].timer || {}
          presets.value[idx] = { ...presets.value[idx], timer: { ...cur, enabled: false } }
          persistSendConfig()
        }
      }
    }
  }, interval)

  presetTimers.set(preset.id, { sig: presetTimerSig(preset), handle })
}

function reconcilePresetTimers() {
  const seen = new Set()
  for (const p of presets.value) {
    seen.add(p.id)
    const item = presetTimers.get(p.id)
    if (item && item.sig === presetTimerSig(p)) continue
    startPresetTimer(p)
  }
  for (const id of [...presetTimers.keys()]) {
    if (!seen.has(id)) stopPresetTimer(id)
  }
}

watch(presets, () => reconcilePresetTimers(), { deep: true, immediate: true })

onBeforeUnmount(() => {
  for (const id of [...presetTimers.keys()]) stopPresetTimer(id)
})

// ===== 自动激活：收到匹配消息自动发送一次 =====

function autoMatches(auto, text) {
  const patterns = Array.isArray(auto.patterns) ? auto.patterns : []
  if (patterns.length === 0) return false
  for (const pat of patterns) {
    if (!pat) continue
    if (auto.regex) {
      try {
        if (new RegExp(pat).test(text)) return true
      } catch {
        // 忽略非法正则
      }
    } else if (text.includes(pat)) {
      return true
    }
  }
  return false
}

function handleAutoTriggers(rxData) {
  if (!conns.isActiveConnected.value) return
  const text = bytesToString(rxData)
  for (const p of presets.value) {
    const auto = p.auto
    if (!auto || !auto.enabled) continue
    if (autoMatches(auto, text)) {
      handleSendPreset(p)
    }
  }
}

watch(
  () => conns.lastRx.value,
  (rx) => {
    if (!rx || rx.id !== conns.activeId.value) return
    handleAutoTriggers(rx.data)
  }
)

// 关于弹窗
const showAbout = ref(false)

const featureList = computed(() => [
  t('feature1'), t('feature2'), t('feature3'), t('feature4'), t('feature5')
])

// 计算所有连接的状态映射
const statusMap = computed(() => {
  const map = {}
  for (const c of conns.connections.value) {
    map[c.id] = c.status
  }
  return map
})

// 状态文字
const statusText = computed(() => {
  if (conns.activeStatus.value === 'connected') return t('connected')
  if (conns.activeStatus.value === 'connecting') return t('connecting')
  return t('disconnected')
})

function toggleLang() {
  toggleLangRaw()
}

// 操作方法
function handleAddConnection(type) {
  const id = conns.addConnection(type)
  conns.setActive(id)
}

async function handleDeleteConnection(id) {
  if (conns.activeStatus.value === 'connected' && id === conns.activeId.value) {
    message.warning(t('cannotDeleteActive'))
    return
  }
  conns.deleteConnection(id)
}

async function handleConnect(id) {
  try {
    await conns.connect(id)
    message.success(t('connectSuccess'))
  } catch (e) {
    message.error(e.message || t('connectFailed'))
  }
}

async function handleDisconnect(id) {
  try {
    await conns.disconnect(id)
    message.info(t('disconnectedInfo'))
  } catch (e) {
    message.error(e.message)
  }
}

async function handleSend(data) {
  try {
    await conns.send(data)
  } catch (e) {
    message.error(e.message)
  }
}

function handleSendPreset(preset) {
  let data
  if (preset.mode === 'hex') {
    data = hexToBytes(preset.content)
    const ending = getLineEndingBytes(preset.lineEnding || 'none')
    if (ending.length > 0) {
      const result = new Uint8Array(data.length + ending.length)
      result.set(data, 0)
      result.set(ending, data.length)
      data = result
    }
  } else {
    data = stringToBytes(transformLineEndings(preset.content, preset.lineEnding || 'none'))
  }
  handleSend(data)
}

function handleClear() {
  conns.clearMessages()
}
</script>

<style scoped>
.app {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--color-bg-body);
  color: var(--color-text);
  overflow: hidden;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 16px;
  height: 52px;
  background: var(--color-bg-card);
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
  z-index: 100;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.06);
  position: relative;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 8px;
}

.brand {
  display: flex;
  align-items: center;
  gap: 10px;
}

.logo {
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-logo {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.header-logo svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.header-icon-svg svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.icon--18 { width: 18px; height: 18px; }

.brand-text {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.app-name {
  font-size: 17px;
  font-weight: 700;
  letter-spacing: 0.3px;
  color: var(--color-text);
}

.app-version {
  font-size: 10px;
  color: var(--color-text-3);
  background: var(--color-bg-hover);
  padding: 1px 6px;
  border-radius: var(--radius-sm);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 8px;
}

.status-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: var(--font-sm);
  padding: 2px 10px;
  border-radius: var(--radius-full);
  margin-right: 8px;
  background: var(--color-bg-hover);
}

.status-badge .status-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: #9ca3af;
}

.status-badge.connected .status-dot {
  background: #10b981;
  box-shadow: 0 0 6px #10b981;
}

.status-badge.connecting .status-dot {
  background: #f59e0b;
  box-shadow: 0 0 6px #f59e0b;
  animation: pulse 1s infinite;
}

.status-badge.disconnected .status-dot {
  background: #9ca3af;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

.status-text {
  font-weight: 500;
  color: var(--color-text-2);
}

.app-body {
  flex: 1;
  display: flex;
  overflow: hidden;
}

.sidebar {
  width: 260px;
  flex-shrink: 0;
  background: var(--color-bg-card);
  box-shadow: 2px 0 10px rgba(0, 0, 0, 0.08);
  position: relative;
  z-index: 10;
  overflow: hidden;
  border-right: 1px solid var(--color-border);
}

.content-area {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: var(--space-3);
  overflow: hidden;
  min-width: 0;
}

/* 移动端 */
@media (max-width: 768px) {
  .app-header { padding: 0 12px; }
  .brand-text .app-version { display: none; }
  .status-badge .status-text { display: none; }
  .sidebar { width: 200px; }
  .content-area { padding: 8px; }
}

.about-modal {
  width: 460px;
  max-width: 90vw;
}

.about-content {
  text-align: center;
  padding: 8px 4px 4px;
}

.about-hero {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
  padding: 12px 0 4px;
}

.about-logo {
  width: 72px;
  height: 72px;
  border-radius: 20px;
  background: linear-gradient(135deg, var(--color-primary), #7c3aed);
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 10px 28px var(--color-primary-soft);
}

.about-logo svg {
  width: 40px;
  height: 40px;
  fill: currentColor;
}

.about-title {
  margin: 4px 0 0;
  font-size: 24px;
  font-weight: 700;
  letter-spacing: 0.5px;
}

.about-version {
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  font-size: var(--font-xs);
  font-weight: 500;
  color: var(--color-primary);
  background: var(--color-primary-soft);
  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-full);
}

.about-desc {
  color: var(--color-text-2);
  font-size: var(--font-md);
  line-height: 1.8;
  margin: 16px 0;
  padding: 0 8px;
}

.about-features {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
  padding: 0 4px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  font-size: var(--font-sm);
  color: var(--color-text-2);
  background: var(--color-bg-input);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  text-align: left;
}

.feature-icon {
  flex-shrink: 0;
  color: var(--color-primary);
  display: flex;
  align-items: center;
  justify-content: center;
}

.feature-icon svg {
  width: 16px;
  height: 16px;
  fill: currentColor;
}

.about-footer {
  margin-top: 20px;
  padding-top: 16px;
  border-top: 1px solid var(--color-border);
  color: var(--color-text-3);
  font-size: var(--font-xs);
}
</style>
