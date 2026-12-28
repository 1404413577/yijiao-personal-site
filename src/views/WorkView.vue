<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSiteStore } from '@/stores/site'
import ProjectCard from '@/components/ProjectCard.vue'
import ParticleField from '@/components/ParticleField.vue'
import AppIcon from '@/components/AppIcon.vue'

const store = useSiteStore()
const activeTag = ref('全部')

const tags = computed(() => {
  const set = new Set<string>()
  store.sortedProjects.forEach((project) => project.tags.forEach((tag) => set.add(tag)))
  return ['全部', ...set]
})

const filtered = computed(() =>
  activeTag.value === '全部'
    ? store.sortedProjects
    : store.sortedProjects.filter((project) => project.tags.includes(activeTag.value)),
)

function countByTag(tag: string): number {
  return store.sortedProjects.filter((project) => project.tags.includes(tag)).length
}

function projectIndex(id: string): number {
  return Math.max(1, store.sortedProjects.findIndex((item) => item.id === id) + 1)
}

function resetFilter(): void {
  activeTag.value = '全部'
}
</script>

<template>
  <div class="work-page">
    <section class="page-hero">
      <div class="page-hero-particles">
        <ParticleField :density="46" :link-distance="112" />
      </div>
      <div class="container page-hero-inner">
        <div class="page-hero-top" v-reveal>
          <span class="eyebrow">WORK / 作品</span>
          <span class="pill">{{ store.sortedProjects.length }} PROJECTS</span>
        </div>
        <h1 class="page-title display" v-reveal="60">
          把想法做成<br /><em>可以触摸的东西。</em>
        </h1>
        <p class="page-lead" v-reveal="120">
          这里放着我已经完成、正在进行，以及还在纸上的项目。每一个都从一个很小的疑问开始，然后慢慢长成现在的样子。
        </p>

        <div v-if="store.sortedProjects.length" class="filter-bar glass" v-reveal="160">
          <div class="filter-tabs" role="group" aria-label="按标签筛选作品">
            <button
              v-for="tag in tags"
              :key="tag"
              class="filter-tab"
              :class="{ active: activeTag === tag }"
              type="button"
              :aria-pressed="activeTag === tag"
              @click="activeTag = tag"
            >
              {{ tag }}
              <span v-if="tag !== '全部'" class="chip-count">{{ countByTag(tag) }}</span>
            </button>
          </div>
          <span class="filter-result">显示 {{ filtered.length }} / {{ store.sortedProjects.length }}</span>
        </div>
      </div>
    </section>

    <section class="work-list-section">
      <div class="container">
        <div v-if="filtered.length" class="work-grid">
          <ProjectCard
            v-for="(project, index) in filtered"
            :key="project.id"
            :project="project"
            :index="projectIndex(project.id)"
            size="grid"
            v-reveal="(index % 2) * 80"
          />
        </div>

        <div v-else-if="store.sortedProjects.length" class="empty-state" v-reveal>
          <span class="empty-state-mark" aria-hidden="true">✳</span>
          <h3>这个标签下还没有作品</h3>
          <p>换一个标签看看，或者查看全部作品。</p>
          <button class="btn btn-primary" type="button" @click="resetFilter">
            <AppIcon name="rotate-ccw" :size="14" />
            查看全部作品
          </button>
        </div>

        <div v-else class="empty-state" v-reveal>
          <span class="empty-state-mark" aria-hidden="true">✳</span>
          <h3>作品集还是空的</h3>
          <p>去编辑台添加第一个作品，它会出现在这里。</p>
          <RouterLink to="/studio?tab=projects&new=1" class="btn btn-primary">
            <AppIcon name="plus" :size="14" />
            添加作品
          </RouterLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.page-hero {
  position: relative;
  padding-top: clamp(2.5rem, 6vw, 4.5rem);
  padding-bottom: clamp(2rem, 4vw, 3rem);
  overflow: hidden;
}

.page-hero-particles {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  mask-image: linear-gradient(to bottom, black 0%, black 65%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, black 0%, black 65%, transparent 100%);
}

.page-hero-inner {
  position: relative;
  z-index: 1;
}

.page-hero-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.page-title {
  margin-top: clamp(2rem, 4.5vw, 3.5rem);
  font-size: clamp(2.6rem, 7vw, 5.6rem);
}

.page-lead {
  margin-top: 1.8rem;
  max-width: 52ch;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.95;
}

.filter-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.8rem 1.5rem;
  margin-top: clamp(2.2rem, 4.5vw, 3.5rem);
  padding: 0.55rem 0.7rem 0.55rem 0.9rem;
  border-radius: 999px;
}

.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.filter-tab {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.48rem 0.95rem;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.82rem;
  font-weight: 650;
  transition: color 0.25s ease, background-color 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.filter-tab:hover {
  color: var(--ink);
  background: var(--glass);
}

.filter-tab.active {
  color: var(--btn-primary-ink);
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 82%, #0a6b62), var(--accent-2));
  box-shadow: 0 8px 20px -10px color-mix(in srgb, var(--accent-2) 80%, transparent);
}

.chip-count {
  display: inline-grid;
  place-items: center;
  min-width: 18px;
  height: 18px;
  padding: 0 4px;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 14%, transparent);
  font-size: 0.62rem;
  font-weight: 700;
}

.filter-result {
  padding-right: 0.6rem;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 650;
  white-space: nowrap;
}

.work-list-section {
  padding-top: 1rem;
  padding-bottom: clamp(2rem, 5vw, 4rem);
}

.work-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 1.4rem;
}

@media (max-width: 760px) {
  .work-grid {
    grid-template-columns: 1fr;
  }

  .filter-bar {
    border-radius: 24px;
  }
}
</style>
