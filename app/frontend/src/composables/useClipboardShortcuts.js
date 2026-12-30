/**
 * 跨平台复制/粘贴快捷键：Cmd+C/V/X/A（macOS）与 Ctrl+C/V/X/A（Windows/Linux）
 * 均映射到同一套原生剪贴板操作。因为 webview 里原生编辑快捷键在部分平台
 * 不生效（尤其是 macOS 下没有编辑菜单时），这里统一在 JS 层拦截处理。
 */
import { ClipboardService } from '../../bindings/mocom/backend/core'

function isEditable(el) {
  if (!el || !el.tagName) return false
  const tag = el.tagName
  return tag === 'TEXTAREA' || tag === 'INPUT' || el.isContentEditable === true
}

export function installClipboardShortcuts() {
  async function onKeydown(e) {
    const mod = e.metaKey || e.ctrlKey
    if (!mod || e.altKey || e.shiftKey) return

    const key = (e.key || '').toLowerCase()
    if (key !== 'c' && key !== 'v' && key !== 'x' && key !== 'a') return

    const el = e.target
    const editable = isEditable(el)

    try {
      // 全选：只处理输入框内，页面级全选交给默认行为
      if (key === 'a') {
        if (!editable || el.selectionStart == null) return
        e.preventDefault()
        el.focus()
        el.setSelectionRange(0, el.value.length)
        return
      }

      // 复制 / 剪切
      if (key === 'c' || key === 'x') {
        let text = ''
        let start = null
        let end = null
        if (editable && el.selectionStart != null) {
          start = el.selectionStart
          end = el.selectionEnd
          text = el.value.slice(start, end)
        } else {
          const sel = window.getSelection()
          if (sel && !sel.isCollapsed) text = sel.toString()
        }
        if (!text) return
        e.preventDefault()
        await ClipboardService.WriteText(text)
        if (key === 'x' && editable && el.selectionStart != null && start != null) {
          el.setRangeText('', start, end, 'end')
          el.dispatchEvent(new Event('input', { bubbles: true }))
        }
        return
      }

      // 粘贴
      if (key === 'v') {
        if (!editable) return
        e.preventDefault()
        const text = await ClipboardService.ReadText()
        if (!text) return
        el.focus()
        if (el.selectionStart != null) {
          const start = el.selectionStart
          const end = el.selectionEnd
          el.setRangeText(text, start, end, 'end')
          el.dispatchEvent(new Event('input', { bubbles: true }))
        } else if (el.isContentEditable) {
          document.execCommand('insertText', false, text)
        }
      }
    } catch {
      // 剪贴板异常时静默，避免打断输入
    }
  }

  document.addEventListener('keydown', onKeydown, true)
  return () => document.removeEventListener('keydown', onKeydown, true)
}