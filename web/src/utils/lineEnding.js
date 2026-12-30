/**
 * 换行符工具
 */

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
