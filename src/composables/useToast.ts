import { ref } from 'vue'

export type ToastTone = 'success' | 'error' | 'info'

export interface ToastItem {
  id: number
  message: string
  tone: ToastTone
}

const toasts = ref<ToastItem[]>([])
let sequence = 0

function dismiss(id: number): void {
  toasts.value = toasts.value.filter((item) => item.id !== id)
}

function push(message: string, tone: ToastTone = 'success', duration = 3200): number {
  const id = ++sequence
  toasts.value = [...toasts.value.slice(-2), { id, message, tone }]
  window.setTimeout(() => dismiss(id), duration)
  return id
}

export function useToast() {
  return {
    toasts,
    dismiss,
    success: (message: string) => push(message, 'success'),
    error: (message: string) => push(message, 'error', 4600),
    info: (message: string) => push(message, 'info', 3600),
  }
}
