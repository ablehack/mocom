/**
 * 全局消息提示（替代 naive-ui 的 useMessage）
 */
import { ref, reactive } from 'vue'

const messages = reactive([])
let idCounter = 0

// SVG icons
const iconSuccess = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>'
const iconWarning = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>'
const iconError = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>'
const iconInfo = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>'

function show(type, content, duration = 2500) {
  const id = ++idCounter
  const msg = {
    id,
    type,
    content,
    icon: type === 'success' ? iconSuccess
      : type === 'warning' ? iconWarning
      : type === 'error' ? iconError
      : iconInfo,
    leaving: false
  }
  messages.push(msg)

  if (duration > 0) {
    setTimeout(() => {
      const idx = messages.findIndex(m => m.id === id)
      if (idx >= 0) {
        messages[idx].leaving = true
        setTimeout(() => {
          const idx2 = messages.findIndex(m => m.id === id)
          if (idx2 >= 0) messages.splice(idx2, 1)
        }, 250)
      }
    }, duration)
  }

  return id
}

export function useMessage() {
  return {
    success: (content, duration) => show('success', content, duration),
    warning: (content, duration) => show('warning', content, duration),
    error: (content, duration) => show('error', content, duration),
    info: (content, duration) => show('info', content, duration)
  }
}

// 供 MessageContainer 组件使用
export function getMessages() {
  return messages
}
