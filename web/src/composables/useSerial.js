/**
 * 串口通信封装 (Web Serial API)
 */
import { ref } from 'vue'

export function useSerial(options) {
  const status = ref('disconnected')
  const port = ref(null)
  let reader = null
  let writer = null
  let reading = false

  // 检测浏览器是否支持 Web Serial API
  const isSupported = 'serial' in navigator

  // 请求并选择串口设备
  async function requestPort() {
    if (!isSupported) {
      throw new Error('当前浏览器不支持 Web Serial API，请使用 Chrome 或 Edge 浏览器')
    }
    try {
      const p = await navigator.serial.requestPort()
      return p
    } catch (e) {
      // 用户取消选择
      return null
    }
  }

  // 连接串口
  async function connect(config, targetPort) {
    if (!isSupported) {
      throw new Error('当前浏览器不支持 Web Serial API')
    }

    status.value = 'connecting'

    try {
      const p = targetPort || port.value
      if (!p) {
        const requested = await requestPort()
        if (!requested) {
          status.value = 'disconnected'
          throw new Error('未选择串口设备')
        }
        port.value = requested
      } else {
        port.value = p
      }

      await port.value.open({
        baudRate: config.baudRate,
        dataBits: config.dataBits,
        stopBits: config.stopBits,
        parity: config.parity,
        flowControl: config.flowControl === 'hardware' ? 'hardware' : 'none'
      })

      status.value = 'connected'
      startReading()

      // 监听设备断开
      port.value.addEventListener('disconnect', () => {
        handleDisconnect()
      })
    } catch (e) {
      status.value = 'disconnected'
      throw e
    }
  }

  // 开始读取数据
  async function startReading() {
    if (!port.value || !port.value.readable) return

    reading = true
    const r = port.value.readable.getReader()
    reader = r

    try {
      while (reading && port.value && port.value.readable) {
        const { value, done } = await r.read()
        if (done) break
        if (value && value.length > 0) {
          options.onData(value)
        }
      }
    } catch (e) {
      if (reading && options.onError) {
        options.onError(e)
      }
    } finally {
      try {
        r.releaseLock()
      } catch {
        // ignore
      }
      reader = null
    }
  }

  // 发送数据
  async function send(data) {
    if (!port.value || !port.value.writable || status.value !== 'connected') {
      throw new Error('串口未连接')
    }

    let w = writer
    if (!w) {
      w = port.value.writable.getWriter()
      writer = w
    }

    await w.write(data)
  }

  // 断开连接
  async function disconnect() {
    reading = false

    const r = reader
    if (r) {
      try {
        await r.cancel()
      } catch {
        // ignore
      }
      reader = null
    }

    const w = writer
    if (w) {
      try {
        await w.close()
      } catch {
        // ignore
      }
      writer = null
    }

    if (port.value) {
      try {
        await port.value.close()
      } catch {
        // ignore
      }
      port.value = null
    }

    status.value = 'disconnected'
    if (options.onDisconnect) options.onDisconnect()
  }

  function handleDisconnect() {
    reading = false
    reader = null
    writer = null
    port.value = null
    status.value = 'disconnected'
    if (options.onDisconnect) options.onDisconnect()
  }

  return {
    status,
    port,
    isSupported,
    requestPort,
    connect,
    send,
    disconnect
  }
}
