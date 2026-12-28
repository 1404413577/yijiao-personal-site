<script setup lang="ts">
import { onBeforeUnmount, watch } from 'vue'
import { lockScroll, unlockScroll } from '@/composables/useScrollLock'
import AppIcon from '@/components/AppIcon.vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    eyebrow?: string
    subtitle?: string
    size?: 'md' | 'lg'
  }>(),
  { eyebrow: '', subtitle: '', size: 'md' },
)

const emit = defineEmits<{ close: [] }>()

let locked = false

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.open) emit('close')
}

watch(
  () => props.open,
  (open) => {
    if (open) {
      if (!locked) {
        lockScroll()
        locked = true
      }
      window.addEventListener('keydown', onKeydown)
    } else {
      window.removeEventListener('keydown', onKeydown)
      if (locked) {
        unlockScroll()
        locked = false
      }
    }
  },
  { immediate: true },
)

onBeforeUnmount(() => {
  window.removeEventListener('keydown', onKeydown)
  if (locked) unlockScroll()
})
</script>

<template>
  <Teleport to="body">
    <Transition name="drawer">
      <div v-if="open" class="drawer-overlay" role="presentation" @mousedown.self="emit('close')">
        <aside
          class="drawer-panel"
          :class="`drawer-${size}`"
          role="dialog"
          aria-modal="true"
          :aria-label="title"
        >
          <header class="drawer-head">
            <div class="drawer-head-copy">
              <span v-if="eyebrow" class="eyebrow">{{ eyebrow }}</span>
              <h2 class="display">{{ title }}</h2>
              <p v-if="subtitle">{{ subtitle }}</p>
            </div>
            <button class="icon-btn" type="button" aria-label="关闭编辑面板" @click="emit('close')">
              <AppIcon name="close" :size="18" />
            </button>
          </header>

          <div class="drawer-body">
            <slot />
          </div>

          <footer class="drawer-foot">
            <slot name="footer" />
          </footer>
        </aside>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.drawer-overlay {
  position: fixed;
  inset: 0;
  z-index: 2500;
  display: flex;
  justify-content: flex-end;
  background: rgba(7, 11, 24, 0.45);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.drawer-panel {
  display: flex;
  flex-direction: column;
  width: min(100%, 680px);
  height: 100%;
  border-left: 1px solid var(--glass-border);
  background: var(--bg);
  box-shadow: var(--shadow-lg);
}

.drawer-panel.drawer-lg {
  width: min(100%, 780px);
}

.drawer-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 1rem;
  flex: none;
  padding: 1.5rem 1.75rem 1.2rem;
  border-bottom: 1px solid var(--line);
  background: var(--glass-strong);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

.drawer-head-copy {
  min-width: 0;
}

.drawer-head h2 {
  margin-top: 0.55rem;
  font-size: clamp(1.4rem, 2.6vw, 1.75rem);
  line-height: 1.2;
}

.drawer-head p {
  margin-top: 0.35rem;
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.6;
}

.drawer-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem 1.75rem 2rem;
  overscroll-behavior: contain;
}

.drawer-foot {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  flex-wrap: wrap;
  gap: 0.6rem;
  flex: none;
  padding: 1rem 1.75rem;
  border-top: 1px solid var(--line);
  background: var(--glass-strong);
  backdrop-filter: blur(20px);
  -webkit-backdrop-filter: blur(20px);
}

.drawer-enter-active,
.drawer-leave-active {
  transition: opacity 0.25s ease;
}

.drawer-enter-active .drawer-panel,
.drawer-leave-active .drawer-panel {
  transition: transform 0.32s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.drawer-enter-from,
.drawer-leave-to {
  opacity: 0;
}

.drawer-enter-from .drawer-panel,
.drawer-leave-to .drawer-panel {
  transform: translateX(100%);
}

@media (max-width: 560px) {
  .drawer-head {
    padding: 1.1rem 1.1rem 0.95rem;
  }

  .drawer-body {
    padding: 1.1rem 1.1rem 1.6rem;
  }

  .drawer-foot {
    padding: 0.85rem 1.1rem;
  }

  .drawer-foot :deep(.btn) {
    flex: 1;
  }
}
</style>
