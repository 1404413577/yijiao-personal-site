<script setup lang="ts">
import { computed } from 'vue'
import { useSiteStore } from '@/stores/site'
import AppIcon from './AppIcon.vue'

const store = useSiteStore()
const year = new Date().getFullYear()
const socials = computed(() => store.profile?.socials ?? [])
</script>

<template>
  <footer class="site-footer">
    <div class="container">
      <div class="footer-panel glass">
        <div class="footer-top">
          <div class="footer-brand">
            <RouterLink to="/" class="footer-logo">
              <span class="footer-mark" aria-hidden="true">✳</span>
              <span>{{ store.siteName }}</span>
            </RouterLink>
            <p>{{ store.profile?.tagline || '做喜欢的事，把它做好。' }}</p>
            <div class="footer-status">
              <span class="dot dot-pulse"></span>
              本地优先 · 数据只属于你
            </div>
          </div>

          <nav class="footer-nav" aria-label="页脚导航">
            <span class="footer-label">INDEX / 目录</span>
            <RouterLink to="/">首页</RouterLink>
            <RouterLink to="/work">作品</RouterLink>
            <RouterLink to="/notes">手记</RouterLink>
            <RouterLink to="/about">关于</RouterLink>
            <RouterLink to="/studio">编辑网站</RouterLink>
          </nav>

          <div class="footer-socials">
            <span class="footer-label">ELSEWHERE / 找到我</span>
            <a
              v-for="item in socials"
              :key="item.label"
              :href="item.url"
              :target="item.url.startsWith('mailto:') ? undefined : '_blank'"
              :rel="item.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'"
            >
              {{ item.label }}
              <AppIcon name="arrow-up-right" :size="12" />
            </a>
            <RouterLink to="/studio?tab=data" class="footer-data-link">导出数据</RouterLink>
          </div>
        </div>

        <div class="footer-bottom">
          <span>© {{ year }} {{ store.siteName }}. 保留所有权利。</span>
          <span class="footer-tech">IndexedDB · Vue 3 · Docker</span>
        </div>
      </div>
    </div>
  </footer>
</template>

<style scoped>
.site-footer {
  padding: 0 0 1.8rem;
  color: var(--ink);
}

.footer-panel {
  padding: clamp(2rem, 4vw, 3rem) clamp(1.5rem, 4vw, 3rem) 1.6rem;
  border-radius: 36px;
}

.footer-top {
  display: grid;
  grid-template-columns: 1.3fr 0.8fr 0.8fr;
  gap: 2.5rem;
  align-items: start;
  padding-bottom: 2.5rem;
}

.footer-logo {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.footer-mark {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  border-radius: 11px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2) 60%, var(--accent-3));
  color: #fff;
  font-size: 0.88rem;
  line-height: 1;
  box-shadow: 0 10px 22px -10px color-mix(in srgb, var(--accent-2) 80%, transparent);
}

.footer-brand p {
  margin-top: 1rem;
  max-width: 32ch;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.9;
}

.footer-status {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  margin-top: 1.1rem;
  padding: 0.35rem 0.8rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--ink-2);
  font-size: 0.74rem;
  font-weight: 600;
}

.footer-label {
  display: block;
  margin-bottom: 0.9rem;
  font-family: var(--font-sans);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: var(--muted);
}

.footer-nav,
.footer-socials {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.55rem;
}

.footer-nav a,
.footer-socials a {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.84rem;
  font-weight: 600;
  transition: color 0.25s ease, gap 0.25s ease, transform 0.25s ease;
}

.footer-nav a:hover,
.footer-socials a:hover {
  color: var(--accent);
  gap: 0.55rem;
  transform: translateX(2px);
}

.footer-bottom {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem 1.5rem;
  padding-top: 1.4rem;
  border-top: 1px solid var(--line);
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.74rem;
}

.footer-tech {
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

@media (max-width: 820px) {
  .footer-top {
    grid-template-columns: 1fr 1fr;
  }

  .footer-brand {
    grid-column: 1 / -1;
  }
}

@media (max-width: 520px) {
  .footer-top {
    grid-template-columns: 1fr;
    gap: 2rem;
  }
}
</style>
