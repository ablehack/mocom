/**
 * 多连接管理
 * 支持多个串口/WebSocket 连接并存，可以切换查看不同连接的数据
 * 支持 IndexedDB 消息持久化、WebSocket 自动重连
 */
import { ref, reactive, computed, watch, nextTick } from 'vue'
import { useSerial } from './useSerial'
import { useWebsocket } from './useWebsocket'
import { loadConfig, saveConfig } from '../utils/storage'
import { getMessages, addMessage, clearMessages as idbClearMessages } from '../utils/idb'

// 数据合并窗口（毫秒）：同方向连续到达的数据在这个时间内会被合并
const COALESCE_WINDOW = 150
// 内存中最大消息数
const MAX_MEMORY_MESSAGES = 5000

function createConnectionItem(id, type, name, config) {
  return {
    id,
    type, // 'serial' | 'websocket'
    name,
    config, // 对应类型的配置对象
    messages: [],
    rxBytes: 0,
    txBytes: 0,
    status: 'disconnected' // 直接存在对象上，响应式可追踪
  }
}

export function useConnections() {
  // 从存储加载连接列表
  const savedConfig = loadConfig()
  const savedConnections = savedConfig.connections || []
  const savedActiveId = savedConfig.activeConnectionId || null

  let nextId = 1
  const connections = ref([])

  // 初始化：从保存的配置创建连接项（不自动连接）
  if (savedConnections.length > 0) {
    for (const sc of savedConnections) {
      connections.value.push(createConnectionItem(nextId++, sc.type, sc.name, sc.config))
    }
  } else {
    // 默认创建一个串口连接
    connections.value.push(
      createConnectionItem(nextId++, 'serial', '串口 1', {
        baudRate: 115200,
        dataBits: 8,
        stopBits: 1,
        parity: 'none',
        flowControl: 'none'
      })
    )
  }

  // 当前活动连接 ID
  const activeId = ref(savedActiveId && connections.value.find(c => c.id === savedActiveId)
    ? savedActiveId
    : connections.value[0]?.id || 1)

  // 每个连接的通信实例 (id -> instance)
  const instances = new Map()
  // 消息合并状态 (id -> { timer, lastDir, lastData, lastTs })
  const coalesceStates = new Map()
  // IDB 写入队列（避免频繁写入）
  const idbWriteQueues = new Map() // id -> array of messages to batch-write
  const idbWriteTimers = new Map() // id -> timeout id

  // 当前活动连接
  const activeConnection = computed(() =>
    connections.value.find(c => c.id === activeId.value) || null
  )

  const activeType = computed(() => activeConnection.value?.type || 'serial')
  const activeConfig = computed(() => activeConnection.value?.config || {})
  const activeMessages = computed(() => activeConnection.value?.messages || [])
  const activeRxBytes = computed(() => activeConnection.value?.rxBytes || 0)
  const activeTxBytes = computed(() => activeConnection.value?.txBytes || 0)
  const activeStatus = computed(() => activeConnection.value?.status || 'disconnected')
  const isActiveConnected = computed(() => activeStatus.value === 'connected')
  // 最近一条接收消息（供自动激活等监听使用）
  const lastRx = ref(null)

  // 保存配置
  function persistConnections() {
    const cfg = loadConfig()
    cfg.connections = connections.value.map(c => ({
      type: c.type,
      name: c.name,
      config: c.config
    }))
    cfg.activeConnectionId = activeId.value
    saveConfig(cfg)
  }

  // 保存连接状态（用于刷新后自动重连）
  function persistConnectionStatus(id, status) {
    const cfg = loadConfig()
    if (!cfg.connectionStates) cfg.connectionStates = {}
    cfg.connectionStates[id] = status
    saveConfig(cfg)
  }

  // ---- IDB 消息持久化 ----

  // 异步写入一条消息到 IDB（带批量合并）
  function writeMessageToIDB(id, msg) {
    let queue = idbWriteQueues.get(id)
    if (!queue) {
      queue = []
      idbWriteQueues.set(id, queue)
    }
    queue.push(msg)

    // 重置批量写入定时器
    if (idbWriteTimers.has(id)) {
      clearTimeout(idbWriteTimers.get(id))
    }
    const timer = setTimeout(() => {
      flushIDBQueue(id)
    }, 500) // 500ms 内的消息合并写入
    idbWriteTimers.set(id, timer)
  }

  // 立即刷新 IDB 写入队列
  async function flushIDBQueue(id) {
    const queue = idbWriteQueues.get(id)
    if (!queue || queue.length === 0) return
    idbWriteQueues.set(id, [])
    idbWriteTimers.delete(id)

    try {
      for (const msg of queue) {
        await addMessage(id, msg.direction, msg.data, msg.timestamp, msg.id)
      }
    } catch (e) {
      console.warn('IDB write failed:', e)
    }
  }

  // 从 IDB 加载历史消息到内存
  async function loadMessagesFromIDB(id) {
    try {
      const msgs = await getMessages(id, 2000)
      const conn = connections.value.find(c => c.id === id)
      if (conn && msgs.length > 0) {
        conn.messages = msgs
        // 重新计算字节统计（粗略估算，IDB 只存数据内容）
        let rx = 0, tx = 0
        for (const m of msgs) {
          if (m.direction === 'rx') rx += m.data.length
          else tx += m.data.length
        }
        conn.rxBytes = rx
        conn.txBytes = tx
      }
    } catch (e) {
      console.warn('Load messages from IDB failed:', e)
    }
  }

  // ---- 连接 CRUD ----

  // 添加连接
  function addConnection(type, name, config) {
    const id = nextId++
    const finalName = name || (type === 'serial' ? `串口 ${id}` : `WS ${id}`)
    const finalConfig = config || (type === 'serial'
      ? { baudRate: 115200, dataBits: 8, stopBits: 1, parity: 'none', flowControl: 'none' }
      : { url: 'ws://localhost:8080' })
    connections.value.push(createConnectionItem(id, type, finalName, finalConfig))
    persistConnections()
    return id
  }

  // 删除连接
  function deleteConnection(id) {
    // 先断开
    disconnect(id)
    // 清除 IDB 数据
    idbClearMessages(id).catch(e => console.warn('Clear IDB messages failed:', e))
    // 清除写入队列
    if (idbWriteTimers.has(id)) {
      clearTimeout(idbWriteTimers.get(id))
      idbWriteTimers.delete(id)
    }
    idbWriteQueues.delete(id)

    const idx = connections.value.findIndex(c => c.id === id)
    if (idx >= 0) {
      connections.value.splice(idx, 1)
      if (activeId.value === id && connections.value.length > 0) {
        activeId.value = connections.value[Math.max(0, idx - 1)].id
      }
      instances.delete(id)
      coalesceStates.delete(id)
      persistConnections()
      // 清除状态记录
      const cfg = loadConfig()
      if (cfg.connectionStates) {
        delete cfg.connectionStates[id]
        saveConfig(cfg)
      }
    }
  }

  // 重命名连接
  function renameConnection(id, name) {
    const conn = connections.value.find(c => c.id === id)
    if (conn) {
      conn.name = name
      persistConnections()
    }
  }

  // 切换活动连接
  function setActive(id) {
    if (connections.value.find(c => c.id === id)) {
      activeId.value = id
      persistConnections()
    }
  }

  // 更新连接配置
  function updateConfig(id, config) {
    const conn = connections.value.find(c => c.id === id)
    if (conn) {
      conn.config = { ...conn.config, ...config }
      persistConnections()
    }
  }

  // 切换连接类型
  function changeType(id, type) {
    const conn = connections.value.find(c => c.id === id)
    if (!conn || conn.type === type) return
    // 先断开
    disconnect(id)
    conn.type = type
    conn.status = 'disconnected'
    conn.config = type === 'serial'
      ? { baudRate: 115200, dataBits: 8, stopBits: 1, parity: 'none', flowControl: 'none' }
      : { url: 'ws://localhost:8080' }
    conn.messages = []
    conn.rxBytes = 0
    conn.txBytes = 0
    persistConnections()
  }

  // 获取或创建通信实例，并绑定 status 到 conn.status
  function getInstance(id) {
    let inst = instances.get(id)
    if (inst) return inst

    const conn = connections.value.find(c => c.id === id)
    if (!conn) return null

    if (conn.type === 'serial') {
      const serial = useSerial({
        onData: (data) => handleData(id, 'rx', data),
        onError: (err) => console.error('Serial error:', err),
        onDisconnect: () => {}
      })
      // 同步状态：监听 serial.status 变化，更新 conn.status
      watch(() => serial.status.value, (val) => {
        conn.status = val
        persistConnectionStatus(id, val)
      })
      inst = serial
    } else {
      const ws = useWebsocket({
        onData: (data) => handleData(id, 'rx', data),
        onError: (err) => console.error('WebSocket error:', err),
        onDisconnect: () => {}
      })
      watch(() => ws.status.value, (val) => {
        conn.status = val
        persistConnectionStatus(id, val)
      })
      inst = ws
    }

    instances.set(id, inst)
    return inst
  }

  // 处理接收到的数据（带合并逻辑）
  function handleData(id, direction, data) {
    const conn = connections.value.find(c => c.id === id)
    if (!conn) return

    // 更新字节统计
    if (direction === 'rx') {
      conn.rxBytes += data.length
    } else {
      conn.txBytes += data.length
    }

    let state = coalesceStates.get(id)
    if (!state) {
      state = { timer: null, lastDir: null, lastData: null, lastTs: 0 }
      coalesceStates.set(id, state)
    }

    const now = Date.now()

    // 如果方向相同且在合并窗口内，合并数据
    if (state.lastDir === direction && (now - state.lastTs) < COALESCE_WINDOW && state.lastData) {
      const merged = new Uint8Array(state.lastData.length + data.length)
      merged.set(state.lastData, 0)
      merged.set(data, state.lastData.length)
      state.lastData = merged
      state.lastTs = now
    } else {
      // 先把之前的消息推入（如果有的话）
      if (state.lastData && state.lastDir) {
        pushMessage(id, state.lastDir, state.lastData, state.lastTs)
      }
      state.lastDir = direction
      state.lastData = data
      state.lastTs = now
    }

    // 设置/重置合并计时器
    if (state.timer) clearTimeout(state.timer)
    state.timer = setTimeout(() => {
      if (state.lastData && state.lastDir) {
        pushMessage(id, state.lastDir, state.lastData, state.lastTs)
        state.lastDir = null
        state.lastData = null
      }
      state.timer = null
    }, COALESCE_WINDOW)
  }

  function pushMessage(id, direction, data, timestamp) {
    const conn = connections.value.find(c => c.id === id)
    if (!conn) return

    const msg = {
      id: timestamp + Math.random(),
      direction,
      data,
      timestamp
    }
    conn.messages.push(msg)

    if (direction === 'rx') {
      lastRx.value = { id, data, timestamp }
    }

    // 限制最大消息数
    if (conn.messages.length > MAX_MEMORY_MESSAGES) {
      conn.messages = conn.messages.slice(-MAX_MEMORY_MESSAGES)
    }

    // 异步写入 IDB
    writeMessageToIDB(id, msg)
  }

  // 连接
  async function connect(id) {
    const targetId = id || activeId.value
    const conn = connections.value.find(c => c.id === targetId)
    if (!conn) throw new Error('连接不存在')

    const inst = getInstance(targetId)
    if (!inst) throw new Error('无法创建通信实例')

    if (conn.type === 'serial') {
      await inst.connect(conn.config)
    } else {
      // WebSocket 连接：connect 返回 Promise，onopen 时 resolve，onclose(未成功) 时 reject
      await inst.connect(conn.config.url)
    }
  }

  // 断开
  async function disconnect(id) {
    const targetId = id || activeId.value
    const inst = instances.get(targetId)
    if (inst) {
      await inst.disconnect()
    }
    const conn = connections.value.find(c => c.id === targetId)
    if (conn) {
      conn.status = 'disconnected'
      persistConnectionStatus(targetId, 'disconnected')
    }
    // 刷新 IDB 队列，确保数据都写入了
    flushIDBQueue(targetId)
  }

  // 发送数据（在当前活动连接上）
  async function send(data) {
    if (data.length === 0) return

    const id = activeId.value
    const conn = activeConnection.value
    if (!conn) throw new Error('连接不存在')
    if (conn.status !== 'connected') throw new Error('未连接')

    const inst = instances.get(id)
    if (!inst) throw new Error('未连接')

    if (conn.type === 'serial') {
      await inst.send(data)
    } else {
      inst.send(data)
    }

    // 发送数据也走合并逻辑
    handleData(id, 'tx', data)
  }

  // 清空当前活动连接的日志
  function clearMessages() {
    const conn = activeConnection.value
    if (conn) {
      conn.messages = []
      conn.rxBytes = 0
      conn.txBytes = 0
      // 同时清除 IDB
      idbClearMessages(conn.id).catch(e => console.warn('Clear IDB failed:', e))
    }
  }

  // ---- 初始化：从 IDB 加载历史消息 + 自动重连 ----

  function init() {
    // 为每个连接加载历史消息
    for (const conn of connections.value) {
      loadMessagesFromIDB(conn.id)
    }

    // 自动重连 WebSocket（延迟执行，等页面就绪）
    nextTick(() => {
      setTimeout(() => {
        const cfg = loadConfig()
        const states = cfg.connectionStates || {}
        for (const conn of connections.value) {
          if (conn.type === 'websocket' && states[conn.id] === 'connected') {
            // 静默尝试重连，失败不报错
            connect(conn.id).catch(() => {
              // 自动重连失败，状态已经是 disconnected 了
            })
          }
        }
      }, 800)
    })
  }

  init()

  return {
    connections,
    activeId,
    activeConnection,
    activeType,
    activeConfig,
    activeMessages,
    activeRxBytes,
    activeTxBytes,
    activeStatus,
    isActiveConnected,
    lastRx,

    addConnection,
    deleteConnection,
    renameConnection,
    setActive,
    updateConfig,
    changeType,

    connect,
    disconnect,
    send,
    clearMessages
  }
}
