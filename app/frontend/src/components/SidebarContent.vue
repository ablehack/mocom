<template>
  <div class="sidebar-content">
    <!-- 连接列表（上方，可滚动） -->
    <div class="sidebar-section list-section">
      <div class="section-header">
        <span class="section-title">{{ t('connectionList') }}</span>
        <div class="section-actions">
          <div class="dropdown" ref="dropdownRef">
            <button
              class="btn btn--small btn--quaternary btn--circle"
              @click.stop="showAddMenu = !showAddMenu"
              :title="t('addConnection')"
            >
              <span class="icon icon--16" v-html="addIconRaw"></span>
            </button>
            <div v-if="showAddMenu" class="dropdown__menu">
              <div
                v-for="opt in addMenuOptions"
                :key="opt.key"
                class="dropdown__item"
                @click="handleAddConnection(opt.key)"
              >
                <span class="icon icon--14" v-html="iconForType(opt.key)"></span>
                {{ opt.label }}
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="connection-list">
        <div
          v-for="conn in connections"
          :key="conn.id"
          class="conn-item"
          :class="{ active: conn.id === activeId, [getStatus(conn.id)]: true }"
          @click="$emit('set-active', conn.id)"
        >
          <div class="conn-icon" v-html="iconForType(conn.type)"></div>
          <div class="conn-info">
            <span class="conn-name">{{ conn.name }}</span>
          </div>
          <div class="conn-actions" @click.stop>
            <span
              class="tooltip tooltip--bottom"
              :data-tooltip="getStatus(conn.id) === 'connected' ? t('disconnect') : t('connect')"
            >
              <button
                class="conn-action-btn connect-btn"
                :class="getStatus(conn.id)"
                :disabled="getStatus(conn.id) === 'connecting'"
                @click="handleToggleConnect(conn)"
              >
                <span class="icon icon--18" v-html="getStatus(conn.id) === 'connected' ? disconnectIconRaw : connectIconRaw"></span>
              </button>
            </span>
            <span
              class="tooltip tooltip--bottom"
              :data-tooltip="t('deleteConnection')"
            >
              <button
                class="conn-action-btn delete-btn"
                :disabled="getStatus(conn.id) === 'connected'"
                @click="handleDelete(conn)"
              >
                <span class="icon icon--18" v-html="trashIconRaw"></span>
              </button>
            </span>
          </div>
        </div>
      </div>
    </div>

    <div class="sidebar-divider"></div>

    <!-- 连接配置（下方，固定不滚动） -->
    <div class="sidebar-section config-section">
      <div class="section-header">
        <span class="section-title">{{ t('connectionConfig') }}</span>
      </div>

      <div v-if="activeConnection" class="config-content">
        <div class="config-name-row">
          <input
            :value="activeConnection.name"
            class="input input--small name-input"
            @input="handleRename($event.target.value)"
          />
        </div>

        <SerialConfig
          v-if="activeConnection.type === 'serial'"
          :model-value="currentConfig"
          @update:model-value="handleConfigChange"
        />
        <WebsocketConfig
          v-else-if="activeConnection.type === 'websocket'"
          :model-value="currentConfig"
          @update:model-value="handleConfigChange"
        />
        <TcpConfig
          v-else-if="activeConnection.type === 'tcp'"
          :model-value="currentConfig"
          @update:model-value="handleConfigChange"
        />
        <UdpConfig
          v-else-if="activeConnection.type === 'udp'"
          :model-value="currentConfig"
          @update:model-value="handleConfigChange"
        />
      </div>
    </div>

    <!-- 连接按钮区（底部） -->
    <div class="sidebar-section action-section">
      <div v-if="activeConnection && activeStatus === 'connected'" class="stat-row">
        <span class="stat-label">TX</span>
        <span class="stat-value tx">{{ formatBytesSize(activeTxBytes) }}</span>
      </div>
      <div v-if="activeConnection && activeStatus === 'connected'" class="stat-row">
        <span class="stat-label">RX</span>
        <span class="stat-value rx">{{ formatBytesSize(activeRxBytes) }}</span>
      </div>

      <button
        v-if="activeConnection"
        class="btn btn--block"
        :class="activeStatus === 'connected' ? 'btn--danger' : 'btn--primary'"
        :disabled="activeStatus === 'connecting'"
        @click="handleConnectClick"
      >
        {{ activeStatus === 'connected' ? t('disconnect') : activeStatus === 'connecting' ? t('connecting') : t('connect') }}
      </button>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, onMounted, onBeforeUnmount } from 'vue'
import SerialConfig from './SerialConfig.vue'
import WebsocketConfig from './WebsocketConfig.vue'
import TcpConfig from './TcpConfig.vue'
import UdpConfig from './UdpConfig.vue'
import { formatBytesSize } from '@/utils/format'
import { useI18n } from '@/utils/i18n'

import serialIconRaw from '@/assets/icons/serial.svg?raw'
import websocketIconRaw from '@/assets/icons/websocket.svg?raw'
import tcpIconRaw from '@/assets/icons/tcp.svg?raw'
import udpIconRaw from '@/assets/icons/udp.svg?raw'
import addIconRaw from '@/assets/icons/add.svg?raw'
import connectIconRaw from '@/assets/icons/connect.svg?raw'
import disconnectIconRaw from '@/assets/icons/disconnect.svg?raw'
import trashIconRaw from '@/assets/icons/trash.svg?raw'

const { t } = useI18n()

function iconForType(type) {
  if (type === 'serial') return serialIconRaw
  if (type === 'websocket') return websocketIconRaw
  if (type === 'tcp') return tcpIconRaw
  if (type === 'udp') return udpIconRaw
  return serialIconRaw
}

const props = defineProps({
  connections: { type: Array, required: true },
  activeId: { type: Number, required: true },
  activeConnection: { type: Object, default: null },
  activeStatus: { type: String, default: 'disconnected' },
  activeRxBytes: { type: Number, default: 0 },
  activeTxBytes: { type: Number, default: 0 },
  statusMap: { type: Object, default: () => ({}) }
})

const emit = defineEmits([
  'set-active', 'add-connection', 'delete-connection',
  'rename-connection', 'update-config', 'connect', 'disconnect'
])

const showAddMenu = ref(false)
const dropdownRef = ref(null)

function handleDocumentClick(e) {
  if (dropdownRef.value && !dropdownRef.value.contains(e.target)) {
    showAddMenu.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
})

const currentConfig = computed(() => props.activeConnection?.config || {})

const addMenuOptions = computed(() => [
  { label: t('serial'), key: 'serial' },
  { label: t('websocket'), key: 'websocket' },
  { label: t('tcp'), key: 'tcp' },
  { label: t('udp'), key: 'udp' }
])

function getStatus(id) {
  return props.statusMap[id] || 'disconnected'
}

function handleToggleConnect(conn) {
  const status = getStatus(conn.id)
  if (status === 'connected') emit('disconnect', conn.id)
  else if (status === 'disconnected') emit('connect', conn.id)
}

function handleDelete(conn) {
  emit('delete-connection', conn.id)
}

function handleAddConnection(type) {
  showAddMenu.value = false
  emit('add-connection', type)
}

function handleRename(name) {
  if (props.activeConnection) {
    emit('rename-connection', props.activeConnection.id, name)
  }
}

function handleConfigChange(config) {
  if (props.activeConnection) {
    emit('update-config', props.activeConnection.id, config)
  }
}

function handleConnectClick() {
  if (props.activeStatus === 'connected') emit('disconnect', props.activeId)
  else emit('connect', props.activeId)
}
</script>

<style scoped>
.sidebar-content {
  display: flex;
  flex-direction: column;
  height: 100%;
  background: var(--color-bg-card);
}

.conn-icon :deep(svg) {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.icon--16 { width: 16px; height: 16px; }
.icon--18 { width: 18px; height: 18px; }
.icon--14 { width: 14px; height: 14px; }

.sidebar-section {
  padding: 0 var(--space-3);
}

.sidebar-divider {
  height: 1px;
  background: var(--color-border);
  margin: 6px var(--space-3);
  flex-shrink: 0;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 6px;
  margin-top: 10px;
}

.section-title {
  font-size: var(--font-xs);
  font-weight: 600;
  color: var(--color-text-3);
  text-transform: uppercase;
  letter-spacing: 0.5px;
}

.section-actions {
  display: flex;
  gap: 4px;
}

/* 连接列表 */
.list-section {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-height: 0;
  overflow: hidden;
}

.connection-list {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 2px;
  overflow-y: auto;
  overflow-x: hidden;
  padding-right: 2px;
  min-height: 0;
}

.conn-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 8px 10px;
  border-radius: var(--radius-lg);
  cursor: pointer;
  transition: background 0.15s;
  flex-shrink: 0;
  border: 1px solid transparent;
}

.conn-item:hover {
  background: var(--color-bg-hover);
}

.conn-item.active {
  background: var(--color-primary-soft);
  border-color: var(--color-primary-border);
}

.conn-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  color: var(--color-text-2);
  flex-shrink: 0;
}

.conn-item.active .conn-icon {
  color: var(--color-primary);
}

.conn-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.conn-name {
  font-size: var(--font-md);
  font-weight: 500;
  color: var(--color-text);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  line-height: 1.4;
}

/* 状态指示条 */
.conn-item.connected {
  position: relative;
}

.conn-item.connected::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 18px;
  background: #10b981;
  border-radius: 0 2px 2px 0;
}

.conn-item.connecting::before {
  content: '';
  position: absolute;
  left: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 3px;
  height: 18px;
  background: #f59e0b;
  border-radius: 0 2px 2px 0;
  animation: pulse-bar 1s infinite;
}

@keyframes pulse-bar {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}

/* 连接项操作按钮 */
.conn-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.conn-action-btn {
  width: 28px;
  height: 28px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
  background: transparent;
  color: var(--color-text-2);
  border-radius: var(--radius-sm);
  cursor: pointer;
  opacity: 0.7;
  transition: all var(--transition-fast);
}

.conn-item:hover .conn-action-btn {
  opacity: 1;
}

.conn-action-btn:hover:not(:disabled) {
  background: var(--color-bg-hover);
}

.conn-action-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.conn-action-btn.connect-btn.disconnected:not(:disabled) {
  color: #10b981;
}

.conn-action-btn.connect-btn.connected:not(:disabled) {
  color: #ef4444;
}

.conn-action-btn.delete-btn:not(:disabled) {
  color: var(--color-text-3);
}

.conn-action-btn.delete-btn:hover:not(:disabled) {
  color: #ef4444;
}

/* 配置区 */
.config-section {
  flex-shrink: 0;
  padding-bottom: 8px;
}

.config-content {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.config-name-row {
  margin-bottom: 2px;
}

.name-input {
  width: 100%;
}

/* 操作区 */
.action-section {
  padding-top: 10px;
  padding-bottom: 14px;
  border-top: 1px solid var(--color-border);
  margin-top: auto;
  display: flex;
  flex-direction: column;
  gap: 6px;
  flex-shrink: 0;
}

.stat-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: var(--font-sm);
  padding: 0 4px;
}

.stat-label {
  color: var(--color-text-3);
  font-weight: 500;
}

.stat-value {
  font-family: var(--font-mono);
  font-weight: 600;
}

.stat-value.tx { color: #10b981; }
.stat-value.rx { color: var(--color-primary); }
</style>
