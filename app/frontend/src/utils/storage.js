/**
 * localStorage 持久化工具
 */

const STORAGE_KEY = 'mocom.config.v1'

// 默认配置
export const defaultConfig = {
  // 主题：'light' | 'dark' | 'auto'
  theme: 'auto',
  // 语言
  lang: 'zh', // 'zh' | 'en'
  // 显示模式
  displayMode: 'ascii', // 'ascii' | 'hex'
  sendMode: 'ascii', // 'ascii' | 'hex'
  // 接收文本显示格式：'escape' | 'newline' | 'json'
  textFormat: 'escape',
  // 显示选项
  showTimestamp: true,
  wordWrap: true,
  // 换行符
  lineEnding: 'none',
  // 连接列表
  connections: [
    {
      type: 'serial',
      name: '串口 1',
      config: {
        port: '',
        baudRate: 9600,
        dataBits: 8,
        stopBits: 1,
        parity: 'none',
        flowControl: 'none'
      }
    }
  ],
  activeConnectionId: 1,
  // 各连接的最后状态（用于刷新后自动重连 WS）
  connectionStates: {},
  // 发送面板高度（像素）
  sendPanelHeight: 200,
  // 预设指令分组（有序）
  presetGroups: [],
  // 预设指令列表
  presets: [],
  // 预设抽屉状态
  presetDrawerOpen: true,
  presetDrawerWidth: 260
}

// 加载配置
export function loadConfig() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { ...defaultConfig }
    const parsed = JSON.parse(raw)
    // 合并默认值，确保新增字段有默认值
    return deepMerge(defaultConfig, parsed)
  } catch (e) {
    console.warn('Failed to load config from localStorage:', e)
    return { ...defaultConfig }
  }
}

// 保存配置
export function saveConfig(config) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(config))
  } catch (e) {
    console.warn('Failed to save config to localStorage:', e)
  }
}

// 深合并（仅合并对象属性，数组直接覆盖）
function deepMerge(target, source) {
  const result = { ...target }
  for (const key of Object.keys(source)) {
    const val = source[key]
    if (val && typeof val === 'object' && !Array.isArray(val) && target[key] && typeof target[key] === 'object' && !Array.isArray(target[key])) {
      result[key] = deepMerge(target[key], val)
    } else if (val !== undefined) {
      result[key] = val
    }
  }
  return result
}
