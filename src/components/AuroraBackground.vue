<template>
  <div class="aurora-bg" aria-hidden="true">
    <span class="aurora-blob blob-1"></span>
    <span class="aurora-blob blob-2"></span>
    <span class="aurora-blob blob-3"></span>
    <span class="aurora-blob blob-4"></span>
    <span class="aurora-grid"></span>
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

.aurora-blob {
  position: absolute;
  border-radius: 50%;
  filter: blur(90px);
  opacity: 0.5;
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

.aurora-grid {
  position: absolute;
  inset: 0;
  background-image: radial-gradient(color-mix(in srgb, var(--ink) 14%, transparent) 1px, transparent 1px);
  background-size: 34px 34px;
  opacity: 0.45;
  mask-image: radial-gradient(ellipse at 50% 28%, black 0%, transparent 72%);
  -webkit-mask-image: radial-gradient(ellipse at 50% 28%, black 0%, transparent 72%);
}

html[data-theme='dark'] .aurora-blob {
  opacity: 0.36;
  filter: blur(100px);
}

html[data-theme='dark'] .aurora-grid {
  opacity: 0.35;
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
</style>
