<script setup lang="ts">
import { computed } from 'vue'
import { useSiteStore } from '@/stores/site'
import { formatDate } from '@/utils/format'
import CoverArt from '@/components/CoverArt.vue'
import MarkdownView from '@/components/MarkdownView.vue'
import ParticleField from '@/components/ParticleField.vue'
import AppIcon from '@/components/AppIcon.vue'

const props = defineProps<{ id: string }>()
const store = useSiteStore()

const project = computed(() => store.sortedProjects.find((item) => item.id === props.id) ?? null)
const index = computed(() => {
  if (!project.value) return 1
  return Math.max(1, store.sortedProjects.findIndex((item) => item.id === project.value?.id) + 1)
})
const nextProject = computed(() => {
  const list = store.sortedProjects
  const current = list.findIndex((item) => item.id === props.id)
  if (current < 0 || list.length < 2) return null
  return list[(current + 1) % list.length]
})
const statusClass = computed(() => {
  if (project.value?.status === '已上线') return 'status-live'
  if (project.value?.status === '进行中') return 'status-progress'
  if (project.value?.status === '概念') return 'status-concept'
  return 'status-archived'
})
</script>

<template>
  <div v-if="project" class="detail-page">
    <div class="container">
      <RouterLink to="/work" class="back-link">
        <AppIcon name="arrow-left" :size="14" />
        全部作品
      </RouterLink>

      <header class="detail-head">
        <div class="detail-head-particles">
          <ParticleField :density="40" :link-distance="110" />
        </div>
        <div class="detail-head-inner">
          <div class="detail-meta-top" v-reveal>
            <span class="pill">PROJECT / {{ String(index).padStart(2, '0') }}</span>
            <span class="pill detail-status">
              <span class="dot" :class="statusClass"></span>
              {{ project.status }}
            </span>
            <span class="pill">{{ project.year }}</span>
          </div>
          <h1 class="detail-title display" v-reveal="50">{{ project.title }}</h1>
          <p class="detail-summary" v-reveal="100">{{ project.summary }}</p>
          <div class="detail-actions" v-reveal="150">
            <a
              v-if="project.link"
              :href="project.link"
              class="btn btn-primary"
              target="_blank"
              rel="noopener noreferrer"
            >
              访问项目
              <AppIcon name="arrow-up-right" :size="14" />
            </a>
            <a
              v-if="project.repo"
              :href="project.repo"
              class="btn btn-ghost"
              target="_blank"
              rel="noopener noreferrer"
            >
              <AppIcon name="code" :size="14" />
              查看源码
            </a>
            <RouterLink to="/studio?tab=projects" class="link-arrow">
              <AppIcon name="edit" :size="13" />
              编辑这个作品
            </RouterLink>
          </div>
        </div>
      </header>

      <div class="detail-cover glass" v-reveal="80">
        <CoverArt :cover="project.cover" :index="index" :title="project.title" />
      </div>

      <div class="detail-body">
        <article class="detail-content" v-reveal>
          <span class="eyebrow">THE STORY / 项目故事</span>
          <MarkdownView v-if="project.description" :source="project.description" class="detail-prose prose" />
          <p v-else class="detail-empty">这个作品还没有写下详细介绍，可以在编辑台里补充。</p>
        </article>

        <aside class="detail-aside">
          <section v-if="project.highlights.length" class="aside-block glass" v-reveal="80">
            <span class="eyebrow">HIGHLIGHTS / 亮点</span>
            <ol class="highlight-list">
              <li v-for="(item, i) in project.highlights" :key="i">
                <span class="highlight-num">{{ String(i + 1).padStart(2, '0') }}</span>
                <span>{{ item }}</span>
              </li>
            </ol>
          </section>

          <section class="aside-block glass" v-reveal="140">
            <span class="eyebrow">INFO / 项目信息</span>
            <dl class="info-list">
              <div>
                <dt>年份</dt>
                <dd>{{ project.year }}</dd>
              </div>
              <div>
                <dt>角色</dt>
                <dd>{{ project.role || '—' }}</dd>
              </div>
              <div>
                <dt>状态</dt>
                <dd>{{ project.status }}</dd>
              </div>
              <div>
                <dt>最近更新</dt>
                <dd>{{ formatDate(project.updatedAt) }}</dd>
              </div>
            </dl>
            <div v-if="project.tags.length" class="aside-tags">
              <span v-for="tag in project.tags" :key="tag" class="tag">{{ tag }}</span>
            </div>
          </section>
        </aside>
      </div>

      <RouterLink v-if="nextProject" :to="`/work/${nextProject.id}`" class="next-project glass" v-reveal>
        <div>
          <span class="eyebrow">NEXT PROJECT / 下一个作品</span>
          <h2 class="display">{{ nextProject.title }}</h2>
        </div>
        <span class="next-arrow" aria-hidden="true">
          <AppIcon name="arrow-right" :size="20" />
        </span>
      </RouterLink>
    </div>
  </div>

  <div v-else class="container detail-missing">
    <div class="empty-state">
      <span class="empty-state-mark" aria-hidden="true">✳</span>
      <h3>没有找到这个作品</h3>
      <p>它可能已经被删除，或者链接不太对。去作品列表看看其他的吧。</p>
      <RouterLink to="/work" class="btn btn-primary">
        <AppIcon name="arrow-left" :size="14" />
        返回作品列表
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.detail-page {
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.back-link {
  display: inline-flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.45rem 0.9rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 650;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition: color 0.25s ease, gap 0.25s ease, border-color 0.25s ease, transform 0.25s ease;
}

.back-link:hover {
  color: var(--accent);
  border-color: var(--accent);
  gap: 0.65rem;
  transform: translateY(-2px);
}

.detail-head {
  position: relative;
  margin-top: 1.5rem;
  padding: clamp(2.5rem, 5vw, 4.5rem) 0 clamp(2rem, 4vw, 3rem);
  overflow: hidden;
}

.detail-head-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  mask-image: linear-gradient(to bottom, black 0%, black 70%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, black 0%, black 70%, transparent 100%);
}

.detail-head-inner {
  position: relative;
  z-index: 1;
  max-width: 940px;
}

.detail-meta-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.detail-status {
  color: var(--ink);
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

.detail-title {
  margin-top: 1.5rem;
  font-size: clamp(2.6rem, 6.5vw, 5.2rem);
}

.detail-summary {
  margin-top: 1.5rem;
  max-width: 52ch;
  color: var(--muted);
  font-size: clamp(1rem, 1.6vw, 1.12rem);
  line-height: 1.95;
}

.detail-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.9rem;
  margin-top: 2rem;
}

.detail-cover {
  aspect-ratio: 21 / 9;
  padding: 0.65rem;
  border-radius: 36px;
  overflow: hidden;
}

.detail-cover :deep(.cover-art) {
  border-radius: 26px;
  overflow: hidden;
}

.detail-cover :deep(.cover-top) {
  top: 26px;
  left: 30px;
  right: 30px;
}

.detail-cover :deep(.cover-label) {
  font-size: 0.66rem;
}

.detail-cover :deep(.cover-index) {
  left: 30px;
  bottom: 22px;
  font-size: clamp(3rem, 7vw, 6rem);
}

.detail-body {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: clamp(2.5rem, 6vw, 5rem);
  align-items: start;
  padding-top: clamp(3rem, 6vw, 5rem);
}

.detail-content {
  min-width: 0;
}

.detail-prose {
  margin-top: 1.6rem;
}

.detail-empty {
  margin-top: 1.4rem;
  color: var(--muted);
  line-height: 1.9;
}

.detail-aside {
  position: sticky;
  top: 110px;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.aside-block {
  padding: 1.4rem;
  border-radius: 24px;
}

.highlight-list {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin-top: 1.2rem;
}

.highlight-list li {
  display: flex;
  align-items: flex-start;
  gap: 0.7rem;
  color: var(--ink-2);
  font-size: 0.88rem;
  line-height: 1.8;
}

.highlight-num {
  display: grid;
  place-items: center;
  flex: none;
  width: 26px;
  height: 26px;
  border-radius: 9px;
  background: var(--accent-soft);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 800;
}

.info-list {
  display: flex;
  flex-direction: column;
  margin-top: 1.1rem;
}

.info-list div {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.62rem 0;
  border-bottom: 1px solid var(--line);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 600;
}

.info-list div:last-child {
  border-bottom: 0;
}

.info-list dt {
  color: var(--muted);
}

.info-list dd {
  color: var(--ink-2);
  text-align: right;
}

.aside-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
  margin-top: 1rem;
}

.next-project {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 2rem;
  margin-top: clamp(3rem, 6vw, 5rem);
  padding: clamp(1.8rem, 4vw, 2.8rem);
  border-radius: 32px;
  transition: transform 0.35s ease, border-color 0.35s ease, box-shadow 0.35s ease;
}

.next-project:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md);
}

.next-project h2 {
  margin-top: 0.8rem;
  font-size: clamp(1.7rem, 3.6vw, 2.6rem);
  transition: color 0.25s ease;
}

.next-project:hover h2 {
  color: var(--accent);
}

.next-arrow {
  display: grid;
  place-items: center;
  width: 54px;
  height: 54px;
  flex: none;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  box-shadow: 0 14px 30px -14px color-mix(in srgb, var(--accent-2) 80%, transparent);
  transition: transform 0.3s ease;
}

.next-project:hover .next-arrow {
  transform: translateX(5px);
}

.detail-missing {
  padding-top: clamp(3rem, 8vw, 6rem);
  padding-bottom: 2rem;
}

@media (max-width: 960px) {
  .detail-body {
    grid-template-columns: 1fr;
  }

  .detail-aside {
    position: static;
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }
}

@media (max-width: 680px) {
  .detail-cover {
    aspect-ratio: 16 / 10;
    padding: 0.45rem;
    border-radius: 26px;
  }

  .detail-cover :deep(.cover-top) {
    top: 18px;
    left: 20px;
    right: 20px;
  }

  .detail-cover :deep(.cover-index) {
    left: 20px;
    bottom: 14px;
  }

  .detail-aside {
    grid-template-columns: 1fr;
  }
}
</style>
