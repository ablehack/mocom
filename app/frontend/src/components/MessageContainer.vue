<template>
  <div class="message-container">
    <div
      v-for="msg in messages"
      :key="msg.id"
      class="message"
      :class="['message--' + msg.type, { leaving: msg.leaving }]"
    >
      <span class="message__icon" v-html="msg.icon"></span>
      <span class="message__text">{{ msg.content }}</span>
    </div>
  </div>
</template>

<script setup>
import { getMessages } from '@/composables/useMessage'
import { computed } from 'vue'

const messages = computed(() => getMessages())
</script>

<style scoped>
/* 使用 global.css 中定义的样式 */
</style>
