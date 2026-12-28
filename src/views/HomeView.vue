<script setup lang="ts">
import { computed, onBeforeUnmount, onMounted, ref } from 'vue'
import { useSiteStore } from '@/stores/site'
import { formatClock, formatCompactNumber, formatDate, formatShanghaiDate } from '@/utils/format'
import { readingMinutes } from '@/utils/markdown'
import ProjectCard from '@/components/ProjectCard.vue'
import ParticleField from '@/components/ParticleField.vue'
import AppIcon from '@/components/AppIcon.vue'
import { stackGroups, stackTechCount } from '@/config/stack'
import TechMarquee from '@/components/TechMarquee.vue'

const store = useSiteStore()

const now = ref(new Date())
let timer: number | undefined

onMounted(() => {
  timer = window.setInterval(() => {
    now.value = new Date()
  }, 30000)
})

onBeforeUnmount(() => {
  if (timer) window.clearInterval(timer)
})

const profile = computed(() => store.profile)
const clock = computed(() => formatClock(now.value))
const dateLabel = computed(() => formatShanghaiDate(now.value))
const year = new Date().getFullYear()
const initial = computed(() => store.displayName.trim().charAt(0) || '✳')
const featured = computed(() => store.featuredProjects)
const latestNotes = computed(() => store.publishedNotes.slice(0, 3))
const nowItems = computed(() => (profile.value?.now ?? []).slice(0, 4))

const stats = computed(() => [
  { label: '作品', value: String(store.sortedProjects.length).padStart(2, '0') },
  { label: '手记', value: String(store.publishedNotes.length).padStart(2, '0') },
  { label: '字数', value: formatCompactNumber(store.totalWords) },
])

const marqueeWords = ['DESIGN', 'CODE', 'WRITE', 'BUILD', 'THINK', 'SHARE', 'REPEAT']
const heroTechItems = [...new Set(stackGroups.flatMap((group) => group.items))]

function projectIndex(id: string): number {
  return Math.max(1, store.sortedProjects.findIndex((item) => item.id === id) + 1)
}
</script>

<template>
  <div class="home">
    <section class="hero">
      <span class="hero-halo" aria-hidden="true"></span>
      <div class="hero-particles">
        <ParticleField :density="72" :link-distance="128" />
      </div>

      <div class="container hero-inner">
        <div class="hero-top" v-reveal>
          <span class="pill">PORTFOLIO — {{ year }}</span>
          <span class="pill hero-issue">ISSUE 01 / {{ dateLabel }}</span>
          <span class="pill">{{ profile?.location || '某处' }}</span>
        </div>

        <div class="hero-grid">
          <div class="hero-copy" v-reveal="60">
            <p class="hero-kicker">
              <span class="hero-kicker-script">Hello, world</span>
              <span class="hero-kicker-line"></span>
              很高兴认识你
            </p>

            <h1 class="hero-title display">
              <span class="hero-line">你好，我是</span>
              <span class="hero-name">{{ store.displayName }}</span>
            </h1>

            <div class="hero-role">
              <span class="pill pill-accent">{{ profile?.role || '独立创作者' }}</span>
              <span class="hero-tagline">{{ profile?.tagline || '做喜欢的事，把它做好。' }}</span>
            </div>

            <p class="hero-intro">{{ profile?.intro }}</p>

            <div class="hero-actions">
              <RouterLink to="/work" class="btn btn-primary btn-lg">
                看看作品
                <AppIcon name="arrow-right" :size="15" />
              </RouterLink>
              <RouterLink to="/about" class="link-arrow">
                认识我
                <AppIcon name="arrow-right" :size="14" />
              </RouterLink>
            </div>

            <div class="hero-meta" v-reveal="200">
              <span class="hero-status">
                <span class="dot dot-pulse"></span>
                {{ profile?.availability || '开放合作' }}
              </span>
              <span class="meta-item"><AppIcon name="map-pin" :size="13" /> {{ profile?.location || '某处' }}</span>
              <span class="meta-item"><AppIcon name="clock" :size="13" /> {{ clock }} · 北京时间</span>
              <RouterLink to="/studio?tab=profile" class="meta-edit">
                <AppIcon name="pen-line" :size="12" />
                编辑这些内容
              </RouterLink>
            </div>
          </div>

          <figure class="hero-card glass holo" v-reveal="140" v-spotlight="{ tilt: 3 }">
            <span class="hero-orbit-ring ring-1" aria-hidden="true"></span>
            <span class="hero-orbit-ring ring-2" aria-hidden="true"></span>
            <div class="hero-card-glow" aria-hidden="true"></div>
            <div class="hero-card-cover">
              <span class="hero-card-star" aria-hidden="true">✳</span>
              <span class="hero-card-label">PERSONAL SPACE</span>
              <span class="hero-orb" aria-hidden="true"></span>
              <span class="hero-card-scan" aria-hidden="true"></span>
            </div>
            <div class="hero-card-body">
              <div class="hero-avatar">
                <img v-if="profile?.avatar" :src="profile.avatar" :alt="`${store.displayName} 的头像`" />
                <span v-else>{{ initial }}</span>
              </div>
              <div class="hero-card-name">
                <strong>{{ store.displayName }}</strong>
                <span>{{ profile?.role || '独立创作者' }}</span>
              </div>
              <span class="hero-card-badge">
                <span class="dot dot-pulse"></span>
                {{ profile?.availability || '开放合作' }}
              </span>
            </div>
            <blockquote class="hero-quote">
              “{{ profile?.quote || '慢慢来，比较快。' }}”
            </blockquote>
            <div class="hero-card-stats">
              <div v-for="item in stats" :key="item.label" class="hero-stat">
                <strong>{{ item.value }}</strong>
                <span>{{ item.label }}</span>
              </div>
            </div>
            <figcaption class="hero-card-foot">
              <span>{{ clock }} CST</span>
              <span>LOCAL FIRST</span>
            </figcaption>

            <span class="float-chip chip-a" aria-hidden="true">✦ Vue 3</span>
            <span class="float-chip chip-b" aria-hidden="true">◍ IndexedDB</span>
            <span class="float-chip chip-c" aria-hidden="true">⚡ TypeScript</span>
            <span class="float-chip chip-d" aria-hidden="true">◈ Docker</span>
          </figure>
        </div>
      </div>

      <div class="marquee" aria-hidden="true">
        <div class="marquee-track">
          <template v-for="round in 2" :key="round">
            <span v-for="word in marqueeWords" :key="`${round}-${word}`" class="marquee-item">
              {{ word }}
              <span class="marquee-star">✳</span>
            </span>
          </template>
        </div>
      </div>

      <div class="hero-tech-marquee" aria-hidden="true">
        <TechMarquee :items="heroTechItems" :speed="52" />
      </div>
    </section>

    <section class="section now-section">
      <div class="container now-grid">
        <div class="now-head" v-reveal>
          <span class="eyebrow">01 — NOW / 现在</span>
          <h2 class="section-title">此刻的<br /><em>几件小事。</em></h2>
          <p class="section-desc">
            一些正在进行的、读到的、听到的。生活大概就是由这些细小的片段组成的。
          </p>
        </div>

        <ul v-if="nowItems.length" class="now-list" v-reveal="80">
          <li v-for="(item, index) in nowItems" :key="item.label" class="now-item glass">
            <span class="now-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <span class="now-label">{{ item.label }}</span>
            <span class="now-text">{{ item.text }}</span>
          </li>
        </ul>
        <p v-else class="now-empty glass" v-reveal="80">
          还没有填写近况。去编辑台写下你最近在做的事吧。
        </p>
      </div>
    </section>

    <section class="section work-section">
      <div class="container">
        <div class="section-head" v-reveal>
          <div class="section-head-copy">
            <span class="eyebrow">02 — SELECTED WORK / 精选作品</span>
            <h2 class="section-title">最近在做的<em>几件事。</em></h2>
            <p class="section-desc">
              有上线了的，也有还在路上的。每一个都认真对待过，也都在继续生长。
            </p>
          </div>
          <RouterLink to="/work" class="link-arrow">
            全部作品（{{ store.sortedProjects.length }}）
            <AppIcon name="arrow-right" :size="14" />
          </RouterLink>
        </div>

        <div v-if="featured.length" class="work-showcase">
          <div class="work-main" v-reveal>
            <ProjectCard
              :project="featured[0]"
              :index="projectIndex(featured[0].id)"
              size="large"
            />
          </div>
          <div v-if="featured.length > 1" class="work-side">
            <ProjectCard
              v-for="(project, index) in featured.slice(1)"
              :key="project.id"
              :project="project"
              :index="projectIndex(project.id)"
              size="compact"
              v-reveal="index * 90 + 80"
            />
          </div>
        </div>

        <div v-else class="empty-state" v-reveal>
          <span class="empty-state-mark" aria-hidden="true">✳</span>
          <h3>还没有作品</h3>
          <p>去编辑台添加第一个作品，它会出现在这里。</p>
          <RouterLink to="/studio?tab=projects&new=1" class="btn btn-primary">
            <AppIcon name="plus" :size="14" />
            添加作品
          </RouterLink>
        </div>
      </div>
    </section>

    <section class="section stack-teaser-section">
      <div class="container">
        <div class="stack-teaser glass holo" v-reveal v-spotlight="{ tilt: 2 }">
          <div class="stack-teaser-copy">
            <span class="eyebrow">STACK / 技术栈与核心能力</span>
            <h2 class="section-title">把想法落地，<em>靠的是这些。</em></h2>
            <p class="section-desc">
              从 8 个作品里整理出的技术地图：Vue 3 / React / TypeScript、IndexedDB / SQLite、Gemini / Ollama / 端侧 AI、ECharts / Chart.js，以及 Docker 与 GitHub Pages 的交付链路。
            </p>
            <div class="stack-teaser-stats">
              <span><strong>{{ stackGroups.length }}</strong> 个技术域</span>
              <span><strong>{{ stackTechCount }}</strong> 个技术关键词</span>
              <span><strong>{{ store.sortedProjects.length }}</strong> 个作品</span>
            </div>
            <div class="stack-teaser-actions">
              <RouterLink to="/about#stack" class="btn btn-primary">
                查看完整技术栈
                <AppIcon name="arrow-right" :size="14" />
              </RouterLink>
              <RouterLink to="/work" class="link-arrow">
                全部作品
                <AppIcon name="arrow-right" :size="14" />
              </RouterLink>
            </div>
          </div>

          <div class="stack-teaser-groups">
            <div v-for="group in stackGroups" :key="group.id" class="stack-teaser-group">
              <span class="stack-teaser-index">{{ group.index }}</span>
              <div class="stack-teaser-group-body">
                <strong>{{ group.title }}</strong>
                <span>{{ group.items.slice(0, 4).join(' · ') }}</span>
              </div>
              <span class="stack-teaser-icon"><AppIcon :name="group.icon" :size="15" /></span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section notes-section">
      <div class="container">
        <div class="section-head" v-reveal>
          <div class="section-head-copy">
            <span class="eyebrow">03 — NOTES / 最近手记</span>
            <h2 class="section-title">一些慢慢<em>想明白的事。</em></h2>
            <p class="section-desc">不追热点，只记录那些值得停下来想一想的瞬间。</p>
          </div>
          <RouterLink to="/notes" class="link-arrow">
            全部手记（{{ store.publishedNotes.length }}）
            <AppIcon name="arrow-right" :size="14" />
          </RouterLink>
        </div>

        <div class="notes-layout">
          <div v-if="latestNotes.length" class="notes-list">
            <RouterLink
              v-for="(note, index) in latestNotes"
              :key="note.id"
              :to="`/notes/${note.id}`"
              class="note-row glass"
              v-reveal="index * 70"
            >
              <span class="note-date">{{ formatDate(note.date) }}</span>
              <div class="note-main">
                <h3 class="note-title">{{ note.title }}</h3>
                <p class="note-excerpt">{{ note.excerpt }}</p>
                <div class="note-tags">
                  <span v-for="tag in note.tags.slice(0, 3)" :key="tag" class="tag">{{ tag }}</span>
                </div>
              </div>
              <div class="note-side">
                <span class="note-time">{{ readingMinutes(note.content) }} 分钟</span>
                <span class="note-arrow"><AppIcon name="arrow-right" :size="16" /></span>
              </div>
            </RouterLink>
          </div>

          <div v-else class="empty-state" v-reveal>
            <span class="empty-state-mark" aria-hidden="true">✳</span>
            <h3>还没有手记</h3>
            <p>写下第一篇手记，它会出现在这里。</p>
            <RouterLink to="/studio?tab=notes&new=1" class="btn btn-primary">
              <AppIcon name="plus" :size="14" />
              写一篇手记
            </RouterLink>
          </div>

          <aside class="colophon glass" v-reveal="120">
            <span class="eyebrow">COLOPHON / 关于本站</span>
            <blockquote class="colophon-quote">
              “{{ profile?.quote || '慢慢来，比较快。' }}”
            </blockquote>
            <p class="colophon-text">
              这个网站没有服务器，也没有账号。所有内容都住在你的浏览器里，打开即读，断网也能看。
            </p>
            <dl class="colophon-list">
              <div>
                <dt>存储</dt>
                <dd>浏览器 IndexedDB</dd>
              </div>
              <div>
                <dt>编辑</dt>
                <dd>右上角「编辑网站」</dd>
              </div>
              <div>
                <dt>发布</dt>
                <dd>导出 seed.json 后重新构建</dd>
              </div>
              <div>
                <dt>构建</dt>
                <dd>Vue 3 · Vite · Docker</dd>
              </div>
            </dl>
            <RouterLink to="/about#about-site" class="link-arrow">
              了解它如何工作
              <AppIcon name="arrow-right" :size="14" />
            </RouterLink>
          </aside>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero {
  position: relative;
  padding-top: clamp(1.5rem, 3vw, 2.5rem);
  overflow: hidden;
}

.hero-particles {
  position: absolute;
  inset: 0;
  z-index: 0;
  pointer-events: none;
  mask-image: linear-gradient(to bottom, black 0%, black 72%, transparent 100%);
  -webkit-mask-image: linear-gradient(to bottom, black 0%, black 72%, transparent 100%);
}

.hero-halo {
  position: absolute;
  top: 12%;
  right: 2%;
  width: min(46vw, 620px);
  aspect-ratio: 1;
  border-radius: 50%;
  background: conic-gradient(
    from 0deg,
    transparent 0deg 30deg,
    color-mix(in srgb, var(--accent) 55%, transparent) 80deg,
    transparent 130deg,
    color-mix(in srgb, var(--accent-2) 55%, transparent) 190deg,
    transparent 240deg,
    color-mix(in srgb, var(--accent-3) 55%, transparent) 300deg,
    transparent 350deg
  );
  filter: blur(72px);
  opacity: 0.38;
  pointer-events: none;
  mask-image: radial-gradient(circle, transparent 34%, black 56%, transparent 78%);
  -webkit-mask-image: radial-gradient(circle, transparent 34%, black 56%, transparent 78%);
  animation: spin-slow 34s linear infinite;
  will-change: transform;
}

.hero-inner {
  position: relative;
  z-index: 1;
}

.hero-top {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  justify-content: space-between;
}

.hero-issue {
  border-color: transparent;
  background: var(--accent-soft);
  color: var(--ink);
}

.hero-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.12fr) minmax(0, 0.88fr);
  gap: clamp(2.5rem, 6vw, 5.5rem);
  align-items: center;
  padding-top: clamp(2.8rem, 6vw, 5.5rem);
  padding-bottom: clamp(3rem, 6vw, 5rem);
}

.hero-kicker {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.hero-kicker-script {
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: -0.01em;
  background: linear-gradient(115deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.hero-kicker-line {
  width: 32px;
  height: 1.5px;
  border-radius: 999px;
  background: var(--line-strong);
}

.hero-title {
  margin-top: 1.4rem;
  color: var(--ink);
  font-size: clamp(3rem, 7vw, 5.8rem);
  line-height: 1.06;
}

.hero-line {
  display: block;
  font-size: 0.52em;
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--ink-2);
  margin-bottom: 0.35rem;
}

.hero-name {
  display: inline-block;
  background: linear-gradient(115deg, var(--accent) 0%, var(--accent-2) 38%, var(--accent-3) 62%, var(--accent) 100%);
  background-size: 220% 220%;
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  overflow-wrap: anywhere;
  padding-bottom: 0.08em;
  animation: gradient-shift 8s ease infinite;
  filter: drop-shadow(0 14px 34px color-mix(in srgb, var(--accent-2) 38%, transparent));
}

.hero-role {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-top: 1.6rem;
}

.hero-role .pill {
  font-size: 0.82rem;
  padding: 0.42rem 0.9rem;
}

.hero-tagline {
  color: var(--ink-2);
  font-size: 0.95rem;
  font-weight: 600;
}

.hero-intro {
  margin-top: 1.2rem;
  max-width: 46ch;
  color: var(--muted);
  font-size: 1rem;
  line-height: 1.95;
}

.hero-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 2.2rem;
}

.hero-meta {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.55rem;
  margin-top: 2.4rem;
}

.hero-status,
.meta-item,
.meta-edit {
  display: inline-flex;
  align-items: center;
  gap: 0.42rem;
  padding: 0.38rem 0.78rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 600;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.hero-status {
  color: var(--ink);
}

.meta-edit {
  color: var(--accent);
  transition: border-color 0.25s ease, transform 0.25s ease, background-color 0.25s ease;
}

.meta-edit:hover {
  border-color: var(--accent);
  background: var(--glass-strong);
  transform: translateY(-2px);
}

/* Hero profile card */
.hero-card {
  position: relative;
  margin: 0;
  padding: 0.85rem 0.85rem 1.1rem;
  border-radius: 34px;
  isolation: isolate;
  transform: perspective(1100px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transform-style: preserve-3d;
  animation: float-slow 7s ease-in-out infinite;
  box-shadow: var(--shadow-md), 0 0 90px -34px color-mix(in srgb, var(--accent-2) 70%, transparent);
  transition: box-shadow 0.4s ease, border-color 0.4s ease;
  will-change: transform;
}

.hero-orbit-ring {
  position: absolute;
  z-index: 0;
  border-radius: 50%;
  pointer-events: none;
}

.ring-1 {
  inset: -34px;
  border: 1px dashed color-mix(in srgb, var(--accent) 52%, transparent);
  animation: spin-slow 26s linear infinite;
}

.ring-2 {
  inset: -68px;
  border: 1px solid color-mix(in srgb, var(--accent-2) 30%, transparent);
  animation: spin-slow 40s linear infinite reverse;
}

.hero-card::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  background: radial-gradient(
    460px circle at var(--mx, 50%) var(--my, 50%),
    color-mix(in srgb, var(--accent) 26%, transparent),
    color-mix(in srgb, var(--accent-2) 12%, transparent) 38%,
    transparent 68%
  );
  opacity: var(--spot, 0);
  transition: opacity 0.35s ease;
  pointer-events: none;
}

.hero-card > *:not(.hero-card-glow):not(.float-chip):not(.hero-orbit-ring) {
  position: relative;
  z-index: 1;
}

.hero-card:hover {
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md), 0 0 0 1px color-mix(in srgb, var(--accent) 28%, transparent),
    0 40px 100px -36px color-mix(in srgb, var(--accent-2) 65%, transparent);
}

.hero-card-glow {
  position: absolute;
  inset: -20% -15% auto auto;
  width: 70%;
  aspect-ratio: 1;
  border-radius: 50%;
  background: radial-gradient(circle, color-mix(in srgb, var(--accent) 45%, transparent), transparent 68%);
  filter: blur(28px);
  pointer-events: none;
}

.hero-card-cover {
  position: relative;
  display: flex;
  align-items: center;
  justify-content: space-between;
  height: 118px;
  padding: 1rem 1.2rem;
  border-radius: 24px;
  background: linear-gradient(135deg, var(--accent) 0%, var(--accent-2) 38%, var(--accent-3) 68%, var(--accent) 100%);
  background-size: 220% 220%;
  color: #fff;
  overflow: hidden;
  animation: gradient-shift 9s ease infinite;
}

.hero-card-scan {
  position: absolute;
  top: -20%;
  left: -45%;
  width: 34%;
  height: 140%;
  background: linear-gradient(90deg, transparent, rgba(255, 255, 255, 0.42), transparent);
  transform: skewX(-18deg);
  animation: hero-scan 5.5s ease-in-out infinite;
  pointer-events: none;
}

.hero-orb {
  position: absolute;
  top: 50%;
  right: 32%;
  width: 82px;
  height: 82px;
  margin-top: -41px;
  border-radius: 50%;
  background:
    radial-gradient(circle at 32% 28%, rgba(255, 255, 255, 0.95), transparent 28%),
    radial-gradient(circle at 68% 72%, color-mix(in srgb, var(--lime) 88%, transparent), transparent 56%),
    conic-gradient(from 210deg, var(--accent), var(--accent-2), var(--accent-3), var(--accent));
  box-shadow: 0 0 44px color-mix(in srgb, var(--accent-2) 70%, transparent),
    inset -10px -12px 24px rgba(0, 0, 0, 0.18), inset 8px 8px 18px rgba(255, 255, 255, 0.35);
  animation: orb-float 6s ease-in-out infinite;
  pointer-events: none;
}

.hero-orb::before {
  content: '';
  position: absolute;
  inset: -14px;
  border-radius: 50%;
  border: 1px dashed rgba(255, 255, 255, 0.55);
  animation: spin-slow 14s linear infinite;
}

.hero-orb::after {
  content: '';
  position: absolute;
  inset: -28px;
  border-radius: 50%;
  border: 1px solid rgba(255, 255, 255, 0.28);
}

@keyframes orb-float {
  0%,
  100% {
    translate: 0 0;
  }
  50% {
    translate: 0 -8px;
  }
}

.hero-card-cover::after {
  content: '';
  position: absolute;
  right: -30px;
  bottom: -50px;
  width: 160px;
  height: 160px;
  border-radius: 50%;
  border: 22px solid rgba(255, 255, 255, 0.18);
}

.hero-card-star {
  font-size: 1.5rem;
  line-height: 1;
  animation: spin-slow 18s linear infinite;
}

.hero-card-label {
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.18em;
  opacity: 0.9;
}

.hero-card-body {
  display: flex;
  align-items: center;
  gap: 0.85rem;
  padding: 1.1rem 0.55rem 0;
}

.hero-avatar {
  display: grid;
  place-items: center;
  width: 58px;
  height: 58px;
  flex: none;
  border-radius: 20px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 800;
  box-shadow: 0 14px 28px -12px color-mix(in srgb, var(--accent-2) 80%, transparent);
  overflow: hidden;
}

.hero-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.hero-card-name {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
  flex: 1;
}

.hero-card-name strong {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.hero-card-name span {
  color: var(--muted);
  font-size: 0.78rem;
  font-weight: 600;
}

.hero-card-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  flex: none;
  padding: 0.3rem 0.65rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  font-size: 0.68rem;
  font-weight: 650;
  color: var(--ink-2);
}

.hero-quote {
  margin: 1rem 0.55rem 0;
  padding: 0.85rem 1rem;
  border-left: 3px solid var(--accent);
  border-radius: 0 16px 16px 0;
  background: color-mix(in srgb, var(--accent) 8%, transparent);
  color: var(--ink-2);
  font-size: 0.88rem;
  line-height: 1.75;
}

.hero-card-stats {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 0.5rem;
  margin: 1rem 0.55rem 0;
}

.hero-stat {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  padding: 0.7rem 0.5rem;
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  background: var(--glass);
  text-align: center;
}

.hero-stat strong {
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 800;
  letter-spacing: -0.03em;
  background: linear-gradient(115deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.hero-stat span {
  color: var(--muted);
  font-size: 0.68rem;
  font-weight: 600;
}

.hero-card-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin: 1rem 0.65rem 0;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.12em;
}

.float-chip {
  position: absolute;
  z-index: 3;
  padding: 0.42rem 0.8rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass-strong);
  box-shadow: var(--shadow-sm);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 700;
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  white-space: nowrap;
}

.chip-a {
  top: 64px;
  right: -64px;
  animation: float-slow 5.5s ease-in-out infinite;
}

.chip-b {
  bottom: 64px;
  left: -96px;
  animation: float-slow 6.5s ease-in-out infinite reverse;
}

.chip-c {
  top: -22px;
  left: 12%;
  animation: float-slow 6s ease-in-out infinite 0.8s;
}

.chip-d {
  right: 12%;
  bottom: -22px;
  animation: float-slow 7s ease-in-out infinite reverse 0.4s;
}

/* Marquee */
.marquee {
  position: relative;
  z-index: 1;
  margin-top: 0.5rem;
  padding: 0.9rem 0;
  border-top: 1px solid var(--line);
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--glass) 70%, transparent);
  overflow: hidden;
  mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
  -webkit-mask-image: linear-gradient(to right, transparent, black 8%, black 92%, transparent);
}

.marquee-track {
  display: flex;
  width: max-content;
  animation: marquee 26s linear infinite;
}

.marquee-item {
  display: inline-flex;
  align-items: center;
  gap: 1.6rem;
  padding-right: 1.6rem;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 800;
  letter-spacing: 0.06em;
  color: var(--ink-2);
}

.marquee-star {
  color: var(--accent);
  font-size: 0.85rem;
}

.hero-tech-marquee {
  position: relative;
  z-index: 1;
  padding: 0.35rem 0 0.55rem;
  border-bottom: 1px solid var(--line);
  background: color-mix(in srgb, var(--glass) 55%, transparent);
}

@keyframes marquee {
  to {
    transform: translateX(-50%);
  }
}

/* Now */
.now-section {
  padding-top: clamp(3.5rem, 7vw, 6rem);
}

.now-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.85fr) minmax(0, 1.15fr);
  gap: clamp(2rem, 5vw, 5rem);
  align-items: start;
}

.now-head {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  position: sticky;
  top: 110px;
}

.now-list {
  display: flex;
  flex-direction: column;
  gap: 0.75rem;
}

.now-item {
  display: grid;
  grid-template-columns: auto 96px minmax(0, 1fr);
  align-items: center;
  gap: 1rem;
  padding: 1.05rem 1.3rem;
  border-radius: 22px;
  transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
}

.now-item:hover {
  transform: translateX(6px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md);
}

.now-index {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-sans);
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.04em;
}

.now-label {
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--muted);
}

.now-text {
  color: var(--ink);
  font-size: 0.94rem;
  font-weight: 550;
  line-height: 1.7;
}

.now-empty {
  padding: 2rem;
  border-radius: 24px;
  color: var(--muted);
  font-size: 0.92rem;
  line-height: 1.9;
}

/* Work */
.work-showcase {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 1.25rem;
  align-items: start;
}

.work-side {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
}

/* Stack teaser */
.stack-teaser-section {
  padding-top: clamp(2rem, 4vw, 3rem);
}

.stack-teaser {
  --ink: #f2f6ff;
  --ink-2: #c3cde8;
  --muted: #93a2c7;
  --glass: rgba(255, 255, 255, 0.06);
  --glass-strong: rgba(255, 255, 255, 0.1);
  --glass-border: rgba(255, 255, 255, 0.14);
  --line: rgba(255, 255, 255, 0.1);
  --line-strong: rgba(255, 255, 255, 0.22);
  --accent: #2ee6c8;
  --accent-2: #7c96ff;
  --accent-3: #c39bff;
  --accent-soft: #0d2f2b;
  --shadow-md: 0 24px 60px -28px rgba(0, 0, 0, 0.65);
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1.05fr);
  gap: clamp(1.8rem, 4vw, 3.5rem);
  align-items: center;
  padding: clamp(1.6rem, 4vw, 3rem);
  border-radius: 34px;
  overflow: hidden;
  isolation: isolate;
  color: var(--ink);
  background:
    radial-gradient(circle at 12% 18%, rgba(46, 230, 200, 0.18), transparent 42%),
    radial-gradient(circle at 88% 82%, rgba(124, 150, 255, 0.24), transparent 48%),
    linear-gradient(135deg, rgba(7, 11, 24, 0.96), rgba(12, 18, 42, 0.94));
  border-color: rgba(255, 255, 255, 0.16);
  box-shadow: 0 40px 100px -42px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  transform: perspective(1100px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg));
  transition: transform 0.4s cubic-bezier(0.2, 0.7, 0.2, 1), box-shadow 0.4s ease, border-color 0.4s ease;
  will-change: transform;
}

.stack-teaser::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  background: radial-gradient(
    520px circle at var(--mx, 50%) var(--my, 50%),
    color-mix(in srgb, var(--accent) 22%, transparent),
    color-mix(in srgb, var(--accent-2) 10%, transparent) 40%,
    transparent 70%
  );
  opacity: var(--spot, 0);
  transition: opacity 0.35s ease;
  pointer-events: none;
}

.stack-teaser > * {
  position: relative;
  z-index: 1;
}

.stack-teaser:hover {
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md), 0 0 0 1px color-mix(in srgb, var(--accent) 28%, transparent),
    0 40px 90px -36px color-mix(in srgb, var(--accent-2) 60%, transparent);
}

.stack-teaser-copy {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.9rem;
  min-width: 0;
}

.stack-teaser-copy .section-desc {
  max-width: 52ch;
}

.stack-teaser-stats {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.stack-teaser-stats span {
  display: inline-flex;
  align-items: baseline;
  gap: 0.3rem;
  padding: 0.35rem 0.7rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 650;
}

.stack-teaser-stats strong {
  color: var(--accent);
  font-family: var(--font-display);
  font-size: 0.95rem;
  font-weight: 800;
}

.stack-teaser-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.8rem;
  margin-top: 0.3rem;
}

.stack-teaser-groups {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
}

.stack-teaser-group {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  padding: 0.75rem 0.85rem;
  border: 1px solid var(--glass-border);
  border-radius: 18px;
  background: var(--glass);
  transition: transform 0.3s ease, border-color 0.3s ease;
}

.stack-teaser-group:hover {
  transform: translateX(4px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
}

.stack-teaser-index {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 800;
}

.stack-teaser-group-body {
  display: flex;
  flex-direction: column;
  gap: 0.12rem;
  min-width: 0;
  flex: 1;
}

.stack-teaser-group-body strong {
  font-family: var(--font-display);
  font-size: 0.92rem;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.stack-teaser-group-body span {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 600;
  line-height: 1.5;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.stack-teaser-icon {
  display: grid;
  place-items: center;
  flex: none;
  width: 30px;
  height: 30px;
  border: 1px solid var(--glass-border);
  border-radius: 10px;
  background: var(--glass);
  color: var(--accent);
}

/* Notes */
.notes-layout {
  display: grid;
  grid-template-columns: minmax(0, 1.35fr) minmax(0, 0.65fr);
  gap: 1.5rem;
  align-items: start;
}

.notes-list {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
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
  letter-spacing: 0.04em;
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

.colophon {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1rem;
  padding: 1.6rem;
  border-radius: 28px;
}

.colophon-quote {
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  line-height: 1.6;
  color: var(--ink);
}

.colophon-text {
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.85;
}

.colophon-list {
  display: flex;
  flex-direction: column;
  width: 100%;
  border-top: 1px solid var(--line);
}

.colophon-list > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.62rem 0;
  border-bottom: 1px solid var(--line);
}

.colophon-list dt {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 650;
  white-space: nowrap;
}

.colophon-list dd {
  color: var(--ink-2);
  font-size: 0.8rem;
  font-weight: 600;
  text-align: right;
}

@keyframes gradient-shift {
  0%,
  100% {
    background-position: 0% 50%;
  }
  50% {
    background-position: 100% 50%;
  }
}

@keyframes hero-scan {
  0%,
  55% {
    left: -45%;
  }
  100% {
    left: 130%;
  }
}

@media (max-width: 1120px) {
  .float-chip {
    display: none;
  }
}

@media (max-width: 980px) {
  .hero-grid {
    grid-template-columns: 1fr;
    gap: 3rem;
  }

  .hero-card {
    max-width: 480px;
    width: 100%;
    margin-inline: auto;
  }

  .now-grid,
  .notes-layout {
    grid-template-columns: 1fr;
  }

  .now-head {
    position: static;
  }

  .work-showcase,
  .stack-teaser {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 680px) {
  .hero-top {
    justify-content: flex-start;
  }

  .hero-card-label {
    display: none;
  }

  .hero-orb {
    right: 18%;
  }

  .hero-issue {
    display: none;
  }

  .hero-title {
    font-size: clamp(2.6rem, 13vw, 3.8rem);
  }

  .float-chip {
    display: none;
  }

  .now-item {
    grid-template-columns: auto minmax(0, 1fr);
    gap: 0.75rem;
  }

  .now-label {
    grid-column: 2;
  }

  .now-text {
    grid-column: 2;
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
