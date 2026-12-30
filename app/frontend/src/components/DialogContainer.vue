<template>
  <div>
    <div
      v-for="dialog in dialogs"
      :key="dialog.id"
      class="modal-overlay"
      @click.self="handleNegative(dialog)"
    >
      <div class="modal dialog-modal" :class="'dialog--' + dialog.type">
        <div class="modal__header">
          <h3 class="modal__title">{{ dialog.title }}</h3>
          <button class="modal__close" @click="handleNegative(dialog)">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
        <div class="modal__body dialog__body">
          {{ dialog.content }}
        </div>
        <div class="modal__footer">
          <button class="btn" @click="handleNegative(dialog)">{{ dialog.negativeText }}</button>
          <button class="btn btn--primary" @click="handlePositive(dialog)">{{ dialog.positiveText }}</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { getDialogs, closeDialog } from '@/composables/useDialog'

const dialogs = computed(() => getDialogs())

function handlePositive(dialog) {
  dialog.onPositiveClick?.()
  closeDialog(dialog.id)
}

function handleNegative(dialog) {
  dialog.onNegativeClick?.()
  closeDialog(dialog.id)
}
</script>

<style scoped>
.dialog-modal {
  width: 400px;
  max-width: 90vw;
}

.dialog__body {
  font-size: 14px;
  color: var(--color-text-2);
  line-height: 1.6;
  padding: 20px;
}
</style>
