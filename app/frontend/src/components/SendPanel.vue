<template>
  <div class="send-panel" :style="{ height: height + 'px' }">
    <!-- 拖拽调整高度的手柄 -->
    <div
      class="resize-handle"
      @mousedown="handleResizeStart"
      :title="t('dragToResize')"
    >
      <div class="resize-icon">
        <span class="drag-handle-svg" v-html="dragHandleIconRaw"></span>
      </div>
    </div>

    <div class="panel-content">
      <div class="panel-header">
        <div class="toolbar">
          <div class="toolbar-left">
            <span class="icon icon--18 panel-icon" v-html="sendIconRaw"></span>
            <span class="title">{{ t('sendData') }}</span>
          </div>
          <div class="toolbar-right">
            <div class="segmented segmented--small">
              <input type="radio" id="send-ascii" :value="'ascii'" v-model="localSendMode" />
              <label for="send-ascii">ASCII</label>
              <input type="radio" id="send-hex" :value="'hex'" v-model="localSendMode" />
              <label for="send-hex">HEX</label>
            </div>
            <span class="divider-vertical"></span>
            <span class="line-ending-label">{{ t('lineEnding') }}:</span>
            <select
              v-model="lineEndingRef"
              class="select select--small line-ending-select"
            >
              <option v-for="opt in lineEndingOptions" :key="opt.value" :value="opt.value">
              {{ opt.label }}
            </option>
            </select>
          </div>
        </div>
      </div>

      <div class="input-area">
        <textarea
          v-model="inputValue"
          class="textarea"
          :placeholder="inputPlaceholder"
          @input="handleTextareaInput"
          @keydown.ctrl.enter.exact.prevent="handleSend"
          @keydown.meta.enter.exact.prevent="handleSend"
        ></textarea>
      </div>

      <div class="action-row">
        <button
          class="btn btn--primary"
          :disabled="!canSend"
          @click="handleSend"
        >
          {{ t('send') }} (Ctrl/Cmd+Enter)
        </button>
        <button class="btn" @click="inputValue = ''">{{ t('clearInput') }}</button>
        <span class="byte-count">
          {{ currentByteLength }} {{ t('byteCount') }}
        </span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { hexToBytes, stringToBytes, isValidHex } from '@/utils/hex'
import { getLineEndingBytes, getLineEndingLabel, transformLineEndings } from '@/utils/lineEnding'
import { useI18n } from '@/utils/i18n'
import { useMessage } from '@/composables/useMessage'

import sendIconRaw from '@/assets/icons/send.svg?raw'
import dragHandleIconRaw from '@/assets/icons/drag-handle.svg?raw'

const { t } = useI18n()
const message = useMessage()

const props = defineProps({
  height: { type: Number, default: 200 },
  connected: { type: Boolean, default: false },
  sendMode: { type: String, default: 'ascii' },
  lineEnding: { type: String, default: 'none' },
  activeConnId: { type: Number, default: null }
})

const emit = defineEmits(['send', 'update:sendMode', 'update:lineEnding', 'update:height'])

const localSendMode = computed({
  get: () => props.sendMode,
  set: (v) => emit('update:sendMode', v)
})

const lineEndingRef = ref(props.lineEnding)

// 双向同步：prop → 本地 ref（配置恢复时）；本地 ref → 父级（用户选择时）
watch(() => props.lineEnding, (v) => {
  if (v !== lineEndingRef.value) lineEndingRef.value = v
})

watch(lineEndingRef, (v) => {
  if (v !== props.lineEnding) emit('update:lineEnding', v)
})

const SESSION_KEY = 'mocom.sendCache.v1'

function loadSendCache() {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY)
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function saveSendCache(cache) {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(cache))
  } catch { /* ignore */ }
}

const inputValue = ref('')

// macOS 桌面端的 WKWebView 会遵循系统「使用智能引号和破折号」设置，
// 把输入的 ASCII 直引号替换成弯引号（“ ” ‘ ’，即中文引号）。
// 串口/网络调试需要按字面发送，这里在输入后把弯引号还原成直引号。
function toStraightQuotes(text) {
  return text
    .replace(/[“”„‟]/g, '"')
    .replace(/[‘’‚‛]/g, "'")
}

function handleTextareaInput(e) {
  const el = e.target
  const straight = toStraightQuotes(el.value)
  if (straight === el.value) return
  // 弯引号与直引号都是单字符，替换前后长度不变，可直接还原光标位置
  const start = el.selectionStart
  const end = el.selectionEnd
  el.value = straight
  el.setSelectionRange(start, end)
  inputValue.value = straight
}

watch(
  () => props.activeConnId,
  (id) => {
    if (id == null) return
    const cache = loadSendCache()
    if (cache[id]) {
      inputValue.value = cache[id].text || ''
      if (cache[id].sendMode && cache[id].sendMode !== props.sendMode) {
        emit('update:sendMode', cache[id].sendMode)
      }
    } else {
      inputValue.value = ''
    }
  },
  { immediate: true }
)

watch(inputValue, (val) => {
  if (props.activeConnId == null) return
  const cache = loadSendCache()
  if (!cache[props.activeConnId]) cache[props.activeConnId] = {}
  cache[props.activeConnId].text = val
  saveSendCache(cache)
})

watch(localSendMode, (val) => {
  if (props.activeConnId == null) return
  const cache = loadSendCache()
  if (!cache[props.activeConnId]) cache[props.activeConnId] = {}
  cache[props.activeConnId].sendMode = val
  saveSendCache(cache)
})

const lineEndingOptions = [
  { label: getLineEndingLabel('none'), value: 'none' },
  { label: getLineEndingLabel('lf'), value: 'lf' },
  { label: getLineEndingLabel('cr'), value: 'cr' },
  { label: getLineEndingLabel('crlf'), value: 'crlf' }
]

const inputPlaceholder = computed(() => {
  if (localSendMode.value === 'hex') return t('sendPlaceholderHex')
  return t('sendPlaceholderAscii')
})

const currentByteLength = computed(() => {
  if (!inputValue.value) return 0
  try { return getSendBytes().length } catch { return 0 }
})

const canSend = computed(() => {
  if (!props.connected) return false
  if (!inputValue.value.trim()) return false
  if (localSendMode.value === 'hex' && !isValidHex(inputValue.value)) return false
  return true
})

function getSendBytes() {
  if (localSendMode.value === 'hex') {
    // HEX：按原始十六进制解析，并在末尾追加所选换行字节
    const data = hexToBytes(inputValue.value)
    const ending = getLineEndingBytes(lineEndingRef.value)
    if (ending.length > 0) {
      const result = new Uint8Array(data.length + ending.length)
      result.set(data, 0)
      result.set(ending, data.length)
      return result
    }
    return data
  }
  // ASCII：把输入中的换行按所选换行方式转换；none 则删除全部换行（单行）
  const text = transformLineEndings(inputValue.value, lineEndingRef.value)
  return stringToBytes(text)
}

function handleSend() {
  if (!canSend.value) {
    if (!props.connected) { message.warning(t('pleaseConnect')); return }
    if (!inputValue.value.trim()) { message.warning(t('pleaseEnterData')); return }
    if (localSendMode.value === 'hex' && !isValidHex(inputValue.value)) { message.error(t('invalidHex')); return }
  }
  try {
    emit('send', getSendBytes())
  } catch (e) {
    message.error(e.message)
  }
}

// ---- 拖拽调整高度 ----

let isResizing = false
let startY = 0
let startHeight = 0
let docMouseMoveHandler = null
let docMouseUpHandler = null

const MIN_HEIGHT = 120
const MAX_HEIGHT_RATIO = 0.6

function handleResizeStart(e) {
  e.preventDefault()
  isResizing = true
  startY = e.clientY
  startHeight = props.height

  docMouseMoveHandler = (ev) => {
    if (!isResizing) return
    const delta = startY - ev.clientY
    let newHeight = startHeight + delta
    const maxHeight = Math.floor(window.innerHeight * MAX_HEIGHT_RATIO)
    newHeight = Math.max(MIN_HEIGHT, Math.min(maxHeight, newHeight))
    emit('update:height', newHeight)
  }

  docMouseUpHandler = () => {
    isResizing = false
    document.removeEventListener('mousemove', docMouseMoveHandler)
    document.removeEventListener('mouseup', docMouseUpHandler)
    docMouseMoveHandler = null
    docMouseUpHandler = null
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
  }

  document.addEventListener('mousemove', docMouseMoveHandler)
  document.addEventListener('mouseup', docMouseUpHandler)
  document.body.style.cursor = 'ns-resize'
  document.body.style.userSelect = 'none'
}
</script>

<style scoped>
.send-panel {
  margin-top: var(--space-3);
  flex-shrink: 0;
  background: var(--color-bg-card);
  border-radius: var(--radius-lg);
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.resize-handle {
  height: 8px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: ns-resize;
  color: var(--color-text-3);
  opacity: 0.5;
  transition: opacity 0.2s, background 0.2s;
  border-top-left-radius: var(--radius-lg);
  border-top-right-radius: var(--radius-lg);
}

.resize-handle:hover {
  opacity: 1;
  background: var(--color-bg-hover);
}

.resize-icon {
  display: flex;
  align-items: center;
  justify-content: center;
}

.drag-handle-svg {
  opacity: 0.6;
  width: 16px;
  height: 4px;
  display: block;
}

.drag-handle-svg svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
  display: block;
}

.panel-icon {
  color: var(--color-primary);
}

.icon--18 {
  width: 18px;
  height: 18px;
}

.panel-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  padding: 0 var(--space-3) var(--space-3);
  min-height: 0;
  overflow: hidden;
}

.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 8px;
  flex-shrink: 0;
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

.toolbar-right {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.line-ending-label {
  font-size: var(--font-sm);
  color: var(--color-text-2);
}

.line-ending-select {
  width: 90px;
}

.input-area {
  flex: 1;
  margin-bottom: 8px;
  min-height: 0;
  display: flex;
  flex-direction: column;
}

.textarea {
  flex: 1;
  width: 100%;
  height: 100%;
  font-family: inherit;
}

.action-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  flex-shrink: 0;
}

.byte-count {
  margin-left: auto;
  font-size: var(--font-sm);
  color: var(--color-text-3);
  font-family: var(--font-mono);
}
</style>
