/**
 * WebSocket 通信封装
 */
import { ref } from 'vue'

export function useWebsocket(options) {
  const status = ref('disconnected')
  const ws = ref(null)

  function connect(url) {
    if (!url) {
      return Promise.reject(new Error('请输入 WebSocket 地址'))
    }

    status.value = 'connecting'

    return new Promise((resolve, reject) => {
      let settled = false

      try {
        const socket = new WebSocket(url)
        socket.binaryType = 'arraybuffer'

        socket.onopen = () => {
          status.value = 'connected'
          settled = true
          resolve()
        }

        socket.onmessage = (event) => {
          if (event.data instanceof ArrayBuffer) {
            options.onData(new Uint8Array(event.data))
          } else if (typeof event.data === 'string') {
            const encoder = new TextEncoder()
            options.onData(encoder.encode(event.data))
          }
        }

        socket.onerror = () => {
          if (options.onError) options.onError(new Error('WebSocket 连接错误'))
        }

        socket.onclose = () => {
          handleDisconnect()
          // 未成功建立连接就关闭（连接失败），reject 以便上层提示错误
          if (!settled) {
            settled = true
            reject(new Error('WebSocket 连接失败'))
          }
        }

        ws.value = socket
      } catch (e) {
        status.value = 'disconnected'
        reject(e)
      }
    })
  }

  function send(data) {
    if (!ws.value || status.value !== 'connected') {
      throw new Error('WebSocket 未连接')
    }
    ws.value.send(data)
  }

  function sendText(text) {
    if (!ws.value || status.value !== 'connected') {
      throw new Error('WebSocket 未连接')
    }
    ws.value.send(text)
  }

  function disconnect() {
    if (ws.value) {
      try {
        ws.value.close()
      } catch {
        // ignore
      }
      ws.value = null
    }
    status.value = 'disconnected'
  }

  function handleDisconnect() {
    ws.value = null
    status.value = 'disconnected'
    if (options.onDisconnect) options.onDisconnect()
  }

  return {
    status,
    ws,
    connect,
    send,
    sendText,
    disconnect
  }
}
