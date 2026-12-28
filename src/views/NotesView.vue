<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSiteStore } from '@/stores/site'
import { formatCompactNumber, formatDate } from '@/utils/format'
import { readingMinutes } from '@/utils/markdown'
import ParticleField from '@/components/ParticleField.vue'
import AppIcon from '@/components/AppIcon.vue'

const store = useSiteStore()
const query = ref('')
const activeTag = ref('全部')

const tags = computed(() => {
  const set = new Set<string>()
  store.publishedNotes.forEach((note) => note.tags.forEach((tag) => set.add(tag)))
  return ['全部', ...set]
})

const isFiltering = computed(() => query.value.trim().length > 0 || activeTag.value !== '全部')

const filtered = computed(() => {
  let list = store.publishedNotes
  if (activeTag.value !== '全部') {
    list = list.filter((note) => note.tags.includes(activeTag.value))
  }
  const keyword = query.value.trim().toLowerCase()
  if (keyword) {
    list = list.filter((note) =>
      [note.title, note.excerpt, note.content, ...note.tags].some((text) =>
        text.toLowerCase().includes(keyword),
      ),
    )
  }
  return list
})

const featured = computed(() => (isFiltering.value ? null : (filtered.value[0] ?? null)))
const rest = computed(() => (isFiltering.value ? filtered.value : filtered.value.slice(1)))

function clearFilters(): void {
  query.value = ''
  activeTag.value = '全部'
}
</script>

<template>
  <div class="notes-page">
    <section class="page-hero">
      <div class="page-hero-particles">
        <ParticleField :density="46" :link-distance="112" />
      </div>
      <div class="container page-hero-inner">
        <div class="page-hero-top" v-reveal>
          <span class="eyebrow">NOTES / 手记</span>
          <span class="pill">
            {{ store.publishedNotes.length }} NOTES · {{ formatCompactNumber(store.totalWords) }} WORDS
          </span>
        </div>
        <h1 class="page-title display" v-reveal="60">
          一些慢慢<br /><em>想明白的事。</em>
        </h1>
        <p class="page-lead" v-reveal="120">
          关于创作、生活，还有一些说不清道不明的瞬间。不追热点，只写那些过了一段时间仍然想留下来的东西。
        </p>

        <div v-if="store.publishedNotes.length" class="controls glass" v-reveal="160">
          <label class="search-box">
            <span class="sr-only">搜索手记</span>
            <AppIcon name="search" :size="15" />
            <input
              v-model="query"
              class="input"
              type="search"
              placeholder="搜索标题、内容或标签…"
              autocomplete="off"
            />
            <button
              v-if="query"
              class="search-clear"
              type="button"
              aria-label="清空搜索"
              @click="query = ''"
            >
              <AppIcon name="close" :size="13" />
            </button>
          </label>

          <div class="filter-tabs" role="group" aria-label="按标签筛选手记">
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
            </button>
          </div>
        </div>
      </div>
    </section>

    <section class="notes-section">
      <div class="container">
        <template v-if="store.publishedNotes.length">
          <div v-if="isFiltering" class="result-line" v-reveal>
            <span>找到 {{ filtered.length }} 篇手记</span>
            <button class="text-btn" type="button" @click="clearFilters">
              <AppIcon name="rotate-ccw" :size="13" />
              清除筛选
            </button>
          </div>

          <RouterLink
            v-if="featured"
            :to="`/notes/${featured.id}`"
            class="featured-note glass"
            v-reveal
          >
            <div class="featured-copy">
              <div class="featured-meta">
                <span class="featured-label">最新手记</span>
                <span class="pill">{{ formatDate(featured.date) }}</span>
                <span class="pill">{{ readingMinutes(featured.content) }} MIN READ</span>
              </div>
              <h2 class="featured-title display">{{ featured.title }}</h2>
              <p class="featured-excerpt">{{ featured.excerpt }}</p>
              <div class="featured-foot">
                <div class="featured-tags">
                  <span v-for="tag in featured.tags" :key="tag" class="tag">{{ tag }}</span>
                </div>
                <span class="featured-more">
                  阅读全文
                  <AppIcon name="arrow-right" :size="14" />
                </span>
              </div>
            </div>
            <div class="featured-art" aria-hidden="true">
              <span class="featured-art-label">LATEST NOTE</span>
              <span class="featured-art-mark">✳</span>
              <span class="featured-art-index">01</span>
            </div>
          </RouterLink>

          <div v-if="rest.length" class="notes-rows">
            <RouterLink
              v-for="(note, index) in rest"
              :key="note.id"
              :to="`/notes/${note.id}`"
              class="note-row glass"
              v-reveal="(index % 3) * 60"
            >
              <span class="note-date">{{ formatDate(note.date) }}</span>
              <div class="note-main">
                <h3 class="note-title">{{ note.title }}</h3>
                <p class="note-excerpt">{{ note.excerpt }}</p>
                <div class="note-tags">
                  <span v-for="tag in note.tags" :key="tag" class="tag">{{ tag }}</span>
                </div>
              </div>
              <div class="note-side">
                <span class="note-time">{{ readingMinutes(note.content) }} 分钟</span>
                <span class="note-arrow" aria-hidden="true">
                  <AppIcon name="arrow-right" :size="16" />
                </span>
              </div>
            </RouterLink>
          </div>

          <div v-if="!filtered.length" class="empty-state" v-reveal>
            <span class="empty-state-mark" aria-hidden="true">✳</span>
            <h3>没有找到相关的手记</h3>
            <p>换一个关键词，或者清除筛选条件再看看。</p>
            <button class="btn btn-primary" type="button" @click="clearFilters">
              <AppIcon name="rotate-ccw" :size="14" />
              清除筛选
            </button>
          </div>
        </template>

        <div v-else class="empty-state" v-reveal>
          <span class="empty-state-mark" aria-hidden="true">✳</span>
          <h3>还没有发布的手记</h3>
          <p>写下第一篇手记并设为「已发布」，它会出现在这里。</p>
          <RouterLink to="/studio?tab=notes&new=1" class="btn btn-primary">
            <AppIcon name="plus" :size="14" />
            写一篇手记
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
  flex-wrap: wrap;
  gap: 0.75rem;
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

.controls {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.8rem 1.5rem;
  margin-top: clamp(2.2rem, 4.5vw, 3.5rem);
  padding: 0.55rem 0.7rem 0.55rem 0.9rem;
  border-radius: 999px;
}

.search-box {
  position: relative;
  flex: 1 1 240px;
  max-width: 340px;
}

.search-box > svg {
  position: absolute;
  top: 50%;
  left: 0.95rem;
  z-index: 1;
  color: var(--muted);
  transform: translateY(-50%);
  pointer-events: none;
}

.search-box .input {
  padding: 0.55rem 2.2rem 0.55rem 2.5rem;
  border-radius: 999px;
  font-size: 0.84rem;
}

.search-box .input::-webkit-search-cancel-button {
  display: none;
}

.search-clear {
  position: absolute;
  top: 50%;
  right: 0.55rem;
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  padding: 0;
  border: 0;
  border-radius: 50%;
  background: var(--glass);
  color: var(--muted);
  transform: translateY(-50%);
  transition: color 0.2s ease, background-color 0.2s ease;
}

.search-clear:hover {
  color: var(--ink);
  background: var(--surface);
}

.filter-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
}

.filter-tab {
  padding: 0.45rem 0.9rem;
  border: 1px solid transparent;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 650;
  transition: color 0.25s ease, background-color 0.25s ease, box-shadow 0.25s ease;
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

.notes-section {
  padding-bottom: clamp(2rem, 5vw, 4rem);
}

.result-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.5rem;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 600;
}

.text-btn {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.4rem 0.8rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.76rem;
  font-weight: 650;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.text-btn:hover {
  color: var(--accent);
  border-color: var(--accent);
}

.featured-note {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
  gap: 1.5rem;
  padding: 1.6rem;
  border-radius: 34px;
  color: var(--ink);
  transition: transform 0.4s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.4s ease, box-shadow 0.4s ease;
}

.featured-note:hover {
  transform: translateY(-5px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md);
}

.featured-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  padding: 0.6rem 0.4rem 0.6rem 0.6rem;
  min-width: 0;
}

.featured-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.featured-label {
  padding: 0.34rem 0.75rem;
  border-radius: 999px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: var(--btn-primary-ink);
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.featured-title {
  font-size: clamp(1.7rem, 3.4vw, 2.6rem);
  line-height: 1.2;
  transition: color 0.25s ease;
}

.featured-note:hover .featured-title {
  color: var(--accent);
}

.featured-excerpt {
  color: var(--muted);
  font-size: 0.94rem;
  line-height: 1.9;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.featured-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  width: 100%;
  margin-top: auto;
  padding-top: 0.8rem;
}

.featured-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
}

.featured-more {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.82rem;
  font-weight: 700;
  transition: color 0.25s ease, gap 0.25s ease;
}

.featured-note:hover .featured-more {
  color: var(--accent);
  gap: 0.6rem;
}

.featured-art {
  position: relative;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  min-height: 240px;
  padding: 1.3rem;
  border-radius: 24px;
  background: linear-gradient(140deg, var(--accent) 0%, var(--accent-2) 55%, var(--accent-3) 100%);
  color: #fff;
  overflow: hidden;
}

.featured-art::after {
  content: '';
  position: absolute;
  right: -40px;
  bottom: -60px;
  width: 200px;
  height: 200px;
  border-radius: 50%;
  border: 26px solid rgba(255, 255, 255, 0.18);
}

.featured-art-label {
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  opacity: 0.9;
}

.featured-art-mark {
  align-self: flex-end;
  font-size: 2.4rem;
  line-height: 1;
  animation: spin-slow 18s linear infinite;
}

.featured-art-index {
  font-family: var(--font-display);
  font-size: clamp(3rem, 6vw, 4.6rem);
  font-weight: 800;
  letter-spacing: -0.05em;
  line-height: 1;
  opacity: 0.92;
}

.notes-rows {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  margin-top: 1.1rem;
}

.note-row {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr) auto;
  gap: 1.25rem;
  align-items: start;
  padding: 1.35rem 1.4rem;
  border-radius: 26px;
  color: var(--ink);
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.35s ease, box-shadow 0.35s ease;
}

.note-row:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md);
}

.note-date {
  padding: 0.32rem 0.65rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.68rem;
  font-weight: 700;
  white-space: nowrap;
}

.note-main {
  min-width: 0;
}

.note-title {
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  line-height: 1.4;
  transition: color 0.25s ease;
}

.note-row:hover .note-title {
  color: var(--accent);
}

.note-excerpt {
  margin-top: 0.4rem;
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.8;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.35rem;
  margin-top: 0.75rem;
}

.note-side {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 0.8rem;
}

.note-time {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.68rem;
  font-weight: 650;
  white-space: nowrap;
}

.note-arrow {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border: 1px solid var(--glass-border);
  border-radius: 50%;
  background: var(--glass);
  color: var(--ink-2);
  transition: transform 0.3s ease, background-color 0.3s ease, color 0.3s ease, border-color 0.3s ease;
}

.note-row:hover .note-arrow {
  transform: translateX(3px);
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  border-color: transparent;
  color: #fff;
}

@media (max-width: 820px) {
  .featured-note {
    grid-template-columns: 1fr;
  }

  .featured-art {
    min-height: 150px;
    order: -1;
  }

  .featured-art-index {
    font-size: 2.6rem;
  }
}

@media (max-width: 680px) {
  .controls {
    border-radius: 24px;
  }

  .search-box {
    max-width: none;
    flex-basis: 100%;
  }

  .note-row {
    grid-template-columns: 1fr auto;
    gap: 0.75rem;
  }

  .note-date {
    grid-column: 1 / -1;
    justify-self: start;
  }

  .note-side {
    flex-direction: row;
    align-items: center;
  }
}
</style>
