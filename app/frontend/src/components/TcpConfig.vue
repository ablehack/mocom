<template>
  <div class="socket-config">
    <div class="config-row">
      <label class="config-label">{{ t('mode') }}</label>
      <div class="config-control">
        <div class="segmented segmented--small">
          <input type="radio" id="tcp-mode-client" :value="'client'" v-model="mode" />
          <label for="tcp-mode-client">{{ t('clientMode') }}</label>
          <input type="radio" id="tcp-mode-server" :value="'server'" v-model="mode" />
          <label for="tcp-mode-server">{{ t('serverMode') }}</label>
        </div>
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ mode === 'server' ? t('bindAddress') : t('host') }}</label>
      <div class="config-control">
        <input
          v-model="hostInput"
          class="input input--small"
          :placeholder="mode === 'server' ? t('serverHostPlaceholder') : t('hostPlaceholder')"
          @input="emitHost"
        />
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ mode === 'server' ? t('listenPort') : t('port') }}</label>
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
  get: () => (props.modelValue.mode === 'server' ? 'server' : 'client'),
  set: (v) => emit('update:modelValue', { ...props.modelValue, mode: v })
})

const hostInput = ref(props.modelValue.host ?? 'localhost')
const portInput = ref(props.modelValue.remotePort != null ? String(props.modelValue.remotePort) : '')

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

function emitHost() {
  emit('update:modelValue', { ...props.modelValue, host: hostInput.value })
}

function emitPort() {
  const cleaned = portInput.value.replace(/[^0-9]/g, '')
  portInput.value = cleaned
  const num = parseInt(cleaned, 10)
  emit('update:modelValue', { ...props.modelValue, remotePort: isNaN(num) ? 0 : num })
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