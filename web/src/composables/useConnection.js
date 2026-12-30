/**
 * 统一连接管理
 * 在串口和 WebSocket 之上提供统一的接口
 */
import { ref, computed } from 'vue'
import { useSerial } from './useSerial'
import { useWebsocket } from './useWebsocket'

export function useConnection() {
  const connectionType = ref('serial')
  const config = ref({
    type: 'serial',
    serial: {
      baudRate: 115200,
      dataBits: 8,
      stopBits: 1,
      parity: 'none',
      flowControl: 'none'
    },
    websocket: {
      url: 'ws://'
    }
  })

  // 日志消息列表
  const messages = ref([])
  let messageIdCounter = 0

  // 统计
  const rxBytes = ref(0)
  const txBytes = ref(0)

  function addMessage(direction, data) {
    const msg = {
      id: ++messageIdCounter,
      direction,
      data,
      timestamp: Date.now()
    }
    messages.value.push(msg)

    if (direction === 'rx') {
      rxBytes.value += data.length
    } else {
      txBytes.value += data.length
    }

    // 限制最大消息条数，避免内存溢出
    const MAX_MESSAGES = 5000
    if (messages.value.length > MAX_MESSAGES) {
      messages.value = messages.value.slice(-MAX_MESSAGES)
    }
  }

  // 串口实例
  const serial = useSerial({
    onData: (data) => addMessage('rx', data),
    onError: (err) => {
      console.error('Serial error:', err)
    },
    onDisconnect: () => {
      // 确保状态同步
    }
  })

  // WebSocket 实例
  const websocket = useWebsocket({
    onData: (data) => addMessage('rx', data),
    onError: (err) => {
      console.error('WebSocket error:', err)
    },
    onDisconnect: () => {
      // 确保状态同步
    }
  })

  // 统一的连接状态
  const status = computed(() => {
    if (connectionType.value === 'serial') {
      return serial.status.value
    }
    return websocket.status.value
  })

  const isConnected = computed(() => status.value === 'connected')
  const isConnecting = computed(() => status.value === 'connecting')

  // 连接
  async function connect() {
    config.value.type = connectionType.value

    if (connectionType.value === 'serial') {
      await serial.connect(config.value.serial)
    } else {
      websocket.connect(config.value.websocket.url)
    }
  }

  // 断开
  async function disconnect() {
    if (connectionType.value === 'serial') {
      await serial.disconnect()
    } else {
      websocket.disconnect()
    }
  }

  // 发送数据
  async function send(data) {
    if (data.length === 0) return

    if (connectionType.value === 'serial') {
      await serial.send(data)
    } else {
      websocket.send(data)
    }
    addMessage('tx', data)
  }

  // 清空日志
  function clearMessages() {
    messages.value = []
    rxBytes.value = 0
    txBytes.value = 0
  }

  return {
    connectionType,
    config,
    status,
    isConnected,
    isConnecting,
    messages,
    rxBytes,
    txBytes,
    serial,
    websocket,
    connect,
    disconnect,
    send,
    clearMessages
  }
}
