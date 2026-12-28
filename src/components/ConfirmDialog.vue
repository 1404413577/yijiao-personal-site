<script setup lang="ts">
import { nextTick, onBeforeUnmount, ref, watch } from 'vue'
import { lockScroll, unlockScroll } from '@/composables/useScrollLock'
import AppIcon from './AppIcon.vue'

const props = withDefaults(
  defineProps<{
    open: boolean
    title: string
    message: string
    confirmText?: string
    cancelText?: string
    tone?: 'primary' | 'danger'
    busy?: boolean
  }>(),
  { confirmText: '确认', cancelText: '取消', tone: 'primary', busy: false },
)

const emit = defineEmits<{ confirm: []; cancel: [] }>()

const confirmButton = ref<HTMLButtonElement | null>(null)
let locked = false

function cancel(): void {
  if (props.busy) return
  emit('cancel')
}

function onKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape' && props.open) cancel()
}

watch(
  () => props.open,
  async (open) => {
    if (open) {
      if (!locked) {
        lockScroll()
        locked = true
      }
      window.addEventListener('keydown', onKeydown)
      await nextTick()
      confirmButton.value?.focus()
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
    <Transition name="modal">
      <div v-if="open" class="modal-overlay" role="presentation" @mousedown.self="cancel">
        <div class="confirm-card glass" role="alertdialog" aria-modal="true" :aria-label="title">
          <div class="confirm-icon" :class="tone">
            <AppIcon :name="tone === 'danger' ? 'alert' : 'info'" :size="18" />
          </div>
          <h3 class="confirm-title display">{{ title }}</h3>
          <p class="confirm-message">{{ message }}</p>
          <div class="confirm-actions">
            <button class="btn btn-ghost btn-sm" type="button" :disabled="busy" @click="cancel">
              {{ cancelText }}
            </button>
            <button
              ref="confirmButton"
              class="btn btn-sm"
              :class="tone === 'danger' ? 'btn-danger' : 'btn-primary'"
              type="button"
              :disabled="busy"
              @click="emit('confirm')"
            >
              {{ busy ? '处理中…' : confirmText }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  z-index: 3000;
  display: grid;
  place-items: center;
  padding: 1.25rem;
  background: rgba(7, 11, 24, 0.42);
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.confirm-card {
  width: min(100%, 430px);
  padding: 2rem;
  border-radius: 28px;
  background: var(--glass-strong);
  color: var(--ink);
  box-shadow: var(--shadow-lg);
}

.confirm-icon {
  display: grid;
  place-items: center;
  width: 44px;
  height: 44px;
  margin-bottom: 1.2rem;
  border-radius: 14px;
  background: var(--accent-soft);
  color: var(--accent);
}

.confirm-icon.danger {
  background: var(--danger-soft);
  color: var(--danger);
}

.confirm-title {
  font-size: 1.4rem;
}

.confirm-message {
  margin-top: 0.7rem;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.85;
}

.confirm-actions {
  display: flex;
  justify-content: flex-end;
  gap: 0.6rem;
  margin-top: 1.8rem;
}

.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.22s ease;
}

.modal-enter-active .confirm-card,
.modal-leave-active .confirm-card {
  transition: transform 0.25s cubic-bezier(0.2, 0.7, 0.2, 1), opacity 0.22s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-from .confirm-card,
.modal-leave-to .confirm-card {
  opacity: 0;
  transform: translateY(10px) scale(0.97);
}

@media (max-width: 480px) {
  .confirm-card {
    padding: 1.5rem;
  }

  .confirm-actions {
    flex-direction: column-reverse;
  }

  .confirm-actions .btn {
    width: 100%;
  }
}
</style>
