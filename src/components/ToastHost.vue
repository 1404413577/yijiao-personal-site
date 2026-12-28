<script setup lang="ts">
import { useToast } from '@/composables/useToast'
import AppIcon from './AppIcon.vue'

const { toasts, dismiss } = useToast()

function iconFor(tone: string): string {
  if (tone === 'error') return 'circle-alert'
  if (tone === 'info') return 'info'
  return 'circle-check'
}
</script>

<template>
  <div class="toast-host" aria-live="polite" aria-atomic="false">
    <TransitionGroup name="toast">
      <div v-for="item in toasts" :key="item.id" class="toast glass" :class="`toast-${item.tone}`" role="status">
        <span class="toast-icon"><AppIcon :name="iconFor(item.tone)" :size="16" /></span>
        <span class="toast-message">{{ item.message }}</span>
        <button class="toast-close" type="button" aria-label="关闭提示" @click="dismiss(item.id)">
          <AppIcon name="close" :size="13" />
        </button>
      </div>
    </TransitionGroup>
  </div>
</template>

<style scoped>
.toast-host {
  position: fixed;
  right: 24px;
  bottom: 24px;
  z-index: 5000;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.5rem;
  width: min(400px, calc(100vw - 2rem));
  pointer-events: none;
}

.toast {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  width: 100%;
  padding: 0.85rem 0.95rem;
  border-radius: 18px;
  background: var(--glass-strong);
  color: var(--ink);
  box-shadow: var(--shadow-md);
  font-family: var(--font-sans);
  font-size: 0.82rem;
  font-weight: 550;
  line-height: 1.6;
  pointer-events: auto;
}

.toast-icon {
  flex: none;
  margin-top: 2px;
  color: var(--accent);
}

.toast-error .toast-icon {
  color: var(--danger);
}

.toast-message {
  flex: 1;
  overflow-wrap: anywhere;
}

.toast-close {
  flex: none;
  display: grid;
  place-items: center;
  width: 22px;
  height: 22px;
  margin-top: 1px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: transparent;
  color: var(--muted);
  transition: color 0.2s ease, background-color 0.2s ease;
}

.toast-close:hover {
  color: var(--ink);
  background: var(--glass);
}

.toast-enter-active,
.toast-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}

.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px) scale(0.97);
}

@media (max-width: 560px) {
  .toast-host {
    right: 50%;
    bottom: 16px;
    align-items: center;
    transform: translateX(50%);
  }
}
</style>
