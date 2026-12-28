<script setup lang="ts">
import { computed } from 'vue'
import type { Project } from '@/types'
import CoverArt from './CoverArt.vue'
import AppIcon from './AppIcon.vue'

const props = withDefaults(
  defineProps<{
    project: Project
    index: number
    size?: 'large' | 'compact' | 'grid'
  }>(),
  { size: 'grid' },
)

const indexLabel = computed(() => String(Math.max(1, props.index)).padStart(2, '0'))
const statusClass = computed(() => {
  if (props.project.status === '已上线') return 'status-live'
  if (props.project.status === '进行中') return 'status-progress'
  if (props.project.status === '概念') return 'status-concept'
  return 'status-archived'
})
</script>

<template>
  <article class="project-card glass holo" :class="`size-${size}`" v-spotlight="{ tilt: 4 }">
    <div class="project-cover">
      <CoverArt :cover="project.cover" :index="index" :title="project.title" />
    </div>

    <div class="project-body">
      <div class="project-meta">
        <span class="project-index">{{ indexLabel }}</span>
        <span class="meta-rule"></span>
        <span>{{ project.year }}</span>
        <span class="project-status">
          <span class="dot" :class="statusClass"></span>
          {{ project.status }}
        </span>
      </div>

      <h3 class="project-title">{{ project.title }}</h3>
      <p class="project-summary">{{ project.summary }}</p>

      <div class="project-foot">
        <div class="project-tags">
          <span v-for="tag in project.tags.slice(0, 3)" :key="tag" class="tag">{{ tag }}</span>
        </div>
        <div class="project-actions">
          <RouterLink :to="`/work/${project.id}`" class="project-more stretched-link">
            查看项目
            <AppIcon name="arrow-right" :size="14" />
          </RouterLink>
          <a
            v-if="project.link"
            :href="project.link"
            class="project-visit"
            target="_blank"
            rel="noopener noreferrer"
          >
            访问项目
            <AppIcon name="arrow-up-right" :size="13" />
          </a>
        </div>
      </div>
    </div>
  </article>
</template>

<style scoped>
.project-card {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
  min-width: 0;
  padding: 0.75rem 0.75rem 1.35rem;
  border-radius: 30px;
  color: var(--ink);
  overflow: hidden;
  isolation: isolate;
  transform: perspective(1000px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--lift, 0px));
  transform-style: preserve-3d;
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 0.4s ease, border-color 0.4s ease;
  will-change: transform;
}

.project-card::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  background: radial-gradient(
    420px circle at var(--mx, 50%) var(--my, 50%),
    color-mix(in srgb, var(--accent) 24%, transparent),
    color-mix(in srgb, var(--accent-2) 10%, transparent) 38%,
    transparent 68%
  );
  opacity: var(--spot, 0);
  transition: opacity 0.35s ease;
  pointer-events: none;
}

.project-card > * {
  position: relative;
  z-index: 1;
}

.project-card:hover {
  --lift: -6px;
  border-color: color-mix(in srgb, var(--accent) 60%, var(--glass-border));
  box-shadow: var(--shadow-md), 0 0 0 1px color-mix(in srgb, var(--accent) 30%, transparent),
    0 34px 80px -32px color-mix(in srgb, var(--accent-2) 60%, transparent),
    inset 0 1px 0 rgba(255, 255, 255, 0.55);
}

.project-cover {
  position: relative;
  overflow: hidden;
  flex: none;
  border-radius: 22px;
  background: var(--surface-2);
  box-shadow: 0 14px 30px -18px rgba(20, 35, 80, 0.4);
}

.size-large .project-cover {
  aspect-ratio: 16 / 10;
}

.size-grid .project-cover {
  aspect-ratio: 4 / 3;
}

.project-card:hover :deep(.cover-svg) {
  transform: scale(1.05);
}

.project-body {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  padding: 0 0.55rem;
}

.project-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.55rem;
  font-family: var(--font-sans);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  color: var(--muted);
  text-transform: uppercase;
}

.project-index {
  color: var(--accent);
}

.meta-rule {
  width: 16px;
  height: 1.5px;
  border-radius: 999px;
  background: var(--line-strong);
}

.project-status {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  margin-left: auto;
  padding: 0.22rem 0.6rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  font-size: 0.64rem;
  letter-spacing: 0.04em;
  color: var(--ink-2);
}

.status-live {
  background: #22c55e;
  box-shadow: 0 0 8px #22c55e;
}

.status-progress {
  background: var(--accent);
  box-shadow: 0 0 8px var(--accent);
}

.status-concept {
  background: var(--accent-3);
}

.status-archived {
  background: var(--muted);
}

.project-title {
  margin-top: 0.75rem;
  font-family: var(--font-display);
  font-size: 1.4rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  line-height: 1.3;
  color: var(--ink);
  transition: color 0.25s ease;
}

.size-large .project-title {
  font-size: clamp(1.6rem, 2.6vw, 2.05rem);
}

.project-card:hover .project-title {
  color: var(--accent);
}

.project-summary {
  margin-top: 0.45rem;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.8;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.size-large .project-summary {
  font-size: 0.92rem;
  -webkit-line-clamp: 3;
}

.project-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  margin-top: auto;
  padding-top: 1.1rem;
}

.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  min-width: 0;
}

.project-actions {
  display: flex;
  align-items: center;
  gap: 0.65rem;
  flex: none;
}

.project-more {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  flex: none;
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.76rem;
  font-weight: 700;
  text-decoration: none;
  transition: color 0.25s ease, gap 0.25s ease;
}

.project-card:hover .project-more {
  color: var(--accent);
  gap: 0.55rem;
}

.stretched-link::after {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 1;
  border-radius: inherit;
}

.project-visit {
  position: relative;
  z-index: 2;
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.34rem 0.68rem;
  border: 1px solid color-mix(in srgb, var(--accent) 45%, var(--glass-border));
  border-radius: 999px;
  background: color-mix(in srgb, var(--accent) 12%, transparent);
  color: var(--accent);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  line-height: 1.2;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.25s ease, color 0.25s ease, border-color 0.25s ease;
}

.project-visit:hover {
  border-color: var(--accent);
  background: var(--accent);
  color: #fff;
}

/* compact horizontal variant */
.size-compact {
  display: grid;
  grid-template-columns: 40% minmax(0, 1fr);
  gap: 1.4rem;
  align-items: center;
  padding: 0.75rem;
}

.size-compact .project-cover {
  height: 100%;
  min-height: 210px;
}

.size-compact .project-body {
  padding: 0.5rem 0.75rem 0.5rem 0;
}

.size-compact .project-title {
  font-size: 1.35rem;
}

.size-compact .project-summary {
  -webkit-line-clamp: 2;
}

.size-compact .project-foot {
  padding-top: 1rem;
}

.size-compact .project-more {
  display: none;
}

.size-compact .project-tags .tag:nth-child(n + 3) {
  display: none;
}

@media (max-width: 620px) {
  .size-compact {
    display: flex;
    gap: 1rem;
  }

  .size-compact .project-cover {
    height: auto;
    min-height: 0;
    aspect-ratio: 16 / 9;
  }

  .size-compact .project-body {
    padding: 0 0.5rem 0.4rem;
  }
}
</style>
