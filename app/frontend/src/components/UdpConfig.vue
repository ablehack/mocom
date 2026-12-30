<template>
  <div class="socket-config">
    <div class="config-row">
      <label class="config-label">{{ t('mode') }}</label>
      <div class="config-control">
        <div class="segmented segmented--small">
          <input type="radio" id="udp-mode-unicast" :value="'unicast'" v-model="mode" />
          <label for="udp-mode-unicast">{{ t('unicastMode') }}</label>
          <input type="radio" id="udp-mode-broadcast" :value="'broadcast'" v-model="mode" />
          <label for="udp-mode-broadcast">{{ t('broadcastMode') }}</label>
          <input type="radio" id="udp-mode-multicast" :value="'multicast'" v-model="mode" />
          <label for="udp-mode-multicast">{{ t('multicastMode') }}</label>
        </div>
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('host') }}</label>
      <div class="config-control">
        <input
          v-model="hostInput"
          class="input input--small"
          :placeholder="hostPlaceholder"
          @input="emitHost"
        />
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('port') }}</label>
      <div class="config-control">
        <input
          v-model="portInput"
          class="input input--small"
          inputmode="numeric"
          :placeholder="t('portPlaceholder')"
          @input="emitPort"
        />
      </div>
    </div>
    <div v-if="mode !== 'multicast'" class="config-row">
      <label class="config-label">{{ t('localPort') }}</label>
      <div class="config-control">
        <input
          v-model="localPortInput"
          class="input input--small"
          inputmode="numeric"
          :title="t('localPortHint')"
          :placeholder="t('localPortPlaceholder')"
          @input="emitLocalPort"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from 'vue'
import { useI18n } from '@/utils/i18n'

const { t } = useI18n()

const props = defineProps({
  modelValue: { type: Object, required: true }
})

const emit = defineEmits(['update:modelValue'])

const mode = computed({
  get: () => {
    const m = props.modelValue.mode
    return m === 'broadcast' || m === 'multicast' ? m : 'unicast'
  },
  set: (v) => emit('update:modelValue', { ...props.modelValue, mode: v })
})

const hostPlaceholder = computed(() => {
  if (mode.value === 'broadcast') return t('broadcastHostPlaceholder')
  if (mode.value === 'multicast') return t('multicastHostPlaceholder')
  return t('hostPlaceholder')
})

const hostInput = ref(props.modelValue.host ?? '127.0.0.1')
const portInput = ref(props.modelValue.remotePort != null ? String(props.modelValue.remotePort) : '')
const localPortInput = ref(props.modelValue.localPort != null ? String(props.modelValue.localPort) : '')

watch(
  () => props.modelValue.host,
  (v) => { if (v !== hostInput.value) hostInput.value = v }
)

watch(
  () => props.modelValue.remotePort,
  (v) => {
    const s = v == null ? '' : String(v)
    if (s !== portInput.value) portInput.value = s
  }
)

watch(
  () => props.modelValue.localPort,
  (v) => {
    const s = v == null ? '' : String(v)
    if (s !== localPortInput.value) localPortInput.value = s
  }
)

function emitHost() {
  emit('update:modelValue', { ...props.modelValue, host: hostInput.value })
}

function emitPort() {
  const cleaned = portInput.value.replace(/[^0-9]/g, '')
  portInput.value = cleaned
  const num = parseInt(cleaned, 10)
  emit('update:modelValue', { ...props.modelValue, remotePort: isNaN(num) ? 0 : num })
}

function emitLocalPort() {
  const cleaned = localPortInput.value.replace(/[^0-9]/g, '')
  localPortInput.value = cleaned
  const num = parseInt(cleaned, 10)
  emit('update:modelValue', { ...props.modelValue, localPort: isNaN(num) ? 0 : num })
}
</script>

<style scoped>
.socket-config {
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
  width: 72px;
  flex-shrink: 0;
  text-align: right;
}

.config-control {
  flex: 1;
  min-width: 0;
}
</style>