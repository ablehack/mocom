import { createApp } from 'vue';
import App from './App.vue';
import './styles/main.css';

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const app = createApp(App);

/**
 * 滚动进入视口时显示元素：v-reveal 或 v-reveal="120"（延迟毫秒）
 */
app.directive('reveal', {
  mounted(el, binding) {
    if (reduceMotion || !('IntersectionObserver' in window)) {
      el.classList.add('is-visible');
      return;
    }
    el.classList.add('reveal');
    if (binding.value) el.style.setProperty('--reveal-delay', `${binding.value}ms`);
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            el.classList.add('is-visible');
            observer.disconnect();
            el._revealObserver = null;
          }
        }
      },
      { threshold: 0.12, rootMargin: '0px 0px -48px 0px' },
    );
    el._revealObserver = observer;
    observer.observe(el);
  },
  unmounted(el) {
    el._revealObserver?.disconnect();
    el._revealObserver = null;
  },
});

app.mount('#app');
