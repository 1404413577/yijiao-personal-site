<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useSiteStore } from '@/stores/site'
import AppIcon from './AppIcon.vue'

const store = useSiteStore()
const route = useRoute()

const scrolled = ref(false)
const menuOpen = ref(false)

const links = [
  { to: '/', label: '首页', en: 'Home' },
  { to: '/work', label: '作品', en: 'Work' },
  { to: '/notes', label: '手记', en: 'Notes' },
  { to: '/about', label: '关于', en: 'About' },
]

function isActive(to: string): boolean {
  return to === '/' ? route.path === '/' : route.path.startsWith(to)
}

function onScroll(): void {
  scrolled.value = window.scrollY > 12
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') menuOpen.value = false
}

watch(
  () => route.fullPath,
  () => {
    menuOpen.value = false
  },
)

watch(menuOpen, (open) => {
  document.body.classList.toggle('no-scroll', open)
})

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('keydown', onKeydown)
  onScroll()
})

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('keydown', onKeydown)
  document.body.classList.remove('no-scroll')
})
</script>

<template>
  <header class="site-header" :class="{ 'is-scrolled': scrolled }">
    <div class="container">
      <div class="header-bar">
        <RouterLink to="/" class="brand" aria-label="返回首页">
          <span class="brand-mark" aria-hidden="true">✳</span>
          <span class="brand-text">
            <strong>{{ store.siteName }}</strong>
            <small>PERSONAL SITE</small>
          </span>
        </RouterLink>

        <nav class="desktop-nav" aria-label="主导航">
          <RouterLink
            v-for="link in links"
            :key="link.to"
            :to="link.to"
            class="nav-link"
            :class="{ active: isActive(link.to) }"
          >
            {{ link.label }}
          </RouterLink>
        </nav>

        <div class="header-actions">
          <button
            class="icon-btn theme-btn"
            type="button"
            :aria-label="store.settings.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
            :title="store.settings.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
            @click="store.toggleTheme()"
          >
            <AppIcon :name="store.settings.theme === 'dark' ? 'sun' : 'moon'" :size="16" />
          </button>
          <RouterLink to="/studio" class="studio-link">
            编辑网站
            <AppIcon name="arrow-up-right" :size="13" />
          </RouterLink>
          <button
            class="icon-btn menu-btn"
            type="button"
            aria-label="打开菜单"
            :aria-expanded="menuOpen"
            @click="menuOpen = true"
          >
            <AppIcon name="menu" :size="18" />
          </button>
        </div>
      </div>
    </div>

    <Transition name="menu">
      <div v-if="menuOpen" class="mobile-menu" role="dialog" aria-modal="true" aria-label="导航菜单">
        <div class="container mobile-menu-top">
          <span class="brand">
            <span class="brand-mark" aria-hidden="true">✳</span>
            <span class="brand-text"><strong>{{ store.siteName }}</strong></span>
          </span>
          <button class="icon-btn" type="button" aria-label="关闭菜单" @click="menuOpen = false">
            <AppIcon name="close" :size="18" />
          </button>
        </div>

        <nav class="container mobile-nav" aria-label="移动端导航">
          <RouterLink
            v-for="(link, index) in links"
            :key="link.to"
            :to="link.to"
            class="mobile-link"
            :class="{ active: isActive(link.to) }"
            :style="{ '--i': index }"
          >
            <span class="mobile-index">0{{ index + 1 }}</span>
            <span class="mobile-label">{{ link.label }}</span>
            <span class="mobile-en">{{ link.en }}</span>
          </RouterLink>
        </nav>

        <div class="container mobile-menu-foot">
          <RouterLink to="/studio" class="btn btn-primary" @click="menuOpen = false">
            编辑网站
            <AppIcon name="arrow-up-right" :size="14" />
          </RouterLink>
          <button class="btn btn-ghost" type="button" @click="store.toggleTheme()">
            <AppIcon :name="store.settings.theme === 'dark' ? 'sun' : 'moon'" :size="15" />
            {{ store.settings.theme === 'dark' ? '浅色模式' : '深色模式' }}
          </button>
        </div>
      </div>
    </Transition>
  </header>
</template>

<style scoped>
.site-header {
  position: sticky;
  top: 0;
  z-index: 100;
  padding-top: 14px;
  pointer-events: none;
}

.header-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1.5rem;
  height: 64px;
  padding: 0 0.85rem 0 1.1rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--header-bg);
  box-shadow: var(--shadow-sm), inset 0 1px 0 rgba(255, 255, 255, 0.5);
  backdrop-filter: blur(22px) saturate(1.5);
  -webkit-backdrop-filter: blur(22px) saturate(1.5);
  pointer-events: auto;
  transition: box-shadow 0.3s ease, background-color 0.3s ease, border-color 0.3s ease;
}

html[data-theme='dark'] .header-bar {
  box-shadow: var(--shadow-sm), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.site-header.is-scrolled .header-bar {
  box-shadow: var(--shadow-md), inset 0 1px 0 rgba(255, 255, 255, 0.5);
  background: var(--glass-strong);
}

html[data-theme='dark'] .site-header.is-scrolled .header-bar {
  box-shadow: var(--shadow-md), inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 0.65rem;
  flex: none;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  flex: none;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2) 60%, var(--accent-3));
  color: #fff;
  font-size: 0.95rem;
  line-height: 1;
  box-shadow: 0 10px 22px -10px color-mix(in srgb, var(--accent-2) 80%, transparent);
  transition: transform 0.8s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.brand:hover .brand-mark {
  transform: rotate(90deg) scale(1.05);
}

.brand-text {
  display: flex;
  flex-direction: column;
  gap: 0.05rem;
}

.brand-text strong {
  font-family: var(--font-display);
  font-size: 1.02rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.brand-text small {
  font-family: var(--font-sans);
  font-size: 0.5rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  color: var(--muted);
}

.desktop-nav {
  display: flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.25rem;
  border-radius: 999px;
  background: color-mix(in srgb, var(--ink) 5%, transparent);
}

.nav-link {
  position: relative;
  padding: 0.45rem 1rem;
  border-radius: 999px;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.84rem;
  font-weight: 650;
  transition: color 0.25s ease, background-color 0.25s ease, box-shadow 0.25s ease;
}

.nav-link:hover {
  color: var(--ink);
}

.nav-link.active {
  color: var(--ink);
  background: var(--surface);
  box-shadow: 0 4px 12px -6px rgba(20, 35, 80, 0.25);
}

html[data-theme='dark'] .nav-link.active {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: none;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 0.55rem;
  flex: none;
}

.theme-btn {
  width: 38px;
  height: 38px;
  border-color: transparent;
  background: transparent;
  box-shadow: none;
}

.theme-btn:hover {
  border-color: var(--glass-border);
  background: var(--glass);
}

.studio-link {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.58rem 1rem;
  border-radius: 999px;
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 82%, #0a6b62), var(--accent-2));
  color: var(--btn-primary-ink);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 700;
  box-shadow: 0 10px 24px -12px color-mix(in srgb, var(--accent-2) 80%, transparent);
  transition: transform 0.25s ease, box-shadow 0.25s ease, filter 0.25s ease;
}

.studio-link:hover {
  transform: translateY(-2px);
  filter: saturate(1.1);
  box-shadow: 0 16px 30px -12px color-mix(in srgb, var(--accent-2) 85%, transparent);
}

.menu-btn {
  display: none;
  width: 38px;
  height: 38px;
  border-color: transparent;
  background: transparent;
  box-shadow: none;
}

.mobile-menu {
  position: fixed;
  inset: 0;
  z-index: 200;
  display: flex;
  flex-direction: column;
  background: var(--bg);
  background-image: radial-gradient(circle at 12% 8%, color-mix(in srgb, var(--accent) 30%, transparent), transparent 42%),
    radial-gradient(circle at 88% 82%, color-mix(in srgb, var(--accent-2) 30%, transparent), transparent 44%);
  overflow-y: auto;
  pointer-events: auto;
}

.mobile-menu-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: var(--header-h);
  flex: none;
}

.mobile-nav {
  display: flex;
  flex-direction: column;
  padding-top: 1.5rem;
}

.mobile-link {
  display: flex;
  align-items: baseline;
  gap: 1rem;
  padding: 1.1rem 0.25rem;
  border-top: 1px solid var(--line);
  animation: menu-item 0.6s cubic-bezier(0.2, 0.7, 0.2, 1) both;
  animation-delay: calc(var(--i) * 70ms + 60ms);
}

.mobile-link:last-child {
  border-bottom: 1px solid var(--line);
}

.mobile-index {
  font-family: var(--font-sans);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--muted);
}

.mobile-label {
  flex: 1;
  font-family: var(--font-display);
  font-size: clamp(2.2rem, 10vw, 3.2rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1.15;
}

.mobile-link.active .mobile-label {
  background: linear-gradient(115deg, var(--accent), var(--accent-2) 55%, var(--accent-3));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.mobile-en {
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
}

.mobile-menu-foot {
  display: flex;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding-top: 2.5rem;
  padding-bottom: 2.5rem;
}

@keyframes menu-item {
  from {
    opacity: 0;
    transform: translateY(14px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.menu-enter-active,
.menu-leave-active {
  transition: opacity 0.3s ease;
}

.menu-enter-from,
.menu-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .desktop-nav {
    display: none;
  }

  .menu-btn {
    display: inline-grid;
  }
}

@media (max-width: 540px) {
  .studio-link {
    display: none;
  }

  .header-bar {
    padding: 0 0.6rem 0 0.85rem;
    height: 58px;
  }

  .site-header {
    padding-top: 10px;
  }
}
</style>
