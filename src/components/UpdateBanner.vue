<script setup lang="ts">
import { useSiteStore } from '@/stores/site'
import { formatDateTime } from '@/utils/format'
import { useToast } from '@/composables/useToast'
import AppIcon from './AppIcon.vue'

const store = useSiteStore()
const toast = useToast()

async function syncNow(): Promise<void> {
  try {
    await store.syncUpdate()
  } catch (error) {
    toast.error(`同步失败：${error instanceof Error ? error.message : String(error)}`)
  }
}

async function dismiss(): Promise<void> {
  await store.dismissUpdate()
}
</script>

<template>
  <Transition name="banner">
    <div v-if="store.updateAvailable" class="update-wrap" role="status">
      <div class="container">
        <div class="update-banner glass">
          <span class="update-icon"><AppIcon name="sparkle" :size="14" /></span>
          <p>
            站点有新的发布版本
            <span class="update-time">{{ formatDateTime(store.updateAvailable.generatedAt) }}</span>
          </p>
          <div class="update-actions">
            <button class="btn btn-primary btn-sm" type="button" @click="syncNow">立即同步</button>
            <button class="btn btn-ghost btn-sm" type="button" @click="dismiss">暂不</button>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.update-wrap {
  padding-top: 0.75rem;
}

.update-banner {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.55rem 0.65rem 0.55rem 1rem;
  border-radius: 999px;
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.8rem;
}

.update-icon {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 50%;
  background: var(--accent-soft);
  color: var(--accent);
}

.update-banner p {
  flex: 1;
  font-weight: 600;
  line-height: 1.5;
}

.update-time {
  margin-left: 0.5rem;
  font-size: 0.7rem;
  font-weight: 500;
  color: var(--muted);
}

.update-actions {
  display: flex;
  gap: 0.4rem;
  flex: none;
}

.update-actions .btn {
  padding: 0.45rem 0.85rem;
  font-size: 0.76rem;
}

.banner-enter-active,
.banner-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.banner-enter-from,
.banner-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

@media (max-width: 640px) {
  .update-banner {
    flex-wrap: wrap;
    padding: 0.75rem 0.9rem;
    border-radius: 22px;
  }

  .update-banner p {
    flex-basis: calc(100% - 38px);
  }

  .update-actions {
    margin-left: 34px;
  }
}
</style>
