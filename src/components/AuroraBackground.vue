<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const rootRef = ref<HTMLElement | null>(null)
const cursorActive = ref(false)
let frame = 0
let pointerX = 0
let pointerY = 0

function handlePointerMove(event: PointerEvent): void {
  if (event.pointerType === 'touch') return
  pointerX = event.clientX
  pointerY = event.clientY
  if (frame) return
  frame = window.requestAnimationFrame(() => {
    frame = 0
    const element = rootRef.value
    if (!element) return
    element.style.setProperty('--cursor-x', `${pointerX}px`)
    element.style.setProperty('--cursor-y', `${pointerY}px`)
    cursorActive.value = true
  })
}

function handlePointerLeave(): void {
  cursorActive.value = false
}

onMounted(() => {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
  if (window.matchMedia('(hover: none)').matches) return
  window.addEventListener('pointermove', handlePointerMove, { passive: true })
  window.addEventListener('pointerleave', handlePointerLeave)
})

onBeforeUnmount(() => {
  if (frame) window.cancelAnimationFrame(frame)
  window.removeEventListener('pointermove', handlePointerMove)
  window.removeEventListener('pointerleave', handlePointerLeave)
})
</script>

<template>
  <div ref="rootRef" class="aurora-bg" aria-hidden="true">
    <span class="aurora-ring"></span>
    <span class="aurora-blob blob-1"></span>
    <span class="aurora-blob blob-2"></span>
    <span class="aurora-blob blob-3"></span>
    <span class="aurora-blob blob-4"></span>
    <span class="aurora-beam beam-1"></span>
    <span class="aurora-beam beam-2"></span>
    <span class="aurora-grid"></span>
    <span class="aurora-cursor" :class="{ active: cursorActive }"></span>
  </div>
</template>

<style scoped>
.aurora-bg {
  position: fixed;
  inset: 0;
  z-index: -1;
  overflow: hidden;
  pointer-events: none;
  background: var(--bg);
  transition: background-color 0.4s ease;
}

.aurora-ring {
  position: absolute;
  top: -46vh;
  left: 50%;
  width: min(118vw, 1500px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    transparent 0deg 34deg,
    color-mix(in srgb, var(--accent) 42%, transparent) 72deg,
    transparent 118deg,
    color-mix(in srgb, var(--accent-2) 42%, transparent) 176deg,
    transparent 228deg,
    color-mix(in srgb, var(--accent-3) 42%, transparent) 286deg,
    transparent 340deg
  );
  filter: blur(46px);
  opacity: 0.55;
  transform: translateX(-50%);
  mask-image: radial-gradient(circle, transparent 42%, black 58%, transparent 78%);
  -webkit-mask-image: radial-gradient(circle, transparent 42%, black 58%, transparent 78%);
  animation: aurora-ring 48s linear infinite;
  will-change: transform;
}

.aurora-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.6;
  will-change: transform;
}

.blob-1 {
  top: -14%;
  left: -8%;
  width: 46vw;
  height: 46vw;
  min-width: 360px;
  min-height: 360px;
  background: radial-gradient(circle at 32% 32%, var(--accent), transparent 68%);
  animation: aurora-1 22s ease-in-out infinite alternate;
}

.blob-2 {
  top: 4%;
  right: -12%;
  width: 44vw;
  height: 44vw;
  min-width: 340px;
  min-height: 340px;
  background: radial-gradient(circle at 42% 42%, var(--accent-2), transparent 68%);
  animation: aurora-2 26s ease-in-out infinite alternate;
}

.blob-3 {
  bottom: -18%;
  left: 18%;
  width: 40vw;
  height: 40vw;
  min-width: 320px;
  min-height: 320px;
  background: radial-gradient(circle at 50% 50%, var(--accent-3), transparent 68%);
  animation: aurora-3 30s ease-in-out infinite alternate;
}

.blob-4 {
  right: 12%;
  bottom: 8%;
  width: 24vw;
  height: 24vw;
  min-width: 220px;
  min-height: 220px;
  background: radial-gradient(circle at 50% 50%, #ffb86b, transparent 68%);
  opacity: 0.32;
  animation: aurora-4 24s ease-in-out infinite alternate;
}

.aurora-beam {
  position: absolute;
  width: 150vw;
  height: 16vh;
  border-radius: 999px;
  background: linear-gradient(
    90deg,
    transparent 0%,
    color-mix(in srgb, var(--accent) 28%, transparent) 34%,
    color-mix(in srgb, var(--accent-2) 30%, transparent) 52%,
    transparent 100%
  );
  filter: blur(46px);
  opacity: 0.5;
  mix-blend-mode: screen;
  will-change: transform;
}

.beam-1 {
  top: 12%;
  left: -20%;
  transform: rotate(-22deg);
  animation: aurora-beam-1 18s ease-in-out infinite alternate;
}

.beam-2 {
  top: 56%;
  right: -24%;
  transform: rotate(18deg);
  opacity: 0.28;
  animation: aurora-beam-2 22s ease-in-out infinite alternate;
}

.aurora-grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(color-mix(in srgb, var(--ink) 14%, transparent) 1px, transparent 1px);
  background-size: 34px 34px;
  opacity: 0.45;
  mask-image: radial-gradient(ellipse at 50% 28%, black 0%, transparent 72%);
  -webkit-mask-image: radial-gradient(ellipse at 50% 28%, black 0%, transparent 72%);
}

.aurora-cursor {
  position: absolute;
  inset: 0;
  background: radial-gradient(
    620px circle at var(--cursor-x, 50%) var(--cursor-y, 50%),
    color-mix(in srgb, var(--accent) 24%, transparent),
    color-mix(in srgb, var(--accent-2) 12%, transparent) 34%,
    transparent 68%
  );
  opacity: 0;
  transition: opacity 0.6s ease;
  mix-blend-mode: screen;
}

.aurora-cursor.active {
  opacity: 1;
}

html[data-theme='dark'] .aurora-blob {
  opacity: 0.44;
  filter: blur(100px);
}

html[data-theme='dark'] .aurora-grid {
  opacity: 0.35;
}

html[data-theme='dark'] .aurora-ring {
  opacity: 0.5;
}

html[data-theme='dark'] .aurora-cursor {
  opacity: 0;
}

html[data-theme='dark'] .aurora-cursor.active {
  opacity: 0.85;
}

@keyframes aurora-ring {
  to {
    transform: translateX(-50%) rotate(360deg);
  }
}

@keyframes aurora-1 {
  0% {
    transform: translate3d(0, 0, 0) scale(1);
  }
  100% {
    transform: translate3d(8vw, 6vh, 0) scale(1.12);
  }
}

@keyframes aurora-2 {
  0% {
    transform: translate3d(0, 0, 0) scale(1.05);
  }
  100% {
    transform: translate3d(-7vw, 10vh, 0) scale(0.94);
  }
}

@keyframes aurora-3 {
  0% {
    transform: translate3d(0, 0, 0) scale(0.95);
  }
  100% {
    transform: translate3d(10vw, -8vh, 0) scale(1.1);
  }
}

@keyframes aurora-4 {
  0% {
    transform: translate3d(0, 0, 0);
  }
  100% {
    transform: translate3d(-6vw, -10vh, 0);
  }
}

@keyframes aurora-beam-1 {
  0% {
    transform: translate3d(-4vw, 0, 0) rotate(-22deg);
  }
  100% {
    transform: translate3d(10vw, 8vh, 0) rotate(-16deg);
  }
}

@keyframes aurora-beam-2 {
  0% {
    transform: translate3d(4vw, 0, 0) rotate(18deg);
  }
  100% {
    transform: translate3d(-10vw, -8vh, 0) rotate(24deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .aurora-ring,
  .aurora-blob,
  .aurora-beam {
    animation: none;
  }

  .aurora-cursor {
    display: none;
  }
}
</style>
