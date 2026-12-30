<template>
  <div class="receive-panel">
    <div class="panel-header">
      <div class="toolbar">
        <div class="toolbar-left">
          <span class="icon icon--18 panel-icon" v-html="terminalIconRaw"></span>
          <span class="title">{{ t('receiveData') }}</span>
          <span class="count">{{ messages.length }} 条</span>
        </div>
        <div class="toolbar-right">
          <div v-if="displayMode === 'ascii'" class="segmented segmented--small">
            <input type="radio" id="rx-fmt-escape" :value="'escape'" v-model="textFormat" />
            <label for="rx-fmt-escape">{{ t('rxFormatEscape') }}</label>
            <input type="radio" id="rx-fmt-newline" :value="'newline'" v-model="textFormat" />
            <label for="rx-fmt-newline">{{ t('rxFormatNewline') }}</label>
            <input type="radio" id="rx-fmt-json" :value="'json'" v-model="textFormat" />
            <label for="rx-fmt-json">{{ t('rxFormatJson') }}</label>
          </div>
          <div class="segmented segmented--small">
            <input type="radio" id="rx-ascii" :value="'ascii'" v-model="displayMode" />
            <label for="rx-ascii">ASCII</label>
            <input type="radio" id="rx-hex" :value="'hex'" v-model="displayMode" />
            <label for="rx-hex">HEX</label>
          </div>
          <span class="divider-vertical"></span>
          <span class="tooltip tooltip--bottom" :data-tooltip="t('search')">
            <button
              class="btn btn--small btn--quaternary"
              :class="{ 'btn--primary': searchVisible }"
              @click="toggleSearch"
            >
              <span class="icon icon--14" v-html="searchIconRaw"></span>
            </button>
          </span>
          <span class="tooltip tooltip--bottom" :data-tooltip="t('showTimestamp')">
            <button
              class="btn btn--small btn--quaternary"
              :class="{ 'btn--primary': showTimestamp }"
              @click="showTimestamp = !showTimestamp"
            >
              <span class="icon icon--14" v-html="clockIconRaw"></span>
            </button>
          </span>
          <span class="tooltip tooltip--bottom" :data-tooltip="t('wordWrap')">
            <button
              class="btn btn--small btn--quaternary"
              :class="{ 'btn--primary': wordWrap }"
              @click="wordWrap = !wordWrap"
            >
              <span class="icon icon--14" v-html="wrapIconRaw"></span>
            </button>
          </span>
          <span class="tooltip tooltip--bottom" :data-tooltip="t('saveLog')">
            <button class="btn btn--small btn--quaternary" @click="handleSave">
              <span class="icon icon--14" v-html="saveIconRaw"></span>
            </button>
          </span>
          <span class="tooltip tooltip--bottom" :data-tooltip="t('clear')">
            <button class="btn btn--small btn--quaternary" @click="handleClear">
              <span class="icon icon--14" v-html="trashIconRaw"></span>
            </button>
          </span>
        </div>
      </div>
    </div>

    <div v-if="searchVisible" class="search-bar">
      <span class="icon icon--14" v-html="searchIconRaw"></span>
      <input
        ref="searchInputRef"
        v-model="searchText"
        class="input input--small search-input"
        :placeholder="t('searchPlaceholder')"
        @input="handleSearchInput"
      />
      <span v-if="searchText" class="search-count">{{ currentMatchIndex + 1 }} / {{ matchCount }}</span>
      <span class="tooltip tooltip--bottom" :data-tooltip="t('searchPrev')">
        <button class="btn btn--tiny btn--quaternary" @click="prevMatch">↑</button>
      </span>
      <span class="tooltip tooltip--bottom" :data-tooltip="t('searchNext')">
        <button class="btn btn--tiny btn--quaternary" @click="nextMatch">↓</button>
      </span>
      <span class="tooltip tooltip--bottom" :data-tooltip="t('searchClose')">
        <button class="btn btn--tiny btn--quaternary" @click="closeSearch">✕</button>
      </span>
    </div>

    <div
      ref="scrollContainerRef"
      class="log-container"
      @scroll="handleScroll"
    >
      <div v-if="messages.length === 0" class="empty-hint">
        {{ t('emptyHint') }}
      </div>
      <div v-else-if="searchQuery && filteredMessages.length === 0" class="empty-hint">
        {{ t('searchNoResult') }}
      </div>
      <div v-else class="log-messages">
        <div
          v-for="(msg, idx) in filteredMessages"
          :key="msg.id"
          class="log-line"
          :class="[msg.direction, { 'word-wrap': wordWrap }]"
          :ref="el => setLineRef(el, msg.id)"
        >
          <span v-if="showTimestamp" class="timestamp">
            [{{ formatTimestamp(msg.timestamp) }}]
          </span>
          <span class="direction-tag">{{ msg.direction === 'tx' ? 'TX' : 'RX' }}</span>
          <span class="content">
            <span
              v-for="(seg, i) in highlightSegments(msg)"
              :key="i"
              :class="{ 'search-hit': seg.match, 'search-hit-current': seg.match && isCurrentMatch(idx) }"
            >{{ seg.text }}</span>
          </span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, nextTick, computed, onMounted, onBeforeUnmount } from 'vue'
import { bytesToAscii, bytesToHex, bytesToText, bytesToJsonPretty } from '@/utils/hex'
import { formatTimestamp, formatDateTimeForFile } from '@/utils/format'
import { useI18n } from '@/utils/i18n'
import { loadConfig, saveConfig } from '@/utils/storage'
import { useMessage } from '@/composables/useMessage'

import terminalIconRaw from '@/assets/icons/terminal.svg?raw'
import clockIconRaw from '@/assets/icons/clock.svg?raw'
import saveIconRaw from '@/assets/icons/save.svg?raw'
import trashIconRaw from '@/assets/icons/trash.svg?raw'
import wrapIconRaw from '@/assets/icons/wrap.svg?raw'
import searchIconRaw from '@/assets/icons/search.svg?raw'

const { t } = useI18n()
const message = useMessage()

const props = defineProps({
  messages: {
    type: Array,
    default: () => []
  }
})

const emit = defineEmits(['clear'])

// 从存储加载显示设置
const savedConfig = loadConfig()
const displayMode = ref(savedConfig.displayMode || 'ascii')
const showTimestamp = ref(savedConfig.showTimestamp !== false)
const wordWrap = ref(savedConfig.wordWrap !== false)
const textFormat = ref(savedConfig.textFormat || 'escape')

const scrollContainerRef = ref(null)
const scrollTop = ref(0)
const isUserScrollingUp = ref(false)

function persist() {
  const cfg = loadConfig()
  cfg.displayMode = displayMode.value
  cfg.showTimestamp = showTimestamp.value
  cfg.wordWrap = wordWrap.value
  cfg.textFormat = textFormat.value
  saveConfig(cfg)
}

watch(displayMode, persist)
watch(showTimestamp, persist)
watch(wordWrap, persist)
watch(textFormat, persist)

// ===== 滚动处理 =====

function handleScroll() {
  const el = scrollContainerRef.value
  if (!el) return
  scrollTop.value = el.scrollTop
  const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight
  isUserScrollingUp.value = distanceFromBottom > 30
}

function scrollToBottom() {
  nextTick(() => {
    const el = scrollContainerRef.value
    if (el) {
      el.scrollTop = el.scrollHeight
      isUserScrollingUp.value = false
    }
  })
}

watch(
  () => props.messages.length,
  (newLen, oldLen) => {
    if (newLen > oldLen && !isUserScrollingUp.value) {
      scrollToBottom()
    }
  }
)

let resizeObserver = null

function initViewport() {
  nextTick(() => {
    const el = scrollContainerRef.value
    if (el && props.messages.length > 0) {
      scrollToBottom()
    }
    if (resizeObserver) resizeObserver.disconnect()
    if (el && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        if (!isUserScrollingUp.value && props.messages.length > 0) {
          scrollToBottom()
        }
      })
      resizeObserver.observe(el)
    }
  })
}

initViewport()

// ===== 格式化 =====

function renderData(data) {
  if (displayMode.value === 'hex') {
    return bytesToHex(data)
  }
  if (textFormat.value === 'newline') {
    return bytesToText(data)
  }
  if (textFormat.value === 'json') {
    const pretty = bytesToJsonPretty(data)
    if (pretty != null) return pretty
    return bytesToText(data)
  }
  return bytesToAscii(data)
}

function formatMessage(msg) {
  return renderData(msg.data)
}

// ===== 搜索 =====

const searchVisible = ref(false)
const searchText = ref('')
const currentMatchIndex = ref(0)
const searchInputRef = ref(null)
const lineRefs = new Map()

const searchQuery = computed(() => searchText.value.trim().toLowerCase())

const filteredMessages = computed(() => {
  const q = searchQuery.value
  if (!q) return props.messages
  return props.messages.filter(m => formatMessage(m).toLowerCase().includes(q))
})

const matchCount = computed(() => {
  return searchQuery.value ? filteredMessages.value.length : 0
})

function setLineRef(el, id) {
  if (el) lineRefs.set(id, el)
  else lineRefs.delete(id)
}

function highlightSegments(msg) {
  const text = formatMessage(msg)
  const q = searchQuery.value
  if (!q) return [{ text, match: false }]
  const lower = text.toLowerCase()
  const segs = []
  let i = 0
  while (i < text.length) {
    const idx = lower.indexOf(q, i)
    if (idx === -1) {
      segs.push({ text: text.slice(i), match: false })
      break
    }
    if (idx > i) segs.push({ text: text.slice(i, idx), match: false })
    segs.push({ text: text.slice(idx, idx + q.length), match: true })
    i = idx + q.length
  }
  return segs
}

function isCurrentMatch(idx) {
  return !!searchQuery.value && idx === currentMatchIndex.value
}

function handleSearchInput() {
  currentMatchIndex.value = 0
}

function toggleSearch() {
  if (searchVisible.value) closeSearch()
  else openSearch()
}

function openSearch() {
  searchVisible.value = true
  nextTick(() => {
    searchInputRef.value?.focus()
    searchInputRef.value?.select()
  })
}

function closeSearch() {
  searchVisible.value = false
  searchText.value = ''
  currentMatchIndex.value = 0
}

function nextMatch() {
  if (matchCount.value === 0) return
  currentMatchIndex.value = (currentMatchIndex.value + 1) % matchCount.value
  scrollToCurrentMatch()
}

function prevMatch() {
  if (matchCount.value === 0) return
  currentMatchIndex.value = (currentMatchIndex.value - 1 + matchCount.value) % matchCount.value
  scrollToCurrentMatch()
}

function scrollToCurrentMatch() {
  nextTick(() => {
    const m = filteredMessages.value[currentMatchIndex.value]
    if (m) {
      const el = lineRefs.get(m.id)
      if (el) el.scrollIntoView({ block: 'nearest' })
    }
  })
}

function handleKeydown(e) {
  const mod = e.metaKey || e.ctrlKey
  if (mod && (e.key === 'f' || e.key === 'F')) {
    e.preventDefault()
    openSearch()
    return
  }
  if (!searchVisible.value) return
  // 仅在搜索框聚焦时接管 Enter / Esc，避免干扰发送框输入
  if (document.activeElement !== searchInputRef.value) return
  if (e.key === 'Escape') {
    e.preventDefault()
    closeSearch()
  } else if (e.key === 'Enter') {
    e.preventDefault()
    if (e.shiftKey) prevMatch()
    else nextMatch()
  }
}

onMounted(() => {
  window.addEventListener('keydown', handleKeydown)
})

onBeforeUnmount(() => {
  window.removeEventListener('keydown', handleKeydown)
})

// ===== 操作 =====

function handleClear() {
  emit('clear')
  message.success(t('logCleared'))
  scrollTop.value = 0
}

function handleSave() {
  if (props.messages.length === 0) {
    message.warning(t('noDataToSave'))
    return
  }

  let content = ''
  for (const msg of props.messages) {
    const ts = formatTimestamp(msg.timestamp)
    const dir = msg.direction === 'tx' ? 'TX' : 'RX'
    const data = renderData(msg.data)
    content += `[${ts}] ${dir}: ${data}\n`
  }

  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `mocom_log_${formatDateTimeForFile()}.txt`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)

  message.success(t('logSaved'))
}
</script>

<style scoped>
.receive-panel {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  background: var(--color-bg-card);
  border-radius: var(--radius-lg);
  padding: var(--space-3);
  overflow: hidden;
}

.panel-header {
  flex-shrink: 0;
}

.panel-icon {
  color: var(--color-primary);
}

.icon--18 {
  width: 18px;
  height: 18px;
}

.icon--14 {
  width: 14px;
  height: 14px;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}

.toolbar-left {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.title {
  font-weight: 600;
  font-size: var(--font-base);
  color: var(--color-text);
}

.count {
  font-size: var(--font-sm);
  color: var(--color-text-3);
}

.toolbar-right {
  display: flex;
  align-items: center;
  gap: 4px;
}

/* 搜索栏 */
.search-bar {
  flex-shrink: 0;
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  padding: 6px 10px;
  background: var(--color-bg-input);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  color: var(--color-text-3);
}

.search-bar .search-input {
  flex: 1;
  min-width: 0;
  border: none;
  background: transparent;
  box-shadow: none;
}

.search-bar .search-input:focus {
  border: none;
  box-shadow: none;
}

.search-count {
  font-size: var(--font-xs);
  color: var(--color-text-3);
  font-family: var(--font-mono);
  white-space: nowrap;
}

/* 日志区域 */
.log-container {
  flex: 1;
  overflow-y: auto;
  overflow-x: auto;
  background: var(--color-bg-input);
  border-radius: var(--radius-md);
  padding: 10px 14px;
  font-family: var(--font-mono);
  font-size: var(--font-sm);
  line-height: 22px;
  min-height: 0;
  color: var(--color-text);
}

.log-messages {
  position: relative;
}

.log-line {
  display: flex;
  gap: var(--space-2);
  align-items: flex-start;
  line-height: 22px;
  min-height: 22px;
}

.log-line.word-wrap {
  flex-wrap: wrap;
}

.log-line.word-wrap .content {
  white-space: pre-wrap;
  word-break: break-all;
  width: 100%;
}

.timestamp {
  color: var(--color-text-3);
  flex-shrink: 0;
  white-space: nowrap;
}

.direction-tag {
  flex-shrink: 0;
  font-weight: 700;
  min-width: 28px;
}

.log-line.tx .direction-tag {
  color: var(--color-success);
}

.log-line.rx .direction-tag {
  color: var(--color-primary);
}

.log-line.tx .content {
  color: var(--color-success);
}

.log-line.rx .content {
  color: var(--color-text);
}

.content {
  flex: 1;
  white-space: pre;
  overflow: visible;
}

.search-hit {
  background: var(--color-warning-soft);
  border-radius: 2px;
}

.search-hit-current {
  background: var(--color-warning);
  color: var(--color-text-inverse);
  border-radius: 2px;
}

.empty-hint {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: var(--color-text-3);
  font-size: var(--font-md);
}

@media (max-width: 768px) {
  .toolbar {
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  .toolbar-right {
    flex-wrap: wrap;
    justify-content: flex-end;
  }
}
</style>
