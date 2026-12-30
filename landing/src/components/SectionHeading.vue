<script setup>
defineProps({
  index: { type: String, default: '' },
  kicker: { type: String, default: '' },
  title: { type: String, required: true },
  sub: { type: String, default: '' },
  center: { type: Boolean, default: false },
});
</script>

<template>
  <header class="section-head" :class="{ 'is-center': center }">
    <p v-if="kicker" class="kicker">
      <span v-if="index" class="kicker-index">{{ index }}</span>
      <span>{{ kicker }}</span>
    </p>
    <h2 class="section-title">{{ title }}</h2>
    <p v-if="sub" class="section-sub">{{ sub }}</p>
  </header>
</template>
