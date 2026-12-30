/**
 * Hex / ASCII 转换工具
 */

// 字节数组转十六进制字符串（空格分隔，大写）
export function bytesToHex(bytes) {
  if (bytes.length === 0) return ''
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0').toUpperCase())
    .join(' ')
}

// 十六进制字符串转字节数组
// 支持格式："AA BB CC"、"AABBCC"、"aa bb cc"、"0xAA 0xBB" 等
export function hexToBytes(hex) {
  const cleaned = hex.replace(/0x/gi, '').replace(/[^0-9a-fA-F]/g, '')
  if (cleaned.length === 0) return new Uint8Array(0)
  if (cleaned.length % 2 !== 0) {
    throw new Error('十六进制数据长度必须是偶数')
  }
  const bytes = new Uint8Array(cleaned.length / 2)
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(cleaned.substr(i * 2, 2), 16)
  }
  return bytes
}

// 判断十六进制字符串是否有效
export function isValidHex(hex) {
  try {
    hexToBytes(hex)
    return true
  } catch {
    return false
  }
}

// 字节数组转 ASCII 文本（不可打印字符显示为 . ）
export function bytesToAscii(bytes) {
  let result = ''
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i]
    if (b >= 0x20 && b <= 0x7e) {
      result += String.fromCharCode(b)
    } else if (b === 0x0a) {
      result += '\\n'
    } else if (b === 0x0d) {
      result += '\\r'
    } else if (b === 0x09) {
      result += '\\t'
    } else {
      result += '.'
    }
  }
  return result
}

// 字节数组转原始字符串（UTF-8 解码）
export function bytesToString(bytes) {
  const decoder = new TextDecoder('utf-8')
  return decoder.decode(bytes)
}

// 字符串转字节数组（UTF-8 编码）
export function stringToBytes(str) {
  const encoder = new TextEncoder()
  return encoder.encode(str)
}

// 字节数组解码为文本，并把 \r\n、\r、\n 统一转为 \n（交由 white-space: pre 渲染为换行）
export function bytesToText(bytes) {
  return bytesToString(bytes)
    .replace(/\r\n/g, '\n')
    .replace(/\r/g, '\n')
}

// 尝试把字节按 UTF-8 解码后解析为 JSON 并美化；解析失败返回 null
export function bytesToJsonPretty(bytes) {
  const text = bytesToString(bytes).trim()
  if (!text) return null
  try {
    return JSON.stringify(JSON.parse(text), null, 2)
  } catch {
    return null
  }
}

// 根据显示模式格式化字节数组
export function formatBytes(bytes, mode) {
  if (mode === 'hex') {
    return bytesToHex(bytes)
  }
  return bytesToAscii(bytes)
}
