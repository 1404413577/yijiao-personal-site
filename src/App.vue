<script setup lang="ts">
import { computed, watchEffect } from 'vue'
import { useRoute } from 'vue-router'
import { useSiteStore } from '@/stores/site'
import AuroraBackground from '@/components/AuroraBackground.vue'
import ScrollProgress from '@/components/ScrollProgress.vue'
import SiteHeader from '@/components/SiteHeader.vue'
import SiteFooter from '@/components/SiteFooter.vue'
import ContactCta from '@/components/ContactCta.vue'
import UpdateBanner from '@/components/UpdateBanner.vue'
import ToastHost from '@/components/ToastHost.vue'
import OnboardingModal from '@/components/OnboardingModal.vue'
import AppIcon from '@/components/AppIcon.vue'

const store = useSiteStore()
const route = useRoute()

const isStudio = computed(() => route.meta.chrome === false)
const showOnboarding = computed(() => store.showOnboarding && route.name === 'home')

function reloadPage(): void {
  window.location.reload()
}

watchEffect(() => {
  const base = store.siteName
  const title = route.meta.title as string | undefined
  if (route.name === 'home') document.title = `${base} · 个人主页`
  else if (title) document.title = `${title} · ${base}`
  else document.title = base
})
</script>

<template>
  <div class="app-shell">
    <AuroraBackground />
    <ScrollProgress v-if="!isStudio" />

    <template v-if="!store.fatalError">
      <SiteHeader v-if="!isStudio" />
      <UpdateBanner v-if="!isStudio" />

      <main :class="{ 'site-main': !isStudio }">
        <RouterView v-slot="{ Component, route: currentRoute }">
          <Transition name="page" mode="out-in">
            <component :is="Component" :key="currentRoute.path" />
          </Transition>
        </RouterView>
      </main>

      <template v-if="!isStudio">
        <ContactCta />
        <SiteFooter />
      </template>

      <OnboardingModal v-if="showOnboarding" />
    </template>

    <div v-else class="fatal-screen">
      <div class="fatal-card glass">
        <span class="fatal-mark" aria-hidden="true">✳</span>
        <span class="eyebrow">STORAGE UNAVAILABLE</span>
        <h1 class="display">无法打开本地数据</h1>
        <p>{{ store.fatalError }}</p>
        <p class="fatal-hint">
          这个网站使用浏览器自带的 IndexedDB 保存全部内容。请确认没有禁用站点数据，或换一个现代浏览器再试一次。
        </p>
        <button class="btn btn-primary" type="button" @click="reloadPage">
          <AppIcon name="refresh" :size="16" />
          重新加载
        </button>
      </div>
    </div>

    <ToastHost />
  </div>
</template>

<style scoped>
.app-shell {
  display: flex;
  flex-direction: column;
  min-height: 100vh;
}

.site-main {
  flex: 1;
}

.fatal-screen {
  display: grid;
  place-items: center;
  flex: 1;
  min-height: 100vh;
  padding: 1.5rem;
}

.fatal-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  width: min(100%, 560px);
  padding: clamp(2rem, 4vw, 3rem);
  border-radius: var(--radius);
}

.fatal-mark {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  border-radius: 16px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-size: 1.3rem;
  line-height: 1;
  box-shadow: 0 16px 32px -14px color-mix(in srgb, var(--accent-2) 70%, transparent);
}

.fatal-card h1 {
  font-size: clamp(1.8rem, 4vw, 2.4rem);
}

.fatal-card p {
  color: var(--ink-2);
  font-size: 0.92rem;
  line-height: 1.9;
}

.fatal-hint {
  color: var(--muted) !important;
  font-size: 0.86rem !important;
}
</style>
