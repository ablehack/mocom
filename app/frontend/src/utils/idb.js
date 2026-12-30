/**
 * IndexedDB 封装 - 消息持久化
 * 数据库名: mocom_db
 * 对象仓库: messages (按连接存储收发消息)
 */

const DB_NAME = 'mocom_db'
const DB_VERSION = 1
const STORE_MESSAGES = 'messages'

// 每个连接最多保留的消息数
const MAX_MESSAGES_PER_CONN = 50000
// 启动时加载的消息数（最近 N 条）
const LOAD_ON_INIT = 2000

let dbPromise = null

/**
 * 打开/获取数据库实例
 * @returns {Promise<IDBDatabase>}
 */
function openDB() {
  if (dbPromise) return dbPromise

  dbPromise = new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION)

    request.onerror = () => reject(request.error)
    request.onsuccess = () => resolve(request.result)

    request.onupgradeneeded = (event) => {
      const db = event.target.result

      if (!db.objectStoreNames.contains(STORE_MESSAGES)) {
        const store = db.createObjectStore(STORE_MESSAGES, { keyPath: 'id' })
        store.createIndex('connId', 'connId', { unique: false })
        store.createIndex('timestamp', 'timestamp', { unique: false })
        store.createIndex('connId_timestamp', ['connId', 'timestamp'], { unique: false })
      }
    }
  })

  return dbPromise
}

/**
 * Uint8Array 转 base64
 */
function uint8ToBase64(arr) {
  let binary = ''
  for (let i = 0; i < arr.length; i++) {
    binary += String.fromCharCode(arr[i])
  }
  return btoa(binary)
}

/**
 * base64 转 Uint8Array
 */
function base64ToUint8(base64) {
  const binary = atob(base64)
  const arr = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    arr[i] = binary.charCodeAt(i)
  }
  return arr
}

/**
 * 添加一条消息
 * @param {number} connId 连接ID
 * @param {string} direction 'tx' | 'rx'
 * @param {Uint8Array} data 数据
 * @param {number} timestamp 时间戳
 * @param {string|number} id 消息ID（唯一）
 */
export async function addMessage(connId, direction, data, timestamp, id) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MESSAGES, 'readwrite')
    const store = tx.objectStore(STORE_MESSAGES)

    const record = {
      id: String(id),
      connId: Number(connId),
      direction,
      dataBase64: uint8ToBase64(data),
      timestamp: Number(timestamp)
    }

    const request = store.add(record)
    request.onsuccess = () => resolve()
    request.onerror = () => reject(request.error)

    tx.oncomplete = () => {
      // 写入后检查数量，超出则裁剪
      trimMessages(connId)
    }
  })
}

/**
 * 批量添加消息
 * @param {Array} messages 消息数组 [{connId, direction, data, timestamp, id}]
 */
export async function addMessages(messages) {
  if (!messages || messages.length === 0) return
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MESSAGES, 'readwrite')
    const store = tx.objectStore(STORE_MESSAGES)

    for (const msg of messages) {
      const record = {
        id: String(msg.id),
        connId: Number(msg.connId),
        direction: msg.direction,
        dataBase64: uint8ToBase64(msg.data),
        timestamp: Number(msg.timestamp)
      }
      store.add(record)
    }

    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

/**
 * 获取指定连接的最近 N 条消息（按时间升序返回）
 * @param {number} connId 连接ID
 * @param {number} limit 条数，默认 LOAD_ON_INIT
 * @returns {Promise<Array>} 消息数组 [{id, direction, data, timestamp}]
 */
export async function getMessages(connId, limit = LOAD_ON_INIT) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MESSAGES, 'readonly')
    const store = tx.objectStore(STORE_MESSAGES)
    const index = store.index('connId_timestamp')

    // 先获取总数，再取最后 limit 条
    const countRequest = index.count(IDBKeyRange.bound([connId, 0], [connId, Infinity]))
    countRequest.onsuccess = () => {
      const total = countRequest.result
      const offset = Math.max(0, total - limit)

      const results = []
      let count = 0
      const cursorRequest = index.openCursor(
        IDBKeyRange.bound([connId, 0], [connId, Infinity]),
        'next'
      )

      cursorRequest.onsuccess = (event) => {
        const cursor = event.target.result
        if (!cursor) {
          resolve(results.map(r => ({
            id: r.id,
            direction: r.direction,
            data: base64ToUint8(r.dataBase64),
            timestamp: r.timestamp
          })))
          return
        }

        if (count >= offset) {
          results.push(cursor.value)
        }
        count++
        cursor.continue()
      }

      cursorRequest.onerror = () => reject(cursorRequest.error)
    }
    countRequest.onerror = () => reject(countRequest.error)
  })
}

/**
 * 删除指定连接的所有消息
 * @param {number} connId 连接ID
 */
export async function clearMessages(connId) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MESSAGES, 'readwrite')
    const store = tx.objectStore(STORE_MESSAGES)
    const index = store.index('connId')

    const cursorRequest = index.openCursor(IDBKeyRange.only(Number(connId)))
    cursorRequest.onsuccess = (event) => {
      const cursor = event.target.result
      if (cursor) {
        cursor.delete()
        cursor.continue()
      }
    }

    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error)
  })
}

/**
 * 裁剪消息数量到上限
 * @param {number} connId 连接ID
 */
async function trimMessages(connId) {
  try {
    const db = await openDB()
    const tx = db.transaction(STORE_MESSAGES, 'readonly')
    const store = tx.objectStore(STORE_MESSAGES)
    const index = store.index('connId_timestamp')

    const countRequest = index.count(IDBKeyRange.bound([connId, 0], [connId, Infinity]))
    countRequest.onsuccess = async () => {
      const total = countRequest.result
      if (total <= MAX_MESSAGES_PER_CONN) return

      // 删除最旧的 (total - MAX_MESSAGES_PER_CONN) 条
      const excess = total - MAX_MESSAGES_PER_CONN
      const delTx = (await openDB()).transaction(STORE_MESSAGES, 'readwrite')
      const delStore = delTx.objectStore(STORE_MESSAGES)
      const delIndex = delStore.index('connId_timestamp')

      let deleted = 0
      const delCursor = delIndex.openCursor(
        IDBKeyRange.bound([connId, 0], [connId, Infinity]),
        'next'
      )
      delCursor.onsuccess = (event) => {
        const cursor = event.target.result
        if (cursor && deleted < excess) {
          cursor.delete()
          deleted++
          cursor.continue()
        }
      }
    }
  } catch (e) {
    console.warn('trimMessages failed:', e)
  }
}

/**
 * 获取指定连接的消息总数
 * @param {number} connId 连接ID
 * @returns {Promise<number>}
 */
export async function getMessageCount(connId) {
  const db = await openDB()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_MESSAGES, 'readonly')
    const store = tx.objectStore(STORE_MESSAGES)
    const index = store.index('connId')
    const request = index.count(IDBKeyRange.only(Number(connId)))
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error)
  })
}

export { LOAD_ON_INIT, MAX_MESSAGES_PER_CONN }
