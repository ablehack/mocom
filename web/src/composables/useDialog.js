/**
 * 全局对话框（替代 naive-ui 的 useDialog）
 */
import { reactive } from 'vue'

const dialogs = reactive([])
let idCounter = 0

function open(options) {
  const id = ++idCounter
  const dialog = {
    id,
    type: options.type || 'warning',
    title: options.title || '',
    content: options.content || '',
    positiveText: options.positiveText || '确定',
    negativeText: options.negativeText || '取消',
    onPositiveClick: options.onPositiveClick || (() => {}),
    onNegativeClick: options.onNegativeClick || (() => {})
  }
  dialogs.push(dialog)
  return id
}

function close(id) {
  const idx = dialogs.findIndex(d => d.id === id)
  if (idx >= 0) dialogs.splice(idx, 1)
}

export function useDialog() {
  return {
    warning(options) {
      return open({ ...options, type: 'warning' })
    },
    error(options) {
      return open({ ...options, type: 'error' })
    },
    success(options) {
      return open({ ...options, type: 'success' })
    },
    confirm(options) {
      return open({ ...options, type: 'info' })
    }
  }
}

// 供 DialogContainer 组件使用
export function getDialogs() {
  return dialogs
}

export function closeDialog(id) {
  close(id)
}
