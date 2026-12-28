<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(
  defineProps<{
    items: string[]
    reverse?: boolean
    speed?: number
  }>(),
  { reverse: false, speed: 42 },
)

const loop = computed(() => [...props.items, ...props.items])
</script>

<template>
  <div
    class="tech-marquee"
    :class="{ 'is-reverse': reverse }"
    :style="{ '--marquee-speed': `${speed}s` }"
    aria-hidden="true"
  >
    <div class="tech-marquee-track">
      <span v-for="(item, index) in loop" :key="`${item}-${index}`" class="tech-marquee-item">
        <span class="tech-marquee-dot"></span>
        {{ item }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.tech-marquee {
  position: relative;
  overflow: hidden;
  padding: 0.35rem 0;
  mask-image: linear-gradient(to right, transparent, black 7%, black 93%, transparent);
  -webkit-mask-image: linear-gradient(to right, transparent, black 7%, black 93%, transparent);
}

.tech-marquee-track {
  display: flex;
  width: max-content;
  animation: tech-marquee var(--marquee-speed, 42s) linear infinite;
  will-change: transform;
}

.tech-marquee.is-reverse .tech-marquee-track {
  animation-direction: reverse;
}

.tech-marquee-item {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  margin-right: 0.55rem;
  padding: 0.42rem 0.8rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: color-mix(in srgb, var(--glass-strong) 72%, transparent);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.76rem;
  font-weight: 650;
  white-space: nowrap;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.45);
}

.tech-marquee-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  box-shadow: 0 0 10px color-mix(in srgb, var(--accent) 70%, transparent);
}

@keyframes tech-marquee {
  to {
    transform: translateX(-50%);
  }
}

@media (prefers-reduced-motion: reduce) {
  .tech-marquee-track {
    animation: none;
  }
}
</style>
