<script setup>
import appicon from '@/assets/appicon.png';
import { navLinks, site } from '@/config';
import UiIcon from './UiIcon.vue';

const year = new Date().getFullYear();
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-top">
        <div class="footer-brand">
          <a class="brand" href="#top" aria-label="mocom 返回顶部">
            <span class="brand-mark"><img :src="appicon" alt="" width="28" height="28" /></span>
            <span class="brand-name">mocom</span>
          </a>
          <p class="brand-desc">串口 / TCP / UDP / WebSocket 调试工具。网页端与客户端同源同体验，让每一次收发都清晰可见。</p>
          <div class="brand-chips">
            <span class="chip chip--mono">Vue 3</span>
            <span class="chip chip--mono">Vite</span>
            <span class="chip chip--mono">Wails</span>
          </div>
        </div>

        <nav class="footer-col" aria-label="页脚导航">
          <h4>了解 mocom</h4>
          <a v-for="link in navLinks" :key="link.href" class="footer-link" :href="link.href">{{ link.label }}</a>
        </nav>

        <div class="footer-col">
          <h4>马上开始</h4>
          <a class="footer-link" :href="site.webAppUrl" target="_blank" rel="noopener">
            在线使用 Web 版
            <UiIcon name="arrow-up-right" :size="13" />
          </a>
          <a class="footer-link" href="#download">
            下载客户端
            <UiIcon name="download" :size="13" />
          </a>
          <a class="footer-link" href="#protocols">查看支持协议</a>
          <a class="footer-link" :href="site.releasesUrl" target="_blank" rel="noopener">
            发布记录
            <UiIcon name="arrow-up-right" :size="13" />
          </a>
          <a class="footer-link" :href="site.repoUrl" target="_blank" rel="noopener">
            GitHub 仓库
            <UiIcon name="arrow-up-right" :size="13" />
          </a>
        </div>
      </div>

      <div class="footer-bottom">
        <p class="copyright">© {{ year }} mocom · BHD. All rights reserved.</p>
        <div class="beian">
          <a href="https://beian.miit.gov.cn/" target="_blank" rel="noopener">{{ site.icp }}</a>
          <span aria-hidden="true">·</span>
          <a href="https://beian.mps.gov.cn/#/query/webSearch" target="_blank" rel="noopener">{{ site.police }}</a>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  position: relative;
  padding: 64px 0 28px;
  border-top: 1px solid var(--line);
  background: var(--bg-soft);
}

.footer-top {
  display: grid;
  grid-template-columns: minmax(0, 1.6fr) minmax(0, 0.8fr) minmax(0, 0.8fr);
  gap: 40px;
  padding-bottom: 44px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 16px;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 11px;
  background: linear-gradient(160deg, #ffffff 0%, #dbe7ff 100%);
  box-shadow: 0 6px 16px -6px rgba(59, 130, 246, 0.65);
  overflow: hidden;
}

.brand-mark img {
  width: 31px;
  height: 31px;
  transform: translateY(1px);
}

.brand-name {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1;
}

.brand-desc {
  max-width: 380px;
  font-size: 13.5px;
  line-height: 1.8;
  color: var(--text-2);
}

.brand-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin-top: 18px;
}

.footer-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 11px;
}

.footer-col h4 {
  margin-bottom: 4px;
  font-size: 12px;
  font-weight: 600;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--text-3);
}

.footer-link {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  font-size: 14px;
  color: var(--text-2);
  transition: color 0.2s ease;
}

.footer-link:hover {
  color: var(--blue);
}

.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 20px;
  padding-top: 22px;
  border-top: 1px solid var(--line);
  font-size: 12.5px;
  color: var(--text-3);
}

.beian {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
}

.beian a {
  color: var(--text-3);
  transition: color 0.2s ease;
}

.beian a:hover {
  color: var(--text-2);
}

@media (max-width: 760px) {
  .site-footer {
    padding-top: 48px;
  }
  .footer-top {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 30px 20px;
    padding-bottom: 34px;
  }
  .footer-brand {
    grid-column: 1 / -1;
  }
}

@media (max-width: 420px) {
  .footer-top {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
