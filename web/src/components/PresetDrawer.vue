<template>
  <div class="preset-drawer" :class="{ collapsed: !isOpen }" :style="{ width: drawerWidth + 'px' }">
    <!-- 拖拽手柄 + 展开/收起切换 -->
    <div
      class="drawer-handle"
      @click="toggleOpen"
      @mousedown="handleResizeStart"
      :title="handleTitle"
    >
      <div class="handle-icon" :class="{ rotated: !isOpen }">
        <span class="icon icon--16 handle-icon-svg" v-html="presetIconRaw"></span>
      </div>
      <div class="handle-label" v-if="isOpen">{{ t('presets') }}</div>
      <div class="handle-grip" v-if="isOpen">
        <span class="grip-line"></span>
        <span class="grip-line"></span>
        <span class="grip-line"></span>
      </div>
    </div>

    <!-- 抽屉内容 -->
    <div v-show="isOpen" class="drawer-content">
      <div class="drawer-header">
        <span class="drawer-title">{{ t('presets') }}</span>
        <div class="drawer-header-actions">
          <span class="tooltip" :data-tooltip="t('addPreset')">
            <button class="btn btn--tiny btn--quaternary" @click="handleAddPreset(activeGroupId)">
              <span class="icon icon--14" v-html="addIconRaw"></span>
            </button>
          </span>
          <span class="tooltip" :data-tooltip="t('managePresets')">
            <button class="btn btn--tiny btn--quaternary" @click="showManageModal = true">
              <span class="icon icon--14" v-html="settingsIconRaw"></span>
            </button>
          </span>
        </div>
      </div>

      <div class="drawer-body">
        <!-- 分组标签页 -->
        <div class="preset-tabs">
          <div
            v-for="g in presetGroups"
            :key="g.id"
            class="preset-tab"
            :class="{ active: g.id === activeGroupId }"
            :title="g.name"
            @click="activeGroupId = g.id"
          >
            <span class="preset-tab-name">{{ g.name }}</span>
          </div>
          <button class="preset-tab-add" :title="t('addGroup')" @click="openAddGroup">
            <span class="icon icon--12" v-html="addIconRaw"></span>
          </button>
        </div>

        <div v-if="activeGroupPresets.length === 0" class="empty-presets">
          <span class="icon icon--32 empty-icon-svg" v-html="bookmarkBigIconRaw"></span>
          <p>{{ t('noPresetsHint') }}</p>
          <button class="btn btn--small btn--primary" @click="handleAddPreset(activeGroupId)">
            {{ t('addPreset') }}
          </button>
        </div>
        <div v-else class="preset-list">
          <div
            v-for="preset in activeGroupPresets"
            :key="preset.id"
            class="preset-card"
            @click="handleSendPreset(preset)"
            :class="{ disabled: !connected }"
            :title="connected ? t('clickToSend') : t('pleaseConnect')"
          >
            <div class="preset-card-header">
              <span class="preset-card-name">{{ preset.name }}</span>
              <span class="tag tag--small" :class="preset.mode === 'hex' ? 'tag--info' : 'tag--success'">
                {{ preset.mode.toUpperCase() }}
              </span>
              <button class="preset-gear-btn" :title="t('managePresetCmd')" @click.stop="toggleCardMenu(preset)">
                <span class="icon icon--12" v-html="settingsIconRaw"></span>
              </button>
            </div>
            <div class="preset-card-content">{{ preset.content }}</div>
            <div class="preset-card-footer">
              <div class="preset-card-footer-left">
                <span v-if="preset.lineEnding && preset.lineEnding !== 'none'" class="preset-card-ending">
                  {{ getLineEndingLabel(preset.lineEnding) }}
                </span>
                <span v-if="isTimerEnabled(preset)" class="preset-card-timer">
                  <span class="icon icon--12" v-html="clockIconRaw"></span>
                  {{ formatInterval(preset.timer.interval) }} ×{{ repeatLabel(preset.timer.repeat) }}
                </span>
                <span v-if="isAutoEnabled(preset)" class="preset-card-auto">
                  <span class="icon icon--12" v-html="zapIconRaw"></span>
                  {{ autoLabel(preset) }}
                </span>
              </div>
              <div class="preset-card-actions">
                <button
                  class="preset-action-btn"
                  :class="{ active: isTimerEnabled(preset), open: timerPopoverId === preset.id }"
                  :title="isTimerEnabled(preset) ? t('stopTimer') : t('startTimer')"
                  @click.stop="handleClockClick(preset)"
                >
                  <span class="icon icon--12" v-html="clockIconRaw"></span>
                </button>
                <button
                  class="preset-action-btn preset-auto-btn"
                  :class="{ active: isAutoEnabled(preset), open: autoPopoverId === preset.id }"
                  :title="isAutoEnabled(preset) ? t('autoDisable') : t('autoEnable')"
                  @click.stop="handleAutoClick(preset)"
                >
                  <span class="icon icon--12" v-html="zapIconRaw"></span>
                </button>
              </div>
            </div>
            <div v-if="cardMenuId === preset.id" class="preset-card-menu" @click.stop>
              <button class="preset-card-menu-item" @click="handleEditPreset(preset)">
                <span class="icon icon--12" v-html="editIconRaw"></span>
                {{ t('editPreset') }}
              </button>
              <button class="preset-card-menu-item preset-card-menu-item--danger" @click="handleDeletePreset(preset)">
                <span class="icon icon--12" v-html="trashIconRaw"></span>
                {{ t('deletePreset') }}
              </button>
            </div>
            <div v-if="timerPopoverId === preset.id" class="timer-popover" @click.stop>
              <div class="timer-popover-fields">
                <div class="timer-popover-field">
                  <label class="timer-popover-label">{{ t('repeatCount') }}</label>
                  <input
                    type="number"
                    class="input input--small"
                    min="0"
                    step="1"
                    v-model.number="timerDraft.repeat"
                  />
                </div>
                <div class="timer-popover-field">
                  <label class="timer-popover-label">{{ t('intervalMs') }}</label>
                  <input
                    type="number"
                    class="input input--small"
                    min="100"
                    step="100"
                    v-model.number="timerDraft.interval"
                  />
                </div>
              </div>
              <div class="timer-popover-hint">{{ t('repeatHint') }}</div>
              <button class="btn btn--small btn--primary btn--block" @click="handleStartTimer(preset)">
                {{ t('startLoop') }}
              </button>
            </div>
            <div v-if="autoPopoverId === preset.id" class="timer-popover auto-popover" @click.stop>
              <label class="auto-regex">
                <input type="checkbox" v-model="autoDraft.regex" />
                <span>{{ t('useRegex') }}</span>
              </label>
              <textarea
                v-model="autoDraft.patternsText"
                class="textarea auto-patterns"
                :placeholder="t('autoPatternsPlaceholder')"
                rows="3"
              ></textarea>
              <div class="auto-popover-hint">{{ t('autoPatternsHint') }}</div>
              <button class="btn btn--small btn--primary btn--block" @click="handleStartAuto(preset)">
                {{ t('startAuto') }}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 管理弹窗 -->
    <div v-if="showManageModal" class="modal-overlay" @click.self="showManageModal = false">
      <div class="modal" style="width: 520px; max-width: 90vw">
        <div class="modal__header">
          <h3 class="modal__title">{{ t('managePresets') }}</h3>
          <button class="modal__close" @click="showManageModal = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal__body">
          <div class="preset-modal">
            <div class="preset-modal-toolbar">
              <div class="preset-modal-toolbar-left">
                <button class="btn btn--small btn--primary" @click="openAddGroup">
                  <span class="icon icon--14" v-html="addIconRaw"></span>
                  {{ t('addGroup') }}
                </button>
              </div>
              <div class="preset-modal-actions">
                <button class="btn btn--small" @click="handleExportClick">
                  <span class="icon icon--14" v-html="exportIconRaw"></span>
                  {{ t('export') }}
                </button>
                <button class="btn btn--small" @click="triggerImport">
                  <span class="icon icon--14" v-html="importIconRaw"></span>
                  {{ t('import') }}
                </button>
              </div>
            </div>

            <input
              ref="importInputRef"
              type="file"
              accept=".json,application/json"
              style="display: none"
              @change="handleImportFile"
            />

            <div
              class="import-dropzone"
              :class="{ 'drag-over': isDragOver }"
              @dragover.prevent="isDragOver = true"
              @dragleave.prevent="isDragOver = false"
              @drop.prevent="handleDropFile"
            >
              <span class="icon icon--16" v-html="importIconRaw"></span>
              <span>{{ t('dragImportHint') }}</span>
            </div>

            <div class="group-manage-list">
              <div
                v-for="(g, gi) in presetGroups"
                :key="g.id"
                class="group-manage-row"
                :class="{ 'drag-over': groupDropTarget === gi, 'dragging': groupDragIndex === gi }"
                @dragover.prevent="groupDropTarget = gi"
                @dragleave="handleGroupDragLeave(gi)"
                @drop.prevent="handleGroupDrop(gi)"
              >
                <span
                  class="preset-drag-handle"
                  draggable="true"
                  :title="t('dragToSort')"
                  @dragstart="handleGroupDragStart(gi, $event)"
                  @dragend="groupDragIndex = null; groupDropTarget = null"
                >
                  <span class="icon icon--14" v-html="gripIconRaw"></span>
                </span>
                <span class="group-manage-name">{{ g.name }}</span>
                <span v-if="g.default" class="tag tag--small tag--warning">{{ t('defaultTag') }}</span>
                <span class="group-manage-count">{{ groupPresets(g.id).length }}</span>
                <div class="group-manage-actions">
                  <div class="btn-group">
                    <button class="btn btn--tiny" :title="t('renameGroup')" @click="openRenameGroup(g)">
                      <span class="icon icon--12" v-html="editIconRaw"></span>
                    </button>
                    <button class="btn btn--tiny" :title="t('deleteGroup')" :disabled="g.default" @click="handleDeleteGroup(g)">
                      <span class="icon icon--12" v-html="trashIconRaw"></span>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 分组命名弹窗 -->
    <div v-if="showGroupNameModal" class="modal-overlay" @click.self="showGroupNameModal = false">
      <div class="modal" style="width: 400px; max-width: 90vw">
        <div class="modal__header">
          <h3 class="modal__title">{{ groupNameTargetId == null ? t('addGroup') : t('renameGroup') }}</h3>
          <button class="modal__close" @click="showGroupNameModal = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal__body">
          <div class="form-item">
            <label class="form-item__label">{{ t('groupName') }}</label>
            <input
              v-model="groupNameDraft"
              class="input"
              :placeholder="t('groupNamePlaceholder')"
              @keyup.enter="saveGroup"
            />
          </div>
        </div>
        <div class="modal__footer">
          <button class="btn" @click="showGroupNameModal = false">{{ t('cancel') }}</button>
          <button class="btn btn--primary" @click="saveGroup">{{ t('ok') }}</button>
        </div>
      </div>
    </div>

    <!-- 导出分组选择弹窗 -->
    <div v-if="showExportModal" class="modal-overlay" @click.self="showExportModal = false">
      <div class="modal" style="width: 420px; max-width: 90vw">
        <div class="modal__header">
          <h3 class="modal__title">{{ t('exportGroupsTitle') }}</h3>
          <button class="modal__close" @click="showExportModal = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal__body">
          <div class="group-select-list">
            <div v-for="g in exportGroupsList" :key="g.id" class="group-select-item">
              <label class="group-select-label">
                <input type="checkbox" :value="g.id" v-model="exportSelection" />
                <span class="group-select-name">{{ g.name }}</span>
                <span class="group-select-count">{{ g.presets.length }}</span>
              </label>
            </div>
          </div>
        </div>
        <div class="modal__footer">
          <button class="btn" @click="selectAllExport">{{ t('selectAll') }}</button>
          <button class="btn" @click="clearExport">{{ t('clearSelection') }}</button>
          <div class="modal__footer-spacer"></div>
          <button class="btn" @click="showExportModal = false">{{ t('cancel') }}</button>
          <button class="btn btn--primary" @click="doExportSelected">{{ t('exportSelected') }}</button>
        </div>
      </div>
    </div>

    <!-- 导入分组选择弹窗 -->
    <div v-if="showImportModal" class="modal-overlay" @click.self="showImportModal = false">
      <div class="modal" style="width: 420px; max-width: 90vw">
        <div class="modal__header">
          <h3 class="modal__title">{{ t('importGroupsTitle') }}</h3>
          <button class="modal__close" @click="showImportModal = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal__body">
          <div class="group-select-list">
            <div v-for="(g, i) in importGroupsData" :key="i" class="group-select-item">
              <label class="group-select-label">
                <input type="checkbox" :value="i" v-model="importSelection" />
                <span class="group-select-name">{{ g.name }}</span>
                <span class="group-select-count">{{ g.presets.length }}</span>
              </label>
            </div>
          </div>
        </div>
        <div class="modal__footer">
          <button class="btn" @click="selectAllImport">{{ t('selectAll') }}</button>
          <button class="btn" @click="clearImport">{{ t('clearSelection') }}</button>
          <div class="modal__footer-spacer"></div>
          <button class="btn" @click="showImportModal = false">{{ t('cancel') }}</button>
          <button class="btn btn--primary" @click="doImportSelected">{{ t('importSelected') }}</button>
        </div>
      </div>
    </div>

    <!-- 编辑弹窗 -->
    <div v-if="showEditModal" class="modal-overlay" @click.self="showEditModal = false">
      <div class="modal" style="width: 480px; max-width: 90vw">
        <div class="modal__header">
          <h3 class="modal__title">{{ editingPreset.id ? t('editPreset') : t('addPreset') }}</h3>
          <button class="modal__close" @click="showEditModal = false">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal__body">
          <div class="preset-edit-form">
            <div class="form-item">
              <label class="form-item__label">{{ t('presetName') }}</label>
              <input
                v-model="editingPreset.name"
                class="input"
                :placeholder="t('presetNamePlaceholder')"
              />
            </div>
            <div class="form-item">
              <label class="form-item__label">{{ t('presetGroup') }}</label>
              <select v-model="editingPreset.groupId" class="select" style="width: 200px">
                <option v-for="g in presetGroups" :key="g.id" :value="g.id">{{ g.name }}</option>
              </select>
            </div>
            <div class="form-item">
              <label class="form-item__label">{{ t('sendMode') }}</label>
              <div class="segmented">
                <input type="radio" id="edit-ascii" :value="'ascii'" v-model="editingPreset.mode" />
                <label for="edit-ascii">ASCII</label>
                <input type="radio" id="edit-hex" :value="'hex'" v-model="editingPreset.mode" />
                <label for="edit-hex">HEX</label>
              </div>
            </div>
            <div class="form-item">
              <label class="form-item__label">{{ t('lineEnding') }}</label>
              <select v-model="editingPreset.lineEnding" class="select" style="width: 160px">
                <option v-for="opt in lineEndingOptions" :key="opt.value" :value="opt.value">
                  {{ opt.label }}
                </option>
              </select>
            </div>
            <div class="form-item">
              <label class="form-item__label">{{ t('presetContent') }}</label>
              <textarea
                v-model="editingPreset.content"
                class="textarea"
                :placeholder="editingPreset.mode === 'hex' ? t('sendPlaceholderHex') : t('sendPlaceholderAscii')"
                style="min-height: 120px"
              ></textarea>
            </div>
            <div class="form-item timer-form">
              <label class="timer-checkbox">
                <input type="checkbox" v-model="editingPreset.timer.enabled" />
                <span>{{ t('enableTimerLoop') }}</span>
              </label>
              <div v-if="editingPreset.timer.enabled" class="timer-form-fields">
                <div class="form-item">
                  <label class="form-item__label">{{ t('intervalMs') }}</label>
                  <input type="number" class="input" min="100" step="100" v-model="intervalMs" />
                </div>
                <div class="form-item">
                  <label class="form-item__label">{{ t('repeatCount') }}</label>
                  <input type="number" class="input" min="0" step="1" v-model.number="editingPreset.timer.repeat" />
                </div>
              </div>
              <div v-if="editingPreset.timer.enabled" class="timer-form-hint">{{ t('repeatHint') }}</div>
            </div>
          </div>
        </div>
        <div class="modal__footer">
          <button class="btn" @click="showEditModal = false">{{ t('cancel') }}</button>
          <button class="btn btn--primary" @click="handleSavePreset">{{ t('ok') }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, watch, onMounted, onBeforeUnmount, computed } from 'vue'
import { isValidHex } from '@/utils/hex'
import { getLineEndingLabel } from '@/utils/lineEnding'
import { useI18n } from '@/utils/i18n'
import { loadConfig, saveConfig } from '@/utils/storage'
import { useMessage } from '@/composables/useMessage'
import { useDialog } from '@/composables/useDialog'

import presetIconRaw from '@/assets/icons/bookmark.svg?raw'
import bookmarkBigIconRaw from '@/assets/icons/bookmark.svg?raw'
import settingsIconRaw from '@/assets/icons/settings.svg?raw'
import addIconRaw from '@/assets/icons/add.svg?raw'
import trashIconRaw from '@/assets/icons/trash.svg?raw'
import editIconRaw from '@/assets/icons/edit.svg?raw'
import gripIconRaw from '@/assets/icons/drag-handle.svg?raw'
import importIconRaw from '@/assets/icons/import.svg?raw'
import exportIconRaw from '@/assets/icons/export.svg?raw'
import clockIconRaw from '@/assets/icons/clock.svg?raw'
import zapIconRaw from '@/assets/icons/zap.svg?raw'

const { t } = useI18n()
const message = useMessage()
const dialog = useDialog()

const props = defineProps({
  presets: { type: Array, default: () => [] },
  presetGroups: { type: Array, default: () => [] },
  connected: { type: Boolean, default: false }
})

const emit = defineEmits(['send', 'update:presets', 'update:presetGroups'])

// ===== 抽屉状态 =====
const savedConfig = loadConfig()
const isOpen = ref(savedConfig.presetDrawerOpen !== false)
const drawerWidth = ref(savedConfig.presetDrawerWidth || 260)

const MIN_WIDTH = 200
const MAX_WIDTH = 500

const handleTitle = computed(() => {
  if (!isOpen.value) return t('clickToExpand')
  return t('clickToCollapse') + ' / ' + t('dragToResizeWidth')
})

function persistDrawerState() {
  const cfg = loadConfig()
  cfg.presetDrawerOpen = isOpen.value
  cfg.presetDrawerWidth = drawerWidth.value
  saveConfig(cfg)
}

watch(isOpen, persistDrawerState)
watch(drawerWidth, persistDrawerState)

let clickedWhileResizing = false

function toggleOpen(e) {
  if (clickedWhileResizing) {
    clickedWhileResizing = false
    return
  }
  isOpen.value = !isOpen.value
}

// ===== 拖拽调整宽度 =====
let isResizing = false
let startX = 0
let startWidth = 0
let hasMoved = false
let docMouseMoveHandler = null
let docMouseUpHandler = null

function handleResizeStart(e) {
  if (!isOpen.value) return
  e.preventDefault()
  isResizing = true
  hasMoved = false
  startX = e.clientX
  startWidth = drawerWidth.value

  docMouseMoveHandler = (ev) => {
    if (!isResizing) return
    const delta = startX - ev.clientX
    if (Math.abs(delta) > 3) hasMoved = true
    let newWidth = startWidth + delta
    newWidth = Math.max(MIN_WIDTH, Math.min(MAX_WIDTH, newWidth))
    drawerWidth.value = newWidth
  }

  docMouseUpHandler = () => {
    isResizing = false
    if (hasMoved) clickedWhileResizing = true
    document.removeEventListener('mousemove', docMouseMoveHandler)
    document.removeEventListener('mouseup', docMouseUpHandler)
    docMouseMoveHandler = null
    docMouseUpHandler = null
    document.body.style.cursor = ''
    document.body.style.userSelect = ''
  }

  document.addEventListener('mousemove', docMouseMoveHandler)
  document.addEventListener('mouseup', docMouseUpHandler)
  document.body.style.cursor = 'ew-resize'
  document.body.style.userSelect = 'none'
}

onMounted(() => {
  document.addEventListener('click', handleDocumentClick)
})

onBeforeUnmount(() => {
  document.removeEventListener('click', handleDocumentClick)
  if (docMouseMoveHandler) {
    document.removeEventListener('mousemove', docMouseMoveHandler)
    document.removeEventListener('mouseup', docMouseUpHandler)
  }
})

// ===== 换行符选项 =====
const lineEndingOptions = [
  { label: getLineEndingLabel('none'), value: 'none' },
  { label: getLineEndingLabel('lf'), value: 'lf' },
  { label: getLineEndingLabel('cr'), value: 'cr' },
  { label: getLineEndingLabel('crlf'), value: 'crlf' }
]

// ===== 分组辅助 =====
let idSeq = 0
function genId() {
  idSeq += 1
  return 'p' + Date.now().toString(36) + '-' + idSeq.toString(36) + '-' + Math.random().toString(36).slice(2, 6)
}

function groupPresets(groupId) {
  return props.presets.filter(p => p.groupId === groupId)
}

const defaultGroupId = computed(() => {
  const dg = props.presetGroups.find(g => g.default) || props.presetGroups[0]
  return dg ? dg.id : null
})

// 当前激活的标签页（分组）
const activeGroupId = ref(null)
watch(
  () => props.presetGroups.map(g => g.id).join('|'),
  () => {
    const ids = props.presetGroups.map(g => g.id)
    if (ids.length && !ids.includes(activeGroupId.value)) {
      activeGroupId.value = ids[0]
    } else if (!ids.length) {
      activeGroupId.value = null
    }
  },
  { immediate: true }
)

const activeGroupPresets = computed(() => {
  if (!activeGroupId.value) return []
  return props.presets.filter(p => p.groupId === activeGroupId.value)
})

function uniqueGroupName(name, groups, excludeId = null) {
  const existing = new Set(groups.filter(g => g.id !== excludeId).map(g => g.name))
  if (!existing.has(name)) return name
  let i = 2
  while (existing.has(`${name} (${i})`)) i++
  return `${name} (${i})`
}

// ===== 预设功能 =====
const showManageModal = ref(false)
const showEditModal = ref(false)
const showGroupNameModal = ref(false)
const showExportModal = ref(false)
const showImportModal = ref(false)

// 拖拽上传（文件）
const isDragOver = ref(false)
const importInputRef = ref(null)

// 分组排序拖拽
const groupDragIndex = ref(null)
const groupDropTarget = ref(null)

const defaultEditingPreset = () => ({
  id: null,
  groupId: null,
  name: '',
  mode: 'ascii',
  lineEnding: 'none',
  content: '',
  timer: { enabled: false, interval: 1000, repeat: 0 },
  auto: { enabled: false, regex: false, patterns: [] }
})

const editingPreset = reactive(defaultEditingPreset())

// 分组命名草稿
const groupNameDraft = ref('')
const groupNameTargetId = ref(null)

function openAddGroup() {
  groupNameDraft.value = ''
  groupNameTargetId.value = null
  showGroupNameModal.value = true
}

function openRenameGroup(grp) {
  groupNameDraft.value = grp.name
  groupNameTargetId.value = grp.id
  showGroupNameModal.value = true
}

function saveGroup() {
  const name = groupNameDraft.value.trim()
  if (!name) {
    message.warning(t('groupNameRequired'))
    return
  }
  if (groupNameTargetId.value == null) {
    const id = genId()
    emit('update:presetGroups', [
      ...props.presetGroups,
      { id, name: uniqueGroupName(name, props.presetGroups) }
    ])
    activeGroupId.value = id
  } else {
    emit('update:presetGroups', props.presetGroups.map(g =>
      g.id === groupNameTargetId.value
        ? { ...g, name: uniqueGroupName(name, props.presetGroups, g.id) }
        : g
    ))
  }
  showGroupNameModal.value = false
  message.success(t('groupSaved'))
}

function handleDeleteGroup(grp) {
  if (grp.default) return
  dialog.warning({
    title: t('confirmDeleteGroup'),
    content: t('confirmDeleteGroupDesc'),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: () => {
      const targetId = defaultGroupId.value
      emit('update:presetGroups', props.presetGroups.filter(g => g.id !== grp.id))
      emit('update:presets', props.presets.map(p =>
        p.groupId === grp.id ? { ...p, groupId: targetId } : p
      ))
      message.success(t('groupDeleted'))
    }
  })
}

// ===== 定时循环相关 =====
function isTimerEnabled(preset) {
  return !!(preset.timer && preset.timer.enabled)
}

function formatInterval(ms) {
  const n = Math.round(Number(ms) || 1000)
  if (n < 1000) return `${n}ms`
  const sec = n / 1000
  if (sec < 60) return `${sec}s`
  if (n % 60000 === 0) return `${n / 60000}m`
  return `${sec}s`
}

function repeatLabel(n) {
  const num = Number(n) || 0
  return num <= 0 ? '∞' : String(num)
}

// 编辑表单里的间隔（毫秒）
const intervalMs = computed({
  get: () => Math.max(100, Number(editingPreset.timer.interval) || 1000),
  set: (v) => {
    editingPreset.timer.interval = Math.max(100, Math.round(Number(v)) || 1000)
  }
})

// 定时弹层（点击时钟图标弹出的循环设置）
const timerPopoverId = ref(null)
const timerDraft = reactive({ repeat: 0, interval: 1000 })

function setTimerEnabled(presetId, enabled, interval, repeat) {
  const newPresets = props.presets.map(p => {
    if (p.id !== presetId) return p
    const cur = p.timer || { enabled: false, interval: 1000, repeat: 0 }
    return {
      ...p,
      timer: {
        ...cur,
        enabled,
        interval: interval != null ? interval : cur.interval,
        repeat: repeat != null ? repeat : cur.repeat
      }
    }
  })
  emit('update:presets', newPresets)
}

function handleClockClick(preset) {
  if (isTimerEnabled(preset)) {
    setTimerEnabled(preset.id, false)
    timerPopoverId.value = null
    return
  }
  if (timerPopoverId.value === preset.id) {
    timerPopoverId.value = null
    return
  }
  const t = preset.timer || {}
  timerDraft.repeat = Math.max(0, Number(t.repeat) || 0)
  timerDraft.interval = Math.max(100, Number(t.interval) || 1000)
  timerPopoverId.value = preset.id
}

function handleStartTimer(preset) {
  const interval = Math.max(100, Math.round(Number(timerDraft.interval)) || 1000)
  const repeat = Math.max(0, Number(timerDraft.repeat) || 0)
  setTimerEnabled(preset.id, true, interval, repeat)
  timerPopoverId.value = null
}

function handleDocumentClick() {
  timerPopoverId.value = null
  autoPopoverId.value = null
  cardMenuId.value = null
}

// 自动激活弹层（点击闪电图标弹出的触发设置）
const autoPopoverId = ref(null)
const autoDraft = reactive({ regex: false, patternsText: '' })

function isAutoEnabled(preset) {
  return !!(preset.auto && preset.auto.enabled)
}

function autoLabel(preset) {
  const a = preset.auto
  return String(a && Array.isArray(a.patterns) ? a.patterns.length : 0)
}

function setAutoEnabled(presetId, enabled, auto) {
  const newPresets = props.presets.map(p => {
    if (p.id !== presetId) return p
    const cur = p.auto || { enabled: false, regex: false, patterns: [] }
    return { ...p, auto: { ...cur, ...auto, enabled } }
  })
  emit('update:presets', newPresets)
}

function handleAutoClick(preset) {
  if (isAutoEnabled(preset)) {
    setAutoEnabled(preset.id, false, preset.auto)
    autoPopoverId.value = null
    return
  }
  if (autoPopoverId.value === preset.id) {
    autoPopoverId.value = null
    return
  }
  const a = preset.auto || {}
  autoDraft.regex = !!a.regex
  autoDraft.patternsText = Array.isArray(a.patterns) ? a.patterns.join('\n') : ''
  autoPopoverId.value = preset.id
}

function handleStartAuto(preset) {
  const patterns = autoDraft.patternsText.split('\n').map(s => s.trim()).filter(Boolean)
  if (patterns.length === 0) {
    message.warning(t('autoNoPatterns'))
    return
  }
  setAutoEnabled(preset.id, true, { regex: !!autoDraft.regex, patterns })
  autoPopoverId.value = null
}

// 卡片齿轮菜单
const cardMenuId = ref(null)

function toggleCardMenu(preset) {
  cardMenuId.value = cardMenuId.value === preset.id ? null : preset.id
}

function handleSendPreset(preset) {
  if (!props.connected) {
    message.warning(t('pleaseConnect'))
    return
  }
  emit('send', preset)
}

function handleAddPreset(groupId = null) {
  Object.assign(editingPreset, defaultEditingPreset(), { groupId: groupId || defaultGroupId.value })
  showEditModal.value = true
}

function handleEditPreset(preset) {
  cardMenuId.value = null
  Object.assign(editingPreset, { ...preset, groupId: preset.groupId || defaultGroupId.value })
  showEditModal.value = true
}

function handleSavePreset() {
  if (!editingPreset.name.trim()) {
    message.warning(t('presetNameRequired'))
    return
  }
  if (!editingPreset.content.trim()) {
    message.warning(t('presetContentRequired'))
    return
  }
  if (editingPreset.mode === 'hex' && !isValidHex(editingPreset.content)) {
    message.error(t('invalidHex'))
    return
  }

  const data = { ...editingPreset, groupId: editingPreset.groupId || defaultGroupId.value }
  const newPresets = [...props.presets]
  if (data.id) {
    const idx = newPresets.findIndex(p => p.id === data.id)
    if (idx >= 0) newPresets[idx] = data
  } else {
    newPresets.push({ ...data, id: Date.now() })
  }
  emit('update:presets', newPresets)
  if (data.groupId && data.groupId !== activeGroupId.value) {
    activeGroupId.value = data.groupId
  }
  showEditModal.value = false
  message.success(t('presetSaved'))
}

function handleDeletePreset(preset) {
  cardMenuId.value = null
  dialog.warning({
    title: t('confirmDeletePreset'),
    content: t('confirmDeletePresetDesc'),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: () => {
      emit('update:presets', props.presets.filter(p => p.id !== preset.id))
      message.success(t('presetDeleted'))
    }
  })
}

// ===== 分组排序拖拽 =====

function handleGroupDragStart(index, e) {
  groupDragIndex.value = index
  e.dataTransfer.effectAllowed = 'move'
  e.dataTransfer.setData('text/plain', String(index))
}

function handleGroupDragLeave(index) {
  if (groupDropTarget.value === index) groupDropTarget.value = null
}

function handleGroupDrop(targetIndex) {
  const from = groupDragIndex.value
  groupDragIndex.value = null
  groupDropTarget.value = null
  if (from === null || from === targetIndex) return
  const newGroups = [...props.presetGroups]
  const [item] = newGroups.splice(from, 1)
  newGroups.splice(targetIndex, 0, item)
  emit('update:presetGroups', newGroups)
}

// ===== 导入导出 =====

function serializePreset(p) {
  return {
    name: p.name,
    mode: p.mode,
    lineEnding: p.lineEnding || 'none',
    content: p.content,
    timer: p.timer || { enabled: false, interval: 1000, repeat: 0 },
    auto: p.auto || { enabled: false, regex: false, patterns: [] }
  }
}

function deserializePreset(p, groupId) {
  return {
    id: genId(),
    groupId: groupId || null,
    name: p.name,
    mode: p.mode === 'hex' ? 'hex' : 'ascii',
    lineEnding: p.lineEnding || 'none',
    content: p.content,
    timer: {
      enabled: !!(p.timer && p.timer.enabled),
      interval: Math.max(100, Number(p.timer?.interval) || 1000),
      repeat: Math.max(0, Number(p.timer?.repeat) || 0)
    },
    auto: {
      enabled: !!(p.auto && p.auto.enabled),
      regex: !!(p.auto && p.auto.regex),
      patterns: Array.isArray(p.auto?.patterns) ? p.auto.patterns : []
    }
  }
}

// 可供导出的分组
function buildExportGroups() {
  return props.presetGroups
    .map(g => ({ id: g.id, name: g.name, presets: props.presets.filter(p => p.groupId === g.id) }))
    .filter(g => g.presets.length > 0)
}

const exportGroupsList = computed(() => buildExportGroups())
const exportSelection = ref([])

function handleExportClick() {
  if (exportGroupsList.value.length === 0) {
    message.warning(t('noGroupsToExport'))
    return
  }
  exportSelection.value = exportGroupsList.value.map(g => g.id)
  showExportModal.value = true
}

function selectAllExport() { exportSelection.value = exportGroupsList.value.map(g => g.id) }
function clearExport() { exportSelection.value = [] }

function doExportSelected() {
  const selected = exportGroupsList.value.filter(g => exportSelection.value.includes(g.id))
  if (selected.length === 0) {
    message.warning(t('noGroupsToExport'))
    return
  }
  const exportData = {
    version: 2,
    groups: selected.map(g => ({
      name: g.name,
      presets: g.presets.map(serializePreset)
    }))
  }
  const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'mocom_presets.json'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
  showExportModal.value = false
  message.success(t('groupsExported', { n: selected.length }))
}

function triggerImport() {
  importInputRef.value?.click()
}

// 处理 file input 选择的文件
function handleImportFile(e) {
  const file = e.target.files?.[0]
  e.target.value = ''
  if (file) processImportFile(file)
}

// 处理拖拽上传的文件
function handleDropFile(e) {
  isDragOver.value = false
  const file = e.dataTransfer?.files?.[0]
  if (file) processImportFile(file)
}

// 读取文件内容
function processImportFile(file) {
  const reader = new FileReader()
  reader.onload = (ev) => { applyPresetsJSON(ev.target.result) }
  reader.onerror = () => { message.error(t('importFailed')) }
  reader.readAsText(file)
}

// 解析文本为分组列表；旧的 v1 格式（presets 平铺）归入默认分组
function parseImportData(data) {
  if (Array.isArray(data.groups)) {
    return data.groups
      .map(g => ({
        name: (g.name || '').trim() || t('untitledGroup'),
        presets: Array.isArray(g.presets) ? g.presets.filter(p => p.name && p.content) : []
      }))
      .filter(g => g.presets.length > 0)
  }
  if (Array.isArray(data.presets)) {
    return data.presets.filter(p => p.name && p.content)
  }
  throw new Error(t('invalidPresetFile'))
}

const importGroupsData = ref([])
const importSelection = ref([])

// 公共导入逻辑：解析 JSON 文本；多分组时弹出分组选择，平铺预设（v1）直接并入默认分组
function applyPresetsJSON(text) {
  try {
    const data = JSON.parse(text)
    if (Array.isArray(data.groups)) {
      const groups = parseImportData(data)
      if (groups.length === 0) {
        message.warning(t('noValidPresets'))
        return
      }
      importGroupsData.value = groups
      importSelection.value = groups.map((g, i) => i)
      showImportModal.value = true
      return
    }

    const presets = parseImportData(data)
    if (presets.length === 0) {
      message.warning(t('noValidPresets'))
      return
    }
    const targetId = defaultGroupId.value
    const imported = presets.map(p => deserializePreset(p, targetId))
    emit('update:presets', [...props.presets, ...imported])
    message.success(t('presetsImported', { n: imported.length }))
  } catch (err) {
    message.error(err.message || t('invalidPresetFile'))
  }
}

function selectAllImport() { importSelection.value = importGroupsData.value.map((g, i) => i) }
function clearImport() { importSelection.value = [] }

function doImportSelected() {
  const selected = importGroupsData.value.filter((g, i) => importSelection.value.includes(i))
  if (selected.length === 0) {
    message.warning(t('noValidPresets'))
    return
  }

  let newGroups = [...props.presetGroups]
  const newPresets = [...props.presets]
  let lastGroupId = null
  for (const g of selected) {
    const id = genId()
    const name = uniqueGroupName(g.name, newGroups)
    newGroups = newGroups.concat({ id, name })
    newPresets.push(...g.presets.map(p => deserializePreset(p, id)))
    lastGroupId = id
  }

  emit('update:presetGroups', newGroups)
  emit('update:presets', newPresets)
  if (lastGroupId) activeGroupId.value = lastGroupId
  showImportModal.value = false
  message.success(t('groupsImported', { n: selected.length }))
}
</script>

<style scoped>
.preset-drawer {
  flex-shrink: 0;
  background: var(--color-bg-card);
  border-left: 1px solid var(--color-border);
  display: flex;
  position: relative;
  overflow: hidden;
  transition: width 0.2s ease;
  z-index: 20;
}

.preset-drawer.collapsed {
  width: 36px !important;
}

.drawer-handle {
  width: 36px;
  flex-shrink: 0;
  background: var(--color-bg-hover);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: flex-start;
  padding-top: 12px;
  gap: 8px;
  cursor: pointer;
  position: relative;
  border-right: 1px solid transparent;
  transition: background 0.2s;
  user-select: none;
}

.drawer-handle:hover {
  background: var(--color-bg-active);
}

.drawer-handle::before {
  content: '';
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 3px;
  background: var(--color-primary);
  opacity: 0.6;
}

:not(.collapsed) > .drawer-handle {
  cursor: ew-resize;
}

.handle-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  color: var(--color-primary);
  transition: transform 0.2s;
}

.handle-icon-svg svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.icon--12 { width: 12px; height: 12px; }
.icon--14 { width: 14px; height: 14px; }
.icon--16 { width: 16px; height: 16px; }
.icon--32 { width: 32px; height: 32px; }

.handle-label {
  font-size: 11px;
  color: var(--color-text-2);
  writing-mode: vertical-rl;
  text-orientation: mixed;
  letter-spacing: 2px;
  font-weight: 500;
}

.handle-grip {
  position: absolute;
  bottom: 12px;
  left: 50%;
  transform: translateX(-50%);
  display: flex;
  flex-direction: column;
  gap: 3px;
  opacity: 0.4;
}

.collapsed .handle-grip { display: none; }

.grip-line {
  width: 16px;
  height: 2px;
  background: var(--color-text-3);
  border-radius: 1px;
}

/* 抽屉内容 */
.drawer-content {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  overflow: hidden;
}

.drawer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 12px;
  border-bottom: 1px solid var(--color-border);
  flex-shrink: 0;
}

.drawer-title {
  font-size: var(--font-md);
  font-weight: 600;
  color: var(--color-text);
}

.drawer-header-actions {
  display: flex;
  gap: 4px;
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 10px;
  scrollbar-gutter: stable;
}

.empty-presets {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  text-align: center;
  color: var(--color-text-3);
  gap: 12px;
}

.empty-icon-svg svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
  opacity: 0.3;
}

.empty-presets p {
  margin: 0;
  font-size: var(--font-sm);
  line-height: 1.6;
}

/* 分组标签页 */
.preset-tabs {
  display: flex;
  align-items: center;
  gap: 4px;
  overflow-x: auto;
  overflow-y: hidden;
  padding-bottom: 8px;
  margin-bottom: 8px;
  border-bottom: 1px solid var(--color-border);
  scrollbar-width: none;
}

.preset-tabs::-webkit-scrollbar {
  display: none;
}

.preset-tab {
  flex-shrink: 0;
  max-width: 140px;
  padding: 5px 10px;
  border-radius: var(--radius-full);
  font-size: var(--font-sm);
  color: var(--color-text-2);
  cursor: pointer;
  user-select: none;
  border: 1px solid transparent;
  transition: all var(--transition-fast);
}

.preset-tab:hover {
  background: var(--color-bg-hover);
  color: var(--color-text);
}

.preset-tab.active {
  background: var(--color-primary-soft);
  border-color: var(--color-primary-border);
  color: var(--color-primary);
  font-weight: 600;
}

.preset-tab-name {
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.preset-tab-add {
  flex-shrink: 0;
  width: 26px;
  height: 26px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-full);
  background: transparent;
  color: var(--color-text-3);
  cursor: pointer;
  transition: all var(--transition-fast);
  margin-left: auto;
}

.preset-tab-add:hover {
  color: var(--color-primary);
  border-color: var(--color-primary);
  background: var(--color-primary-soft);
}

.preset-tab-add .icon svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

/* 预设卡片列表 */
.preset-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.preset-card {
  background: var(--color-bg-input);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 10px;
  cursor: pointer;
  transition: all 0.15s;
}

.preset-card:hover {
  border-color: var(--color-primary);
  box-shadow: 0 2px 8px var(--color-primary-soft);
  transform: translateY(-1px);
}

.preset-card:active { transform: translateY(0); }

.preset-card.disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.preset-card.disabled:hover {
  border-color: var(--color-border);
  box-shadow: none;
  transform: none;
}

.preset-card-header {
  display: flex;
  align-items: center;
  margin-bottom: 6px;
  gap: 6px;
}

.preset-card-name {
  font-size: var(--font-md);
  font-weight: 600;
  color: var(--color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  flex: 1;
  min-width: 0;
}

.preset-gear-btn {
  flex-shrink: 0;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 20px;
  height: 20px;
  padding: 0;
  border: none;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-3);
  cursor: pointer;
  opacity: 0.6;
  transition: all var(--transition-fast);
}

.preset-card:hover .preset-gear-btn {
  opacity: 1;
}

.preset-gear-btn:hover {
  color: var(--color-primary);
  background: var(--color-primary-soft);
}

.preset-gear-btn .icon svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.preset-card-content {
  font-size: var(--font-sm);
  color: var(--color-text-2);
  font-family: var(--font-mono);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  margin-bottom: 6px;
}

.preset-card-footer {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.preset-card-ending {
  font-size: var(--font-xs);
  color: var(--color-text-3);
  background: var(--color-bg-hover);
  padding: 1px 6px;
  border-radius: var(--radius-sm);
}

.preset-card-actions {
  display: flex;
  align-items: center;
  gap: 4px;
  flex-shrink: 0;
}

.preset-action-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 22px;
  height: 22px;
  padding: 0;
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text-3);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.preset-action-btn:hover:not(:disabled) {
  color: var(--color-primary);
  background: var(--color-primary-soft);
}

.preset-action-btn.active {
  color: var(--color-primary);
  background: var(--color-primary-soft);
  border-color: var(--color-primary-border);
}

.preset-action-btn.open {
  color: var(--color-primary);
  background: var(--color-primary-soft);
}

.preset-action-btn:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

.preset-action-btn.preset-auto-btn.active {
  color: var(--color-success);
  background: var(--color-success-soft);
  border-color: var(--color-success);
}

.preset-card-footer-left {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

.preset-card-timer {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-xs);
  color: var(--color-primary);
  background: var(--color-primary-soft);
  padding: 1px 6px;
  border-radius: var(--radius-sm);
  font-family: var(--font-mono);
}

.preset-card-timer .icon svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.preset-card-auto {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  font-size: var(--font-xs);
  color: var(--color-success);
  background: var(--color-success-soft);
  padding: 1px 6px;
  border-radius: var(--radius-sm);
  font-family: var(--font-mono);
}

.preset-card-auto .icon svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

/* 卡片齿轮菜单 */
.preset-card-menu {
  display: flex;
  flex-direction: column;
  gap: 2px;
  margin-top: 8px;
  padding: 4px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

.preset-card-menu-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 10px;
  border: none;
  background: transparent;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  font-size: var(--font-sm);
  cursor: pointer;
  text-align: left;
  transition: background var(--transition-fast);
}

.preset-card-menu-item:hover {
  background: var(--color-bg-hover);
}

.preset-card-menu-item--danger {
  color: #ef4444;
}

.preset-card-menu-item--danger:hover {
  background: rgba(239, 68, 68, 0.1);
}

.preset-card-menu-item .icon svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

/* 定时弹层 */
.timer-popover {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-top: 8px;
  padding: 10px;
  background: var(--color-bg-card);
  border: 1px solid var(--color-primary-border);
  border-radius: var(--radius-md);
  box-shadow: var(--shadow-sm);
}

.timer-popover-fields {
  display: flex;
  gap: 8px;
}

.timer-popover-field {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.timer-popover-label {
  font-size: var(--font-xs);
  color: var(--color-text-2);
  font-weight: 500;
}

.timer-popover-hint {
  font-size: var(--font-xs);
  color: var(--color-text-3);
}

/* 自动激活弹层 */
.auto-regex {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: var(--font-sm);
  font-weight: 500;
  color: var(--color-text);
  user-select: none;
}

.auto-regex input {
  width: 16px;
  height: 16px;
  accent-color: var(--color-primary);
  margin: 0;
}

.auto-patterns {
  min-height: 64px;
  font-family: var(--font-mono);
  font-size: var(--font-sm);
}

.auto-popover-hint {
  font-size: var(--font-xs);
  color: var(--color-text-3);
}

/* 定时循环编辑区 */
.timer-form {
  margin-top: 4px;
  padding-top: 14px;
  border-top: 1px solid var(--color-border);
}

.timer-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: var(--font-sm);
  font-weight: 500;
  color: var(--color-text);
  user-select: none;
}

.timer-checkbox input {
  width: 16px;
  height: 16px;
  accent-color: var(--color-primary);
  cursor: pointer;
  margin: 0;
}

.timer-form-fields {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-top: 12px;
}

.timer-form-fields .form-item {
  margin-bottom: 0;
}

.timer-form-hint {
  margin-top: 8px;
  font-size: var(--font-xs);
  color: var(--color-text-3);
}

/* 管理弹窗内列表 */
.preset-modal {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.preset-modal-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
}

.preset-modal-toolbar-left {
  display: flex;
  gap: 8px;
}

.preset-modal-actions {
  display: flex;
  gap: 8px;
}

/* 拖拽上传区 */
.import-dropzone {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 14px;
  border: 1px dashed var(--color-border-strong);
  border-radius: var(--radius-md);
  color: var(--color-text-3);
  font-size: var(--font-sm);
  cursor: pointer;
  transition: all var(--transition-fast);
}

.import-dropzone .icon {
  color: var(--color-primary);
}

.import-dropzone.drag-over {
  border-color: var(--color-primary);
  background: var(--color-primary-soft);
  color: var(--color-primary);
}

/* 分组管理列表 */
.group-manage-list {
  max-height: 360px;
  overflow-y: auto;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: 4px;
}

.group-manage-row {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: var(--radius-md);
  border: 1px solid transparent;
  transition: background 0.15s, opacity 0.15s, border-color 0.15s;
}

.group-manage-row:hover { background: var(--color-bg-hover); }

.group-manage-row.dragging {
  opacity: 0.4;
}

.group-manage-row.drag-over {
  border-color: var(--color-primary);
  background: var(--color-primary-soft);
}

.group-manage-name {
  flex: 1;
  min-width: 0;
  font-size: var(--font-md);
  font-weight: 500;
  color: var(--color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.group-manage-count {
  flex-shrink: 0;
  font-size: var(--font-xs);
  color: var(--color-text-3);
  background: var(--color-bg-input);
  padding: 1px 7px;
  border-radius: var(--radius-full);
  font-family: var(--font-mono);
}

.group-manage-actions {
  flex-shrink: 0;
  display: flex;
  align-items: center;
}

.group-manage-actions .btn-group {
  display: flex;
  gap: 2px;
}

.preset-drag-handle {
  flex-shrink: 0;
  color: var(--color-text-3);
  cursor: grab;
  display: flex;
  align-items: center;
  justify-content: center;
  opacity: 0.5;
  width: 16px;
  height: 16px;
}

.group-manage-row:hover .preset-drag-handle {
  opacity: 1;
}

.preset-drag-handle svg {
  width: 100%;
  height: 100%;
  fill: currentColor;
}

.btn-group {
  display: flex;
  gap: 2px;
}

/* 分组选择弹窗 */
.group-select-list {
  display: flex;
  flex-direction: column;
  gap: 4px;
  max-height: 360px;
  overflow-y: auto;
}

.group-select-item {
  border-radius: var(--radius-md);
}

.group-select-item:hover {
  background: var(--color-bg-hover);
}

.group-select-label {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  cursor: pointer;
  user-select: none;
}

.group-select-label input {
  width: 16px;
  height: 16px;
  accent-color: var(--color-primary);
  margin: 0;
  cursor: pointer;
  flex-shrink: 0;
}

.group-select-name {
  flex: 1;
  min-width: 0;
  font-size: var(--font-md);
  color: var(--color-text);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.group-select-count {
  flex-shrink: 0;
  font-size: var(--font-xs);
  color: var(--color-text-3);
  background: var(--color-bg-input);
  padding: 1px 7px;
  border-radius: var(--radius-full);
  font-family: var(--font-mono);
}

.modal__footer-spacer {
  flex: 1;
}

/* 编辑表单 */
.preset-edit-form {
  display: flex;
  flex-direction: column;
  gap: 4px;
}
</style>