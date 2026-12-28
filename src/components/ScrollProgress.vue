<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const progress = ref(0)
let frame = 0

function update(): void {
  frame = 0
  const doc = document.documentElement
  const max = doc.scrollHeight - window.innerHeight
  progress.value = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0
}

function schedule(): void {
  if (frame) return
  frame = window.requestAnimationFrame(update)
}

onMounted(() => {
  update()
  window.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
})

onBeforeUnmount(() => {
  if (frame) window.cancelAnimationFrame(frame)
  window.removeEventListener('scroll', schedule)
  window.removeEventListener('resize', schedule)
})
</script>

<template>
  <div class="scroll-progress" aria-hidden="true">
    <span class="scroll-progress-bar" :style="{ transform: `scaleX(${progress})` }"></span>
  </div>
</template>

<style scoped>
.scroll-progress {
  position: fixed;
  inset: 0 0 auto;
  z-index: 120;
  height: 3px;
  pointer-events: none;
  background: color-mix(in srgb, var(--ink) 6%, transparent);
}

.scroll-progress-bar {
  display: block;
  width: 100%;
  height: 100%;
  transform-origin: 0 50%;
  background: linear-gradient(90deg, var(--accent), var(--accent-2) 52%, var(--accent-3));
  box-shadow: 0 0 18px color-mix(in srgb, var(--accent-2) 70%, transparent);
  transition: transform 0.08s linear;
}
</style>
