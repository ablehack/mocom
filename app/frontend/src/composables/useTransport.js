/**
 * 原生传输封装：把 Go TransportService 包装成与 useSerial/useWebsocket
 * 同构的接口，供 useConnections 统一调度。
 * 二进制数据跨边界一律走 base64 字符串。
 */
import { ref } from 'vue'
import { Events } from '@wailsio/runtime'
import { TransportService } from '../../bindings/mocom/backend/core'
import { bytesToBase64, base64ToBytes } from '../utils/base64'

// 全局订阅一次，按 id 路由到各连接实例
const subscribers = new Map() // id -> { status, onData, onError, onDisconnect }

Events.On('mocom:data', (e) => {
  const p = e.data
  if (!p || !p.id) return
  const s = subscribers.get(p.id)
  if (s && p.dataB64 != null) s.onData(base64ToBytes(p.dataB64))
})

Events.On('mocom:closed', (e) => {
  const p = e.data
  if (!p || !p.id) return
  const s = subscribers.get(p.id)
  if (s) {
    s.status.value = 'disconnected'
    s.onDisconnect?.()
  }
})

Events.On('mocom:error', (e) => {
  const p = e.data
  if (!p || !p.id) return
  const s = subscribers.get(p.id)
  if (s) s.onError?.(new Error(p.message || '连接错误'))
})

// 把各类型的前端 config 规整成后端的 ConnConfig 结构
function toConnConfig(type, config) {
  if (type === 'serial') {
    return {
      kind: 'serial',
      port: config.port || '',
      baudRate: config.baudRate || 9600,
      dataBits: config.dataBits || 8,
      stopBits: config.stopBits || 1,
      parity: config.parity || 'none',
      flowControl: config.flowControl || 'none'
    }
  }
  if (type === 'websocket') {
    return { kind: 'websocket', url: config.url || '' }
  }
  if (type === 'tcp') {
    return { kind: 'tcp', host: config.host || '', remotePort: config.remotePort || 0, mode: config.mode || 'client' }
  }
  if (type === 'udp') {
    return { kind: 'udp', host: config.host || '', remotePort: config.remotePort || 0, localPort: config.localPort || 0, mode: config.mode || 'unicast' }
  }
  return { kind: type }
}

export function useTransport({ id, type, onData, onError, onDisconnect }) {
  const status = ref('disconnected')
  const tid = String(id)

  subscribers.set(tid, { status, onData, onError, onDisconnect })

  async function connect(config) {
    status.value = 'connecting'
    try {
      await TransportService.Open(tid, toConnConfig(type, config))
      status.value = 'connected'
    } catch (e) {
      status.value = 'disconnected'
      throw e
    }
  }

  async function disconnect() {
    try {
      await TransportService.Close(tid)
    } catch {
      // 后端可能已经因对端断开而移除连接，忽略关闭错误
    }
    status.value = 'disconnected'
    onDisconnect?.()
  }

  async function send(data) {
    if (status.value !== 'connected') throw new Error('未连接')
    await TransportService.Send(tid, bytesToBase64(data))
  }

  function remove() {
    subscribers.delete(tid)
  }

  return { status, connect, disconnect, send, remove }
}

export function listSerialPorts() {
  return TransportService.ListPorts()
}