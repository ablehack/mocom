<script setup>
import { computed } from 'vue';

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 20 },
  strokeWidth: { type: [Number, String], default: 1.8 },
});

// 统一 24×24 线性图标，避免额外引入图标库
const ICONS = {
  'arrow-right': ['M4 12h15', 'm13 6 6 6-6 6'],
  'arrow-up-right': ['M7 17 17 7', 'M8 7h9v9'],
  download: ['M12 3v12', 'm7.5 10.5 4.5 4.5 4.5-4.5', 'M4 20h16'],
  check: ['m5 12.5 4.5 4.5L19 7.5'],
  minus: ['M5 12h14'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  close: ['M6 6l12 12', 'M18 6 6 18'],
  serial: [
    'M9 3v4',
    'M15 3v4',
    'M7 7h10a2 2 0 0 1 2 2v2a5 5 0 0 1-5 5h-4a5 5 0 0 1-5-5V9a2 2 0 0 1 2-2Z',
    'M12 16v5',
    'M9 21h6',
  ],
  tcp: ['M4 4h16v6H4z', 'M4 14h16v6H4z', 'M8 7h.01', 'M8 17h.01', 'M12 7h4', 'M12 17h4'],
  udp: [
    'M12 12h.01',
    'M8.5 8.5a5 5 0 0 0 0 7',
    'M15.5 15.5a5 5 0 0 0 0-7',
    'M5.5 5.5a9.2 9.2 0 0 0 0 13',
    'M18.5 18.5a9.2 9.2 0 0 0 0-13',
  ],
  globe: [
    'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z',
    'M3 12h18',
    'M12 3c2.4 2.5 3.7 5.5 3.7 9s-1.3 6.5-3.7 9c-2.4-2.5-3.7-5.5-3.7-9S9.6 5.5 12 3Z',
  ],
  layers: ['m12 3 9 5-9 5-9-5 9-5Z', 'm3 12 9 5 9-5', 'm3 16 9 5 9-5'],
  bookmark: ['M6.5 4h11a1 1 0 0 1 1 1v16l-6.5-4.2L5.5 21V5a1 1 0 0 1 1-1Z'],
  clock: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M12 7.5V12l3 2'],
  zap: ['M13 2 4.5 13.5H11L10 22l8.5-11.5H12L13 2Z'],
  code: ['m8 7-5 5 5 5', 'm16 7 5 5-5 5', 'm13.5 4-3 16'],
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14Z', 'm16.5 16.5 4 4'],
  shield: ['M12 3 5 6v5.2c0 4.3 2.8 7.9 7 9.8 4.2-1.9 7-5.5 7-9.8V6l-7-3Z', 'm9 12 2.2 2.2L15 10.2'],
  sun: [
    'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8Z',
    'M12 2.5v2',
    'M12 19.5v2',
    'M4.6 4.6 6 6',
    'm18 18 1.4 1.4',
    'M2.5 12h2',
    'M19.5 12h2',
    'M4.6 19.4 6 18',
    'm18 6 1.4-1.4',
  ],
  moon: ['M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z'],
  terminal: ['m5 7 5 5-5 5', 'M13 17h6'],
  send: ['M20.5 3.5 3.5 10.5l6.8 2.9 2.9 6.8 7.3-16.7Z', 'm10.3 13.4 4.6-4.6'],
  trash: ['M4 7h16', 'M9 7V4.5h6V7', 'm6.5 7 .8 12.5h9.4L17.5 7', 'M10 11v5', 'M14 11v5'],
  wrap: ['M4 6h16', 'M4 12h12.5a2.5 2.5 0 1 1 0 5H13', 'm15 15-2 2 2 2', 'M4 18h5'],
  save: ['M5 4h10l4 4v12H5V4Z', 'M8 4v5h7V4', 'M8 20v-6h8v6'],
  info: ['M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Z', 'M12 11v5', 'M12 7.5h.01'],
  plus: ['M12 5v14', 'M5 12h14'],
  sliders: [
    'M4 7h9',
    'M18 7h2',
    'M4 17h2',
    'M10 17h10',
    'M16 5.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z',
    'M8 15.5a1.5 1.5 0 1 0 0 3 1.5 1.5 0 0 0 0-3Z',
  ],
  lock: ['M7 10.5V8a5 5 0 0 1 10 0v2.5', 'M6 10.5h12v9.5H6z', 'M12 14.5v2'],
  laptop: ['M5 5h14a1 1 0 0 1 1 1v10H4V6a1 1 0 0 1 1-1Z', 'M2 19h20', 'M2 19 4 16h16l2 3'],
  windows: ['M4 4h7v7H4z', 'M13 4h7v7h-7z', 'M4 13h7v7H4z', 'M13 13h7v7h-7z'],
  smartphone: [
    'M8 2.5h8a2 2 0 0 1 2 2v15a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Z',
    'M10.5 18.5h3',
  ],
  tablet: [
    'M6 3h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z',
    'M11 17.5h2',
  ],
  merge: ['M6 3.5v17', 'M6 8.5a5 5 0 0 0 5 5h6.5', 'm15 11 2.5 2.5L15 16', 'M6 16.5v4'],
  palette: [
    'M12 3a9 9 0 0 0 0 18c1.4 0 2-.9 2-2 0-1.5-1-2-1-3.2 0-1 .8-1.8 1.8-1.8H17a4 4 0 0 0 4-4c0-3.9-4-7-9-7Z',
    'M7.5 11h.01',
    'M10 7.5h.01',
    'M14.5 7.5h.01',
  ],
  power: ['M12 3v9', 'M7.5 6.3a7.5 7.5 0 1 0 9 0'],
  monitor: [
    'M4 4h16a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1Z',
    'M8.5 20h7',
    'M12 16v4',
  ],
  spark: ['M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3Z', 'M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16Z'],
};

const paths = computed(() => ICONS[props.name] || []);
</script>

<template>
  <svg
    class="ui-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    :stroke-width="strokeWidth"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path v-for="(d, index) in paths" :key="index" :d="d" />
  </svg>
</template>

<style scoped>
.ui-icon {
  display: inline-block;
  flex: none;
  vertical-align: -0.18em;
}
</style>
