<template>
  <div class="serial-config">
    <div class="config-row">
      <label class="config-label">{{ t('port') }}</label>
      <div class="config-control">
        <select v-model="portValue" class="select select--small" @focus="refreshPorts">
          <option value="">{{ t('noPort') }}</option>
          <option v-for="p in selectablePorts" :key="p.path" :value="p.path">{{ p.name }}</option>
        </select>
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('baudRate') }}</label>
      <div class="config-control">
        <input
          list="baudrate-options"
          v-model="baudRateStr"
          class="input input--small"
          @input="handleBaudRateChange"
        />
        <datalist id="baudrate-options">
          <option v-for="opt in baudRateOptions" :key="opt" :value="opt">{{ opt }}</option>
        </datalist>
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('dataBits') }}</label>
      <div class="config-control">
        <select v-model="localConfig.dataBits" class="select select--small" @change="emitUpdate">
          <option v-for="opt in dataBitsOptions" :key="opt" :value="opt">{{ opt }}</option>
        </select>
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('stopBits') }}</label>
      <div class="config-control">
        <select v-model="localConfig.stopBits" class="select select--small" @change="emitUpdate">
          <option v-for="opt in stopBitsOptions" :key="opt" :value="opt">{{ opt }}</option>
        </select>
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('parity') }}</label>
      <div class="config-control">
        <select v-model="localConfig.parity" class="select select--small" @change="emitUpdate">
          <option value="none">{{ t('parityNone') }}</option>
          <option value="odd">{{ t('parityOdd') }}</option>
          <option value="even">{{ t('parityEven') }}</option>
        </select>
      </div>
    </div>
    <div class="config-row">
      <label class="config-label">{{ t('flowControl') }}</label>
      <div class="config-control">
        <select v-model="localConfig.flowControl" class="select select--small" @change="emitUpdate">
          <option value="none">{{ t('flowNone') }}</option>
          <option value="hardware">{{ t('flowHardware') }}</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref, watch, onMounted } from 'vue'
import { useI18n } from '@/utils/i18n'
import { listSerialPorts } from '@/composables/useTransport'

const { t } = useI18n()

const props = defineProps({
  modelValue: { type: Object, required: true }
})

const emit = defineEmits(['update:modelValue'])

const baudRateStr = ref(String(props.modelValue.baudRate))
const ports = ref([])

async function refreshPorts() {
  try {
    ports.value = await listSerialPorts()
  } catch {
    ports.value = []
  }
}

onMounted(refreshPorts)

// 下拉选项：当前已选端口不在枚举结果里时（如设备被拔出）保留展示
const selectablePorts = computed(() => {
  const cur = props.modelValue.port || ''
  if (!cur) return ports.value
  if (ports.value.some(p => p.path === cur)) return ports.value
  return [{ name: cur, path: cur }, ...ports.value]
})

const portValue = computed({
  get: () => props.modelValue.port || '',
  set: (v) => {
    if (v !== (props.modelValue.port || '')) {
      emit('update:modelValue', { ...props.modelValue, port: v })
    }
  }
})

const localConfig = computed({
  get: () => props.modelValue,
  set: (v) => {
    emit('update:modelValue', { ...v, baudRate: parseInt(baudRateStr.value, 10) || 115200 })
  }
})

const baudRateOptions = [
  '1200', '2400', '4800', '9600', '19200', '38400',
  '57600', '115200', '230400', '460800', '921600'
]

const dataBitsOptions = [7, 8]
const stopBitsOptions = [1, 2]

function emitUpdate() {
  // 触发 setter
  localConfig.value = { ...localConfig.value }
}

function handleBaudRateChange() {
  const val = baudRateStr.value
  const cleaned = val.replace(/[^0-9]/g, '')
  if (!cleaned) { baudRateStr.value = ''; return }
  const num = parseInt(cleaned, 10)
  if (isNaN(num) || num <= 0 || num > 3000000) {
    baudRateStr.value = baudRateStr.value.replace(/[^0-9]/g, '')
    return
  }
  baudRateStr.value = cleaned
  emit('update:modelValue', { ...props.modelValue, baudRate: num })
}

watch(
  () => props.modelValue.baudRate,
  (newVal) => {
    const newStr = String(newVal)
    if (newStr !== baudRateStr.value) baudRateStr.value = newStr
  }
)
</script>

<style scoped>
.serial-config {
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