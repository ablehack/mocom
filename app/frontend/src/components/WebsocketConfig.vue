<template>
  <div class="websocket-config">
    <div class="config-row">
      <label class="config-label">URL</label>
      <div class="config-control">
        <input
          v-model="urlInput"
          class="input input--small"
          :placeholder="t('urlPlaceholder')"
          @input="handleUrlChange"
        />
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('protocol') }}</label>
      <div class="config-control">
        <input :value="parsedInfo.protocol || '-'" class="input input--small" readonly />
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('address') }}</label>
      <div class="config-control">
        <input :value="parsedInfo.address || '-'" class="input input--small" readonly />
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('port') }}</label>
      <div class="config-control">
        <input :value="parsedInfo.port ? String(parsedInfo.port) : '-'" class="input input--small" readonly />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useI18n } from '@/utils/i18n'

const { t } = useI18n()

const props = defineProps({
  modelValue: { type: Object, required: true }
})

const emit = defineEmits(['update:modelValue'])

function parseUrl(url) {
  try {
    const match = url.match(/^(ws|wss):\/\/([^/:]+)(?::(\d+))?/)
    if (match) {
      return {
        protocol: match[1],
        address: match[2],
        port: match[3] ? parseInt(match[3], 10) : (match[1] === 'wss' ? 443 : 80)
      }
    }
  } catch { /* ignore */ }
  return { protocol: '', address: '', port: null }
}

const urlInput = ref(props.modelValue.url || '')

const parsedInfo = computed(() => parseUrl(urlInput.value))

function handleUrlChange() {
  const val = urlInput.value
  const parsed = parseUrl(val)
  if (parsed.protocol && parsed.address) {
    const defaultPort = parsed.protocol === 'wss' ? 443 : 80
    let fullUrl = `${parsed.protocol}://${parsed.address}`
    if (parsed.port && parsed.port !== defaultPort) {
      fullUrl += `:${parsed.port}`
    }
    emit('update:modelValue', { url: fullUrl })
  }
}

watch(
  () => props.modelValue.url,
  (newUrl) => {
    if (newUrl !== urlInput.value) urlInput.value = newUrl
  }
)
</script>

<style scoped>
.websocket-config {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.config-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.config-label {
  font-size: var(--font-sm);
  color: var(--color-text-2);
  font-weight: 500;
  width: 54px;
  flex-shrink: 0;
  text-align: right;
}

.config-control {
  flex: 1;
  min-width: 0;
}
</style>
