<script setup lang="ts">
import { computed, useId } from 'vue'
import type { CoverId } from '@/types'
import { getCover } from '@/config/theme'

const props = withDefaults(
  defineProps<{
    cover: CoverId
    index?: number
    title?: string
  }>(),
  { index: 1, title: '' },
)

const palette = computed(() => getCover(props.cover))
const variant = computed(() => (Math.max(1, props.index) - 1) % 4)
const indexLabel = computed(() => String(Math.max(1, props.index)).padStart(2, '0'))
const gridId = `cover-grid-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
const glowId = `cover-glow-${useId().replace(/[^a-zA-Z0-9_-]/g, '')}`
</script>

<template>
  <div
    class="cover-art"
    :style="{
      background: `linear-gradient(135deg, ${palette.bg} 0%, ${palette.bg2} 100%)`,
      color: palette.fg,
    }"
    role="img"
    :aria-label="title ? `${title} 的封面图` : '作品封面图'"
  >
    <svg class="cover-svg" viewBox="0 0 600 400" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
      <defs>
        <radialGradient :id="glowId" cx="50%" cy="50%" r="50%">
          <stop offset="0%" :stop-color="palette.accent" stop-opacity="0.85" />
          <stop offset="100%" :stop-color="palette.accent" stop-opacity="0" />
        </radialGradient>
      </defs>

      <template v-if="variant === 0">
        <circle cx="430" cy="196" r="190" :fill="`url(#${glowId})`" opacity="0.55" />
        <circle cx="430" cy="196" r="128" :fill="palette.accent" opacity="0.94" />
        <circle
          cx="430"
          cy="196"
          r="94"
          fill="none"
          :stroke="palette.fg"
          stroke-width="1.4"
          stroke-dasharray="2 10"
          stroke-linecap="round"
          opacity="0.8"
        />
        <circle cx="430" cy="196" r="56" :fill="palette.bg" opacity="0.92" />
        <circle cx="430" cy="196" r="20" :fill="palette.fg" />
        <rect x="64" y="70" width="164" height="104" rx="22" :fill="palette.fg" opacity="0.16" />
        <rect
          x="64"
          y="70"
          width="164"
          height="104"
          rx="22"
          fill="none"
          :stroke="palette.fg"
          stroke-width="1.2"
          opacity="0.4"
        />
        <path d="M88 108h72M88 132h44" :stroke="palette.fg" stroke-width="5" stroke-linecap="round" opacity="0.85" />
        <circle cx="112" cy="264" r="7" :fill="palette.fg" opacity="0.9" />
        <circle cx="146" cy="264" r="7" :fill="palette.fg" opacity="0.5" />
        <circle cx="180" cy="264" r="7" :fill="palette.fg" opacity="0.28" />
      </template>

      <template v-else-if="variant === 1">
        <defs>
          <pattern :id="gridId" width="44" height="44" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.2" :fill="palette.fg" opacity="0.28" />
          </pattern>
        </defs>
        <rect width="600" height="400" :fill="`url(#${gridId})`" />
        <circle cx="470" cy="80" r="150" :fill="`url(#${glowId})`" opacity="0.5" />
        <rect
          x="340"
          y="64"
          width="184"
          height="264"
          rx="30"
          :fill="palette.fg"
          opacity="0.18"
          transform="rotate(8 432 196)"
        />
        <rect
          x="340"
          y="64"
          width="184"
          height="264"
          rx="30"
          fill="none"
          :stroke="palette.fg"
          stroke-width="1.4"
          opacity="0.5"
          transform="rotate(8 432 196)"
        />
        <rect
          x="366"
          y="96"
          width="132"
          height="132"
          rx="24"
          :fill="palette.accent"
          opacity="0.95"
          transform="rotate(8 432 196)"
        />
        <circle cx="170" cy="240" r="84" :fill="palette.fg" opacity="0.94" />
        <circle cx="170" cy="240" r="40" :fill="palette.bg" opacity="0.9" />
        <circle cx="170" cy="240" r="12" :fill="palette.accent" />
        <path d="M64 86h120M64 110h72" :stroke="palette.fg" stroke-width="6" stroke-linecap="round" opacity="0.8" />
      </template>

      <template v-else-if="variant === 2">
        <circle cx="486" cy="94" r="120" :fill="`url(#${glowId})`" opacity="0.6" />
        <circle cx="486" cy="94" r="48" :fill="palette.accent" opacity="0.95" />
        <path
          d="M116 400V276a158 158 0 0 1 316 0v124"
          fill="none"
          :stroke="palette.fg"
          stroke-width="16"
          stroke-linecap="round"
          opacity="0.9"
        />
        <path
          d="M174 400V284a100 100 0 0 1 200 0v116"
          fill="none"
          :stroke="palette.accent"
          stroke-width="12"
          stroke-linecap="round"
        />
        <path d="M226 400V296a48 48 0 0 1 96 0v104Z" :fill="palette.fg" opacity="0.92" />
        <circle cx="72" cy="98" r="7" :fill="palette.fg" opacity="0.9" />
        <path d="M72 122v46" :stroke="palette.fg" stroke-width="1.4" stroke-dasharray="2 8" stroke-linecap="round" opacity="0.7" />
      </template>

      <template v-else>
        <circle cx="122" cy="102" r="120" :fill="`url(#${glowId})`" opacity="0.55" />
        <circle cx="122" cy="102" r="44" :fill="palette.accent" opacity="0.95" />
        <path
          d="M-20 232C100 170 180 288 300 230S500 170 640 240V420H-20Z"
          :fill="palette.fg"
          opacity="0.92"
        />
        <path
          d="M-20 292C100 232 200 348 320 290S520 232 640 300V420H-20Z"
          :fill="palette.accent"
          opacity="0.94"
        />
        <path
          d="M-20 350C120 300 220 396 360 350S540 300 640 360V420H-20Z"
          :fill="palette.bg"
          opacity="0.85"
        />
        <circle cx="500" cy="90" r="7" :fill="palette.fg" opacity="0.9" />
        <circle cx="530" cy="90" r="7" :fill="palette.fg" opacity="0.45" />
        <path d="M474 122h88" :stroke="palette.fg" stroke-width="1.4" opacity="0.5" />
      </template>
    </svg>

    <div class="cover-top">
      <span class="cover-label">PLATE</span>
      <span class="cover-star">✳</span>
    </div>
    <div class="cover-index">{{ indexLabel }}</div>
    <div class="cover-sheen" aria-hidden="true"></div>
  </div>
</template>

<style scoped>
.cover-art {
  position: relative;
  width: 100%;
  height: 100%;
  overflow: hidden;
  isolation: isolate;
}

.cover-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  transition: transform 1s cubic-bezier(0.2, 0.7, 0.2, 1);
}

.cover-top {
  position: absolute;
  top: 18px;
  left: 20px;
  right: 20px;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.cover-label {
  padding: 0.28rem 0.65rem;
  border: 1px solid color-mix(in srgb, currentColor 35%, transparent);
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 12%, transparent);
  font-family: var(--font-sans);
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.2em;
  opacity: 0.9;
  backdrop-filter: blur(8px);
  -webkit-backdrop-filter: blur(8px);
}

.cover-star {
  font-size: 0.86rem;
  line-height: 1;
  opacity: 0.85;
}

.cover-index {
  position: absolute;
  left: 20px;
  bottom: 16px;
  z-index: 3;
  font-family: var(--font-display);
  font-size: clamp(1.9rem, 3.6vw, 3rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.04em;
  opacity: 0.92;
}

.cover-sheen {
  position: absolute;
  inset: 0;
  z-index: 1;
  pointer-events: none;
  background: linear-gradient(135deg, rgba(255, 255, 255, 0.28) 0%, transparent 42%, transparent 70%, rgba(255, 255, 255, 0.12) 100%);
}
</style>
