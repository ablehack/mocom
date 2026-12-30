/**
 * 换行符工具
 */

// 各换行方式对应的字节序列
export function getLineEndingBytes(lineEnding) {
  switch (lineEnding) {
    case 'lf':
      return new Uint8Array([0x0a])
    case 'cr':
      return new Uint8Array([0x0d])
    case 'crlf':
      return new Uint8Array([0x0d, 0x0a])
    case 'none':
    default:
      return new Uint8Array(0)
  }
}

// 各换行方式对应的字符串
export function getLineEndingString(lineEnding) {
  switch (lineEnding) {
    case 'lf':
      return '\n'
    case 'cr':
      return '\r'
    case 'crlf':
      return '\r\n'
    case 'none':
    default:
      return ''
  }
}

export function getLineEndingLabel(lineEnding) {
  switch (lineEnding) {
    case 'lf':
      return '\\n'
    case 'cr':
      return '\\r'
    case 'crlf':
      return '\\r\\n'
    case 'none':
    default:
      return '无'
  }
}

/**
 * 把文本里的换行转换为所选换行方式：
 * - none：删除全部换行（合并为单行）
 * - lf / cr / crlf：把输入中的换行统一替换为对应序列
 *
 * 先归一化，兼容粘贴进来的 \r\n 与 \r。
 */
export function transformLineEndings(text, lineEnding) {
  if (!text) return ''
  const normalized = text.replace(/\r\n/g, '\n').replace(/\r/g, '\n')
  const ending = getLineEndingString(lineEnding)
  // none 时 ending 为空字符串，等于删除所有换行
  return normalized.replace(/\n/g, ending)
}