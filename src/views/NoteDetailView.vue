<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import { useSiteStore } from '@/stores/site'
import { countWords, readingMinutes, renderMarkdown } from '@/utils/markdown'
import { formatDate } from '@/utils/format'
import { copyText } from '@/utils/download'
import { useToast } from '@/composables/useToast'
import MarkdownView from '@/components/MarkdownView.vue'
import ParticleField from '@/components/ParticleField.vue'
import AppIcon from '@/components/AppIcon.vue'

const props = defineProps<{ id: string }>()
const store = useSiteStore()
const route = useRoute()
const toast = useToast()

const note = computed(() => store.sortedNotes.find((item) => item.id === props.id) ?? null)
const isDraft = computed(() => note.value?.status === 'draft')
const rendered = computed(() => renderMarkdown(note.value?.content ?? ''))
const headings = computed(() => rendered.value.headings)

const progress = ref(0)
const activeHeading = ref('')
const articleRef = ref<HTMLElement | null>(null)
let headingObserver: IntersectionObserver | null = null
let ticking = false

const publishedList = computed(() => store.publishedNotes)
const currentIndex = computed(() => publishedList.value.findIndex((item) => item.id === props.id))
const prevNote = computed(() =>
  currentIndex.value > 0 ? publishedList.value[currentIndex.value - 1] : null,
)
const nextNote = computed(() =>
  currentIndex.value >= 0 && currentIndex.value < publishedList.value.length - 1
    ? publishedList.value[currentIndex.value + 1]
    : null,
)

function updateProgress(): void {
  const element = articleRef.value
  if (!element) {
    progress.value = 0
    return
  }
  const rect = element.getBoundingClientRect()
  const total = Math.max(rect.height - window.innerHeight + 240, 1)
  const scrolled = Math.min(Math.max(-rect.top + 160, 0), total)
  progress.value = Math.min(1, Math.max(0, scrolled / total))
}

function onScroll(): void {
  if (ticking) return
  ticking = true
  window.requestAnimationFrame(() => {
    ticking = false
    updateProgress()
  })
}

function setupHeadingObserver(): void {
  headingObserver?.disconnect()
  if (!articleRef.value) return
  const elements = Array.from(articleRef.value.querySelectorAll('h2, h3')) as HTMLElement[]
  if (!elements.length) return
  activeHeading.value = elements[0].id
  headingObserver = new IntersectionObserver(
    (entries) => {
      const visible = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
      if (visible.length) activeHeading.value = visible[0].target.id
    },
    { rootMargin: '-110px 0px -68% 0px', threshold: 0 },
  )
  elements.forEach((element) => headingObserver?.observe(element))
}

async function setup(): Promise<void> {
  await nextTick()
  setupHeadingObserver()
  updateProgress()
  if (route.hash) {
    const target = document.getElementById(decodeURIComponent(route.hash.slice(1)))
    target?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

function scrollToHeading(id: string): void {
  activeHeading.value = id
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  window.history.replaceState(null, '', `#${id}`)
}

async function copyLink(): Promise<void> {
  const url = `${window.location.origin}${window.location.pathname}`
  const ok = await copyText(url)
  if (ok) toast.success('文章链接已复制')
  else toast.error('复制失败，请手动复制地址栏链接')
}

onMounted(() => {
  window.addEventListener('scroll', onScroll, { passive: true })
  window.addEventListener('resize', onScroll)
  void setup()
})

watch(
  () => props.id,
  () => {
    void setup()
  },
)

onBeforeUnmount(() => {
  window.removeEventListener('scroll', onScroll)
  window.removeEventListener('resize', onScroll)
  headingObserver?.disconnect()
})
</script>

<template>
  <div v-if="note && !isDraft" class="note-page">
    <div class="reading-progress" aria-hidden="true">
      <span :style="{ transform: `scaleX(${progress})` }"></span>
    </div>

    <div class="container">
      <RouterLink to="/notes" class="back-link">
        <AppIcon name="arrow-left" :size="15" />
        全部手记
      </RouterLink>

      <header class="article-head">
        <div class="article-head-particles">
          <ParticleField :density="40" :link-distance="110" />
        </div>
        <div class="article-head-inner">
          <div class="article-meta" v-reveal>
            <span class="pill">{{ formatDate(note.date, 'long') }}</span>
            <span class="pill">{{ readingMinutes(note.content) }} MIN READ</span>
            <span class="pill">{{ countWords(note.content) }} WORDS</span>
          </div>
          <h1 class="article-title display" v-reveal="50">{{ note.title }}</h1>
          <p v-if="note.excerpt" class="article-excerpt" v-reveal="100">{{ note.excerpt }}</p>
          <div v-if="note.tags.length" class="article-tags" v-reveal="140">
            <span v-for="tag in note.tags" :key="tag" class="tag">{{ tag }}</span>
          </div>
        </div>
      </header>

      <div class="article-layout">
        <article ref="articleRef" class="article-body glass" v-reveal="80">
          <MarkdownView :source="note.content" />

          <footer class="article-foot">
            <div class="article-end"><span aria-hidden="true">✳</span> 完</div>
            <div class="article-foot-row">
              <div class="article-tags">
                <span v-for="tag in note.tags" :key="tag" class="tag">{{ tag }}</span>
              </div>
              <button class="btn btn-ghost btn-sm" type="button" @click="copyLink">
                <AppIcon name="link" :size="15" />
                复制链接
              </button>
            </div>
          </footer>
        </article>

        <aside v-if="headings.length" class="toc glass" aria-label="文章目录">
          <span class="eyebrow toc-title">CONTENTS / 目录</span>
          <nav class="toc-nav">
            <a
              v-for="heading in headings"
              :key="heading.id"
              :href="`#${heading.id}`"
              class="toc-link"
              :class="{ active: activeHeading === heading.id, sub: heading.level === 3 }"
              @click.prevent="scrollToHeading(heading.id)"
            >
              {{ heading.text }}
            </a>
          </nav>
        </aside>
      </div>

      <nav v-if="prevNote || nextNote" class="article-nav" aria-label="相邻手记">
        <RouterLink v-if="prevNote" :to="`/notes/${prevNote.id}`" class="nav-card glass prev">
          <span class="eyebrow">← 上一篇</span>
          <strong>{{ prevNote.title }}</strong>
        </RouterLink>
        <span v-else></span>
        <RouterLink v-if="nextNote" :to="`/notes/${nextNote.id}`" class="nav-card glass next">
          <span class="eyebrow">下一篇 →</span>
          <strong>{{ nextNote.title }}</strong>
        </RouterLink>
      </nav>
    </div>
  </div>

  <div v-else-if="note && isDraft" class="container missing-wrap">
    <div class="empty-state">
      <span class="empty-state-mark" aria-hidden="true">✳</span>
      <h3>这篇手记还在草稿箱里</h3>
      <p>它还没有对外发布。你可以去编辑台继续写，写完后把状态改成「已发布」。</p>
      <div class="missing-actions">
        <RouterLink to="/studio?tab=notes" class="btn btn-primary">
          <AppIcon name="edit" :size="16" />
          去编辑台继续写
        </RouterLink>
        <RouterLink to="/notes" class="btn btn-ghost">返回手记列表</RouterLink>
      </div>
    </div>
  </div>

  <div v-else class="container missing-wrap">
    <div class="empty-state">
      <span class="empty-state-mark" aria-hidden="true">✳</span>
      <h3>没有找到这篇手记</h3>
      <p>它可能已经被删除，或者链接不太对。去手记列表看看其他的吧。</p>
      <RouterLink to="/notes" class="btn btn-primary">
        <AppIcon name="arrow-left" :size="16" />
        返回手记列表
      </RouterLink>
    </div>
  </div>
</template>

<style scoped>
.note-page {
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
}

.reading-progress {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1200;
  height: 3px;
  pointer-events: none;
}

.reading-progress span {
  display: block;
  height: 100%;
  background: linear-gradient(90deg, var(--accent), var(--accent-2) 55%, var(--accent-3));
  transform-origin: 0 50%;
  transition: transform 0.1s linear;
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

.article-head {
  position: relative;
  margin-top: 1.5rem;
  padding: clamp(2.5rem, 5vw, 4.5rem) 0 clamp(2rem, 4vw, 3rem);
  overflow: hidden;
}

.article-head-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
  mask-image: linear-gradient(to bottom, black 0%, black 70%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, black 0%, black 70%, transparent 100%);
}

.article-head-inner {
  position: relative;
  z-index: 1;
  max-width: 880px;
}

.article-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.article-title {
  margin-top: 1.5rem;
  font-size: clamp(2.2rem, 5.5vw, 4.4rem);
  line-height: 1.12;
}

.article-excerpt {
  margin-top: 1.4rem;
  max-width: 54ch;
  color: var(--muted);
  font-size: clamp(1rem, 1.6vw, 1.1rem);
  line-height: 1.95;
}

.article-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.article-head .article-tags {
  margin-top: 1.4rem;
}

.article-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 250px;
  gap: clamp(1.5rem, 4vw, 3rem);
  align-items: start;
  padding-bottom: clamp(2rem, 5vw, 4rem);
}

.article-body {
  min-width: 0;
  padding: clamp(1.5rem, 4vw, 3.2rem);
  border-radius: 32px;
}

.article-foot {
  margin-top: 3rem;
  padding-top: 1.6rem;
  border-top: 1px solid var(--line);
}

.article-end {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 650;
  letter-spacing: 0.08em;
}

.article-end span {
  color: var(--accent);
}

.article-foot-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.9rem;
  margin-top: 1.2rem;
}

.toc {
  position: sticky;
  top: 110px;
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  padding: 1.3rem;
  border-radius: 24px;
}

.toc-title {
  font-size: 0.64rem;
}

.toc-nav {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  border-left: 1px solid var(--line);
}

.toc-link {
  padding: 0.4rem 0.75rem;
  margin-left: -1px;
  border-left: 2px solid transparent;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 600;
  line-height: 1.5;
  transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}

.toc-link.sub {
  padding-left: 1.35rem;
  font-size: 0.76rem;
}

.toc-link:hover {
  color: var(--ink);
}

.toc-link.active {
  color: var(--accent);
  border-left-color: var(--accent);
}

.article-nav {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
  padding-bottom: clamp(2rem, 5vw, 4rem);
}

.nav-card {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
  padding: 1.3rem 1.4rem;
  border-radius: 24px;
  color: var(--ink);
  transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
}

.nav-card:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md);
}

.nav-card.next {
  text-align: right;
  align-items: flex-end;
}

.nav-card strong {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  line-height: 1.45;
  transition: color 0.25s ease;
}

.nav-card:hover strong {
  color: var(--accent);
}

.missing-wrap {
  padding-top: clamp(3rem, 8vw, 6rem);
  padding-bottom: 2rem;
}

.missing-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.75rem;
}

@media (max-width: 960px) {
  .article-layout {
    grid-template-columns: 1fr;
  }

  .toc {
    position: static;
    order: -1;
  }
}

@media (max-width: 640px) {
  .article-body {
    padding: 1.25rem;
    border-radius: 24px;
  }

  .article-nav {
    grid-template-columns: 1fr;
  }

  .nav-card.next {
    text-align: left;
    align-items: flex-start;
  }
}
</style>
