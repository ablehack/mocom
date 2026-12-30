<script setup>
import { onBeforeUnmount, onMounted, ref, watch } from 'vue';
import appicon from '@/assets/appicon.png';
import { navLinks, site } from '@/config';
import UiIcon from './UiIcon.vue';

const scrolled = ref(false);
const menuOpen = ref(false);

function onScroll() {
  scrolled.value = window.scrollY > 16;
}

function closeMenu() {
  menuOpen.value = false;
}

function onKeydown(event) {
  if (event.key === 'Escape') closeMenu();
}

function onResize() {
  // 从移动端宽度拉宽到桌面端时，收起移动菜单，避免遮罩残留
  if (window.innerWidth > 900) closeMenu();
}

watch(menuOpen, (open) => {
  document.documentElement.style.overflow = open ? 'hidden' : '';
});

onMounted(() => {
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('keydown', onKeydown);
  window.addEventListener('resize', onResize);
});

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll);
  window.removeEventListener('keydown', onKeydown);
  window.removeEventListener('resize', onResize);
  document.documentElement.style.overflow = '';
});
</script>

<template>
  <header class="site-header" :class="{ 'is-scrolled': scrolled || menuOpen }">
    <div class="container header-inner">
      <a class="brand" href="#top" aria-label="mocom 首页" @click="closeMenu">
        <span class="brand-mark">
          <img :src="appicon" alt="" width="30" height="30" />
        </span>
        <span class="brand-name">mocom</span>
        <span class="brand-version mono">{{ site.version }}</span>
      </a>

      <nav class="desktop-nav" aria-label="主导航">
        <a v-for="link in navLinks" :key="link.href" class="nav-link" :href="link.href">
          {{ link.label }}
        </a>
      </nav>

      <div class="header-actions">
        <a class="btn btn-primary btn-sm header-cta" :href="site.webAppUrl" target="_blank" rel="noopener">
          在线使用
          <UiIcon name="arrow-up-right" :size="15" />
        </a>
        <button
          class="menu-toggle"
          type="button"
          :aria-expanded="menuOpen"
          aria-controls="mobile-menu"
          :aria-label="menuOpen ? '关闭导航菜单' : '打开导航菜单'"
          @click="menuOpen = !menuOpen"
        >
          <UiIcon :name="menuOpen ? 'close' : 'menu'" :size="22" />
        </button>
      </div>
    </div>

    <Transition name="menu">
      <div v-if="menuOpen" id="mobile-menu" class="mobile-menu">
        <nav class="mobile-nav" aria-label="移动端导航">
          <a
            v-for="(link, index) in navLinks"
            :key="link.href"
            class="mobile-link"
            :href="link.href"
            @click="closeMenu"
          >
            <span class="mobile-link-index mono">0{{ index + 1 }}</span>
            <span>{{ link.label }}</span>
            <UiIcon name="arrow-right" :size="17" />
          </a>
        </nav>
        <div class="mobile-cta">
          <a class="btn btn-primary btn-block" :href="site.webAppUrl" target="_blank" rel="noopener" @click="closeMenu">
            在线使用 Web 版
            <UiIcon name="arrow-up-right" :size="17" />
          </a>
          <a class="btn btn-secondary btn-block" href="#download" @click="closeMenu">
            <UiIcon name="download" :size="17" />
            下载客户端
          </a>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  position: fixed;
  inset: 0 0 auto 0;
  z-index: 60;
  height: var(--header-h);
  display: flex;
  align-items: center;
  border-bottom: 1px solid transparent;
  transition:
    background-color 0.3s ease,
    border-color 0.3s ease,
    backdrop-filter 0.3s ease;
}

.site-header.is-scrolled {
  background: rgba(5, 9, 18, 0.78);
  border-bottom-color: var(--line);
  backdrop-filter: blur(18px) saturate(140%);
  -webkit-backdrop-filter: blur(18px) saturate(140%);
}

.header-inner {
  display: flex;
  align-items: center;
  gap: 28px;
  height: 100%;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  flex: none;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 12px;
  background: linear-gradient(160deg, #ffffff 0%, #dbe7ff 100%);
  border: 1px solid rgba(255, 255, 255, 0.7);
  box-shadow:
    0 6px 18px -6px rgba(59, 130, 246, 0.7),
    inset 0 -2px 4px rgba(37, 99, 235, 0.14);
  overflow: hidden;
}

.brand-mark img {
  width: 33px;
  height: 33px;
  transform: translateY(1px);
}

.brand-name {
  font-size: 21px;
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1;
}

.brand-version {
  margin-left: 2px;
  padding: 3px 7px;
  border-radius: 6px;
  border: 1px solid var(--line);
  background: rgba(148, 163, 184, 0.07);
  color: var(--text-3);
  font-size: 10.5px;
  letter-spacing: 0.02em;
  line-height: 1.2;
}

.desktop-nav {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-left: auto;
}

.nav-link {
  position: relative;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 14.5px;
  color: var(--text-2);
  transition:
    color 0.2s ease,
    background-color 0.2s ease;
  white-space: nowrap;
}

.nav-link:hover {
  color: var(--text);
  background: rgba(148, 163, 184, 0.09);
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: none;
}

.header-cta {
  height: 40px;
  padding: 0 18px;
  box-shadow: 0 8px 22px -12px rgba(59, 130, 246, 0.9);
}

.menu-toggle {
  display: none;
  place-items: center;
  width: 40px;
  height: 40px;
  border-radius: 12px;
  border: 1px solid var(--line);
  background: rgba(148, 163, 184, 0.08);
  color: var(--text);
}

.mobile-menu {
  position: fixed;
  inset: var(--header-h) 0 0 0;
  padding: 20px 20px 36px;
  background: rgba(5, 9, 18, 0.97);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.mobile-nav {
  display: flex;
  flex-direction: column;
  border-top: 1px solid var(--line);
}

.mobile-link {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 18px 4px;
  border-bottom: 1px solid var(--line);
  font-size: 18px;
  font-weight: 600;
  color: var(--text);
}

.mobile-link-index {
  font-size: 12px;
  color: var(--blue);
  letter-spacing: 0.06em;
}

.mobile-link .ui-icon {
  margin-left: auto;
  color: var(--text-3);
}

.mobile-cta {
  display: grid;
  gap: 12px;
}

.menu-enter-active,
.menu-leave-active {
  transition:
    opacity 0.22s ease,
    transform 0.22s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}

@media (max-width: 900px) {
  .desktop-nav {
    display: none;
  }
  .header-actions {
    margin-left: auto;
  }
  .menu-toggle {
    display: grid;
  }
}

@media (max-width: 520px) {
  .brand-version {
    display: none;
  }
  .header-cta {
    height: 38px;
    padding: 0 14px;
    font-size: 13px;
  }
}
</style>
