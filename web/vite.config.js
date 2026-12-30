import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

// 部署在 GitHub Pages 的 /mocom/web/ 子路径下；本地 `npm run dev` 时仍走根路径。
const base = process.env.VITE_BASE || '/mocom/web/';

export default defineConfig({
  base,
  plugins: [vue()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    port: 5173,
    host: true,
  },
});
