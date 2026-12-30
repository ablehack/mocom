<template>
  <div class="app-root">
    <MessageContainer />
    <DialogContainer />
    <MainView />
  </div>
</template>

<script setup>
import { ref, computed, provide, watch, onMounted, onBeforeUnmount } from 'vue'
import MainView from './components/MainView.vue'
import MessageContainer from './components/MessageContainer.vue'
import DialogContainer from './components/DialogContainer.vue'
import { useI18n } from './utils/i18n'
import { loadConfig, saveConfig } from './utils/storage'
import { installClipboardShortcuts } from './composables/useClipboardShortcuts'

const savedConfig = loadConfig()

// 剪贴板快捷键（应用生命周期内只装一次）
let removeClipboardListener = null

// 主题模式：'light' | 'dark' | 'auto'
const themeMode = ref(savedConfig.theme || 'auto')
const isDark = ref(false)

function applyTheme() {
  let dark = false
  if (themeMode.value === 'auto') {
    dark = window.matchMedia('(prefers-color-scheme: dark)').matches
  } else {
    dark = themeMode.value === 'dark'
  }
  isDark.value = dark
  document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light')
}

const osThemeMedia = window.matchMedia('(prefers-color-scheme: dark)')

function handleOsThemeChange() {
  if (themeMode.value === 'auto') {
    applyTheme()
  }
}

provide('isDark', computed(() => isDark.value))
provide('themeMode', themeMode)

function toggleThemeMode() {
  const order = ['light', 'dark', 'auto']
  const idx = order.indexOf(themeMode.value)
  themeMode.value = order[(idx + 1) % order.length]
}
provide('toggleThemeMode', toggleThemeMode)

// 持久化
watch(themeMode, (val) => {
  const cfg = loadConfig()
  cfg.theme = val
  saveConfig(cfg)
  applyTheme()
})

onMounted(() => {
  if (!['light', 'dark', 'auto'].includes(themeMode.value)) {
    themeMode.value = 'auto'
  }
  applyTheme()
  osThemeMedia.addEventListener('change', handleOsThemeChange)
  removeClipboardListener = installClipboardShortcuts()
})

onBeforeUnmount(() => {
  osThemeMedia.removeEventListener('change', handleOsThemeChange)
  if (removeClipboardListener) removeClipboardListener()
})

const { naiveLocale } = useI18n() // 保留调用，i18n 仍可用
</script>

<style>
.app-root {
  height: 100%;
  width: 100%;
}
</style>
