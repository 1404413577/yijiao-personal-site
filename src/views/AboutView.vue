<script setup lang="ts">
import { computed } from 'vue'
import { useSiteStore } from '@/stores/site'
import ParticleField from '@/components/ParticleField.vue'
import AppIcon from '@/components/AppIcon.vue'
import { coreCapabilities, stackGroups, stackTechCount } from '@/config/stack'
import TechMarquee from '@/components/TechMarquee.vue'

const store = useSiteStore()

const profile = computed(() => store.profile)
const initial = computed(() => store.displayName.trim().charAt(0) || '✳')
const email = computed(() => profile.value?.email.trim() ?? '')
const socials = computed(() => profile.value?.socials ?? [])
const bioParagraphs = computed(() =>
  (profile.value?.bio ?? '')
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean),
)
const localFirstNote = computed(
  () => store.publishedNotes.find((note) => note.id === 'n-local-first') ?? store.publishedNotes[0] ?? null,
)

const siteSteps = [
  {
    num: '01',
    title: '浏览器里的数据库',
    text: '个人资料、作品和手记都保存在 IndexedDB 里。刷新页面、关掉标签页再回来，它们都还在。',
  },
  {
    num: '02',
    title: '一份种子文件',
    text: '第一次打开时，浏览器会读取 seed.json 作为初始内容。你在编辑台导出的文件，就是下一次发布的起点。',
  },
  {
    num: '03',
    title: '一个 Docker 容器',
    text: 'Vue 构建出的静态文件由 Nginx 提供，整个网站装在一个容器里，一条命令就能跑起来。',
  },
]

const stack = [
  'Vue 3',
  'Vite',
  'TypeScript',
  'IndexedDB',
  'Pinia',
  'Vue Router',
  'marked',
  'Docker',
  'Nginx',
  'GitHub Pages',
]

const projectCount = computed(() => store.sortedProjects.length)
const liveCount = computed(() => store.sortedProjects.filter((project) => project.status === '已上线').length)

const allTechItems = [...new Set(stackGroups.flatMap((group) => group.items))]
const marqueeSplit = Math.ceil(allTechItems.length / 2)
const marqueeRowOne = allTechItems.slice(0, marqueeSplit)
const marqueeRowTwo = allTechItems.slice(marqueeSplit)
</script>

<template>
  <div class="about-page">
    <section class="page-hero">
      <div class="page-hero-particles">
        <ParticleField :density="46" :link-distance="112" />
      </div>
      <div class="container page-hero-inner">
        <div class="page-hero-top" v-reveal>
          <span class="eyebrow">ABOUT / 关于</span>
          <span class="pill">NICE TO MEET YOU</span>
        </div>
        <h1 class="page-title display" v-reveal="60">
          关于我，<br /><em>以及这个角落。</em>
        </h1>
      </div>
    </section>

    <section class="about-intro">
      <div class="container about-grid">
        <figure class="portrait glass" v-reveal>
          <div class="portrait-frame">
            <img
              v-if="profile?.avatar"
              :src="profile.avatar"
              :alt="`${store.displayName} 的头像`"
            />
            <template v-else>
              <span class="portrait-orb orb-a" aria-hidden="true"></span>
              <span class="portrait-orb orb-b" aria-hidden="true"></span>
              <span class="portrait-ring" aria-hidden="true"></span>
              <span class="portrait-mark" aria-hidden="true">✳</span>
              <span class="portrait-initial">{{ initial }}</span>
            </template>
          </div>
          <figcaption class="portrait-caption">
            <div class="portrait-name">
              <strong>{{ store.displayName }}</strong>
              <span>{{ profile?.role || '独立创作者' }}</span>
            </div>
            <div class="portrait-meta">
              <span class="pill"><AppIcon name="map-pin" :size="12" /> {{ profile?.location || '某处' }}</span>
              <span class="pill portrait-status"><span class="dot dot-pulse"></span>{{ profile?.availability || '开放合作' }}</span>
            </div>
          </figcaption>
        </figure>

        <div class="bio-col" v-reveal="80">
          <span class="eyebrow">HELLO / 你好</span>
          <h2 class="bio-title display">很高兴认识你，<br />我是<em>{{ store.displayName }}</em>。</h2>
          <div class="bio-text">
            <p v-for="(paragraph, index) in bioParagraphs" :key="index">{{ paragraph }}</p>
            <p v-if="!bioParagraphs.length" class="muted">
              还没有填写个人简介。去编辑台写下关于你的几段话吧。
            </p>
          </div>

          <dl class="bio-facts glass">
            <div>
              <dt>EMAIL</dt>
              <dd>
                <a v-if="email" :href="`mailto:${email}`">{{ email }}</a>
                <RouterLink v-else to="/studio?tab=profile">去编辑台填写</RouterLink>
              </dd>
            </div>
            <div>
              <dt>LOCATION</dt>
              <dd>{{ profile?.location || '某处' }}</dd>
            </div>
            <div>
              <dt>STATUS</dt>
              <dd>{{ profile?.availability || '开放合作' }}</dd>
            </div>
          </dl>

          <div class="bio-actions">
            <RouterLink to="/work" class="btn btn-primary">
              看看我的作品
              <AppIcon name="arrow-right" :size="14" />
            </RouterLink>
            <RouterLink to="/studio?tab=profile" class="link-arrow">
              编辑关于页
            </RouterLink>
            <a
              v-for="item in socials"
              :key="item.label"
              :href="item.url"
              :target="item.url.startsWith('mailto:') ? undefined : '_blank'"
              :rel="item.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'"
              class="link-arrow"
            >
              {{ item.label }}
              <AppIcon name="arrow-up-right" :size="12" />
            </a>
          </div>
        </div>
      </div>
    </section>

    <section v-if="profile?.timeline?.length" class="section timeline-section">
      <div class="container">
        <div class="section-head" v-reveal>
          <div class="section-head-copy">
            <span class="eyebrow">TIMELINE / 时间线</span>
            <h2 class="section-title">一些<em>路过的站。</em></h2>
            <p class="section-desc">不一定是大事，但都是让我变成现在这样的时刻。</p>
          </div>
          <RouterLink to="/studio?tab=profile" class="link-arrow">
            编辑时间线
            <AppIcon name="arrow-right" :size="14" />
          </RouterLink>
        </div>

        <ol class="timeline">
          <li
            v-for="(item, index) in profile.timeline"
            :key="`${item.year}-${index}`"
            class="timeline-item glass"
            v-reveal="index * 60"
          >
            <span class="timeline-year">{{ item.year }}</span>
            <div class="timeline-content">
              <h3>{{ item.title }}</h3>
              <p v-if="item.description">{{ item.description }}</p>
            </div>
            <span class="timeline-dot" aria-hidden="true"></span>
          </li>
        </ol>
      </div>
    </section>

    <section v-if="profile?.skills?.length" class="section skills-section">
      <div class="container">
        <div class="section-head" v-reveal>
          <div class="section-head-copy">
            <span class="eyebrow">TOOLKIT / 技能与工具</span>
            <h2 class="section-title">我常用的<em>几样东西。</em></h2>
            <p class="section-desc">不算什么都会，只是把几件喜欢的事，慢慢做得更熟一点。</p>
          </div>
          <RouterLink to="/studio?tab=profile" class="link-arrow">
            编辑技能
            <AppIcon name="arrow-right" :size="14" />
          </RouterLink>
        </div>

        <div class="skills-grid">
          <article
            v-for="(group, index) in profile.skills"
            :key="group.group"
            class="skill-card glass"
            v-reveal="index * 70"
          >
            <span class="skill-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <h3>{{ group.group }}</h3>
            <ul class="skill-items">
              <li v-for="item in group.items" :key="item">{{ item }}</li>
            </ul>
          </article>
        </div>
      </div>
    </section>

    <section id="stack" class="section stack-section">
      <div class="container stack-shell">
        <div class="section-head" v-reveal>
          <div class="section-head-copy">
            <span class="eyebrow">STACK / 技术栈与核心能力</span>
            <h2 class="section-title">这些项目，<em>是用什么做出来的。</em></h2>
            <p class="section-desc">
              把 8 个作品里的技术选择与核心能力整理成一张地图：从浏览器里的数据库，到端侧 AI、可视化与 Docker 部署。
            </p>
          </div>
          <RouterLink to="/work" class="link-arrow">
            去看作品
            <AppIcon name="arrow-right" :size="14" />
          </RouterLink>
        </div>

        <div class="stack-stats glass" v-reveal>
          <div class="stack-stat">
            <strong>{{ projectCount }}</strong>
            <span>个项目</span>
          </div>
          <div class="stack-stat">
            <strong>{{ liveCount }}</strong>
            <span>个已上线</span>
          </div>
          <div class="stack-stat">
            <strong>{{ stackGroups.length }}</strong>
            <span>个技术域</span>
          </div>
          <div class="stack-stat">
            <strong>{{ stackTechCount }}</strong>
            <span>个技术关键词</span>
          </div>
        </div>

        <div class="stack-marquee-wrap" v-reveal>
          <TechMarquee :items="marqueeRowOne" :speed="38" />
          <TechMarquee :items="marqueeRowTwo" reverse :speed="46" />
        </div>

        <div class="stack-grid">
          <article
            v-for="(group, index) in stackGroups"
            :key="group.id"
            class="stack-card glass holo"
            v-reveal="index * 60"
            v-spotlight="{ tilt: 3 }"
          >
            <div class="stack-card-head">
              <span class="stack-index">{{ group.index }}</span>
              <span class="stack-icon"><AppIcon :name="group.icon" :size="16" /></span>
              <span class="stack-en">{{ group.en }}</span>
            </div>
            <h3>{{ group.title }}</h3>
            <p class="stack-summary">{{ group.summary }}</p>
            <ul class="stack-items">
              <li v-for="item in group.items" :key="item">{{ item }}</li>
            </ul>
            <div class="stack-projects" :title="group.projects.join('、')">
              <span class="stack-projects-label">用于</span>
              <span v-for="project in group.projects.slice(0, 4)" :key="project" class="stack-project">
                {{ project }}
              </span>
              <span v-if="group.projects.length > 4" class="stack-project-more">
                +{{ group.projects.length - 4 }}
              </span>
            </div>
          </article>
        </div>

        <div class="capability-panel glass holo" v-reveal>
          <div class="capability-head">
            <span class="eyebrow">CORE / 核心能力</span>
            <h3 class="capability-title display">从页面到端侧，<em>一条完整的能力链。</em></h3>
          </div>
          <div class="capability-grid">
            <article
              v-for="(capability, index) in coreCapabilities"
              :key="capability.title"
              class="capability-item holo"
              v-spotlight="{ tilt: 2 }"
            >
              <span class="capability-num">{{ String(index + 1).padStart(2, '0') }}</span>
              <div class="capability-body">
                <div class="capability-title-row">
                  <h4>{{ capability.title }}</h4>
                  <span>{{ capability.en }}</span>
                </div>
                <p>{{ capability.description }}</p>
                <div class="capability-projects">
                  <span v-for="project in capability.projects" :key="project">{{ project }}</span>
                </div>
              </div>
            </article>
          </div>
        </div>
      </div>
    </section>

    <section id="about-site" class="site-section">
      <div class="container">
        <div class="site-inner glass" v-reveal>
          <div class="site-head">
            <span class="eyebrow">UNDER THE HOOD / 关于这个网站</span>
            <h2 class="site-title display">这个网站，<br /><em>是怎么运转的。</em></h2>
            <p class="site-lead">
              它没有后端，没有数据库服务器，也没有账号系统。所有内容都住在你的浏览器里——这既是一种限制，也是一种自由。
            </p>
          </div>

          <div class="site-steps">
            <article v-for="step in siteSteps" :key="step.num" class="site-step">
              <span class="step-num">{{ step.num }}</span>
              <h3>{{ step.title }}</h3>
              <p>{{ step.text }}</p>
            </article>
          </div>

          <div class="site-foot">
            <div class="site-stack-row">
              <span class="stack-label">BUILT WITH</span>
              <span v-for="item in stack" :key="item" class="stack-item">{{ item }}</span>
            </div>
            <div class="site-actions">
              <RouterLink to="/studio?tab=data" class="btn btn-primary">
                打开编辑台
                <AppIcon name="arrow-right" :size="14" />
              </RouterLink>
              <RouterLink
                v-if="localFirstNote"
                :to="`/notes/${localFirstNote.id}`"
                class="link-arrow"
              >
                读读建站手记
                <AppIcon name="arrow-right" :size="14" />
              </RouterLink>
            </div>
          </div>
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

.about-intro {
  padding-bottom: clamp(2rem, 4vw, 3rem);
}

.about-grid {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: clamp(2rem, 5vw, 4.5rem);
  align-items: start;
}

.portrait {
  margin: 0;
  min-width: 0;
  padding: 0.75rem 0.75rem 1.1rem;
  border-radius: 32px;
}

.portrait-frame {
  position: relative;
  aspect-ratio: 4 / 5;
  border-radius: 24px;
  background: linear-gradient(150deg, var(--accent) 0%, var(--accent-2) 55%, var(--accent-3) 100%);
  overflow: hidden;
  isolation: isolate;
}

.portrait-frame img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.portrait-orb {
  position: absolute;
  border-radius: 50%;
  filter: blur(2px);
}

.orb-a {
  top: -18%;
  right: -22%;
  width: 70%;
  aspect-ratio: 1;
  background: rgba(255, 255, 255, 0.24);
}

.orb-b {
  bottom: -24%;
  left: -18%;
  width: 62%;
  aspect-ratio: 1;
  background: rgba(255, 255, 255, 0.16);
}

.portrait-ring {
  position: absolute;
  top: 50%;
  left: 50%;
  width: 78%;
  aspect-ratio: 1;
  border: 1.5px dashed rgba(255, 255, 255, 0.55);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: spin-slow 26s linear infinite;
}

.portrait-mark {
  position: absolute;
  top: 1.1rem;
  right: 1.2rem;
  color: #fff;
  font-size: 1.1rem;
  line-height: 1;
  opacity: 0.9;
}

.portrait-initial {
  position: absolute;
  bottom: 6%;
  left: 8%;
  color: #fff;
  font-family: var(--font-display);
  font-size: clamp(4rem, 8vw, 6.5rem);
  font-weight: 800;
  line-height: 1;
  letter-spacing: -0.05em;
  text-shadow: 0 18px 40px rgba(7, 11, 24, 0.25);
}

.portrait-caption {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 1rem 0.55rem 0;
}

.portrait-name {
  display: flex;
  align-items: baseline;
  gap: 0.75rem;
  flex-wrap: wrap;
}

.portrait-name strong {
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.portrait-name span {
  color: var(--muted);
  font-size: 0.84rem;
  font-weight: 600;
}

.portrait-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.portrait-status {
  color: var(--ink);
}

.bio-col {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.1rem;
  min-width: 0;
}

.bio-title {
  font-size: clamp(1.8rem, 3.6vw, 2.7rem);
  line-height: 1.25;
}

.bio-text {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  color: var(--ink-2);
  font-size: 0.98rem;
  line-height: 1.95;
}

.bio-facts {
  display: flex;
  flex-direction: column;
  width: 100%;
  margin-top: 0.4rem;
  padding: 0.4rem 1.3rem;
  border-radius: 22px;
}

.bio-facts > div {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.72rem 0;
  border-bottom: 1px solid var(--line);
}

.bio-facts > div:last-child {
  border-bottom: 0;
}

.bio-facts dt {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.66rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.bio-facts dd {
  color: var(--ink);
  font-size: 0.86rem;
  font-weight: 600;
  text-align: right;
  overflow-wrap: anywhere;
}

.bio-facts a {
  color: var(--accent);
  transition: opacity 0.2s ease;
}

.bio-facts a:hover {
  opacity: 0.75;
}

.bio-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.7rem;
  margin-top: 0.4rem;
}

/* Timeline */
.timeline {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.timeline-item {
  display: grid;
  grid-template-columns: 100px minmax(0, 1fr) auto;
  align-items: center;
  gap: 1.25rem;
  padding: 1.25rem 1.4rem;
  border-radius: 24px;
  transition: transform 0.3s ease, border-color 0.3s ease, box-shadow 0.3s ease;
}

.timeline-item:hover {
  transform: translateX(6px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md);
}

.timeline-year {
  display: inline-grid;
  place-items: center;
  padding: 0.45rem 0.7rem;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-display);
  font-size: 0.92rem;
  font-weight: 800;
  letter-spacing: 0.02em;
}

.timeline-content h3 {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  line-height: 1.4;
}

.timeline-content p {
  margin-top: 0.3rem;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.8;
}

.timeline-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 0 5px color-mix(in srgb, var(--accent) 18%, transparent);
}

/* Skills */
.skills-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.1rem;
}

.skill-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.8rem;
  padding: 1.5rem;
  border-radius: 26px;
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.35s ease, box-shadow 0.35s ease;
}

.skill-card:hover {
  transform: translateY(-5px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md);
}

.skill-index {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: var(--accent-soft);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 800;
}

.skill-card h3 {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.skill-items {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.skill-items li {
  padding: 0.28rem 0.68rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.76rem;
  font-weight: 600;
}

/* Stack */
.stack-section {
  padding-bottom: clamp(2rem, 4vw, 3rem);
}

.stack-shell {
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
  padding: clamp(1.25rem, 4vw, 3rem);
  border: 1px solid rgba(255, 255, 255, 0.14);
  border-radius: 40px;
  color: var(--ink);
  background:
    radial-gradient(circle at 10% 12%, rgba(46, 230, 200, 0.16), transparent 38%),
    radial-gradient(circle at 90% 88%, rgba(124, 150, 255, 0.22), transparent 44%),
    linear-gradient(135deg, rgba(7, 11, 24, 0.97), rgba(12, 18, 42, 0.95));
  box-shadow: 0 44px 110px -44px rgba(0, 0, 0, 0.72), inset 0 1px 0 rgba(255, 255, 255, 0.1);
  overflow: hidden;
  isolation: isolate;
}

.stack-shell::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  background-image: radial-gradient(rgba(255, 255, 255, 0.12) 1px, transparent 1px);
  background-size: 28px 28px;
  opacity: 0.35;
  mask-image: radial-gradient(ellipse at 50% 20%, black 0%, transparent 72%);
  -webkit-mask-image: radial-gradient(ellipse at 50% 20%, black 0%, transparent 72%);
  pointer-events: none;
}

.stack-shell > * {
  position: relative;
  z-index: 1;
}

.stack-stats {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 0.75rem;
  margin-bottom: 1.1rem;
  padding: 0.65rem;
  border-radius: 26px;
}

.stack-stat {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2rem;
  padding: 1rem 0.75rem;
  border: 1px solid var(--glass-border);
  border-radius: 20px;
  background: var(--glass);
  text-align: center;
}

.stack-stat strong {
  font-family: var(--font-display);
  font-size: clamp(1.6rem, 3vw, 2.2rem);
  font-weight: 800;
  letter-spacing: -0.04em;
  line-height: 1;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
}

.stack-stat span {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 650;
  letter-spacing: 0.04em;
}

.stack-marquee-wrap {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  margin-bottom: 1.1rem;
  padding: 0.45rem 0.35rem;
  border: 1px solid var(--glass-border);
  border-radius: 24px;
  background: color-mix(in srgb, var(--glass) 72%, transparent);
  overflow: hidden;
}

.stack-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1.1rem;
}

.stack-card {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.75rem;
  min-width: 0;
  padding: 1.5rem;
  border-radius: 26px;
  overflow: hidden;
  isolation: isolate;
  transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--lift, 0px));
  transform-style: preserve-3d;
  transition: transform 0.35s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.35s ease, box-shadow 0.35s ease;
  will-change: transform;
}

.stack-card::before,
.capability-item::before {
  content: '';
  position: absolute;
  inset: 0;
  z-index: 0;
  border-radius: inherit;
  background: radial-gradient(
    360px circle at var(--mx, 50%) var(--my, 50%),
    color-mix(in srgb, var(--accent) 22%, transparent),
    color-mix(in srgb, var(--accent-2) 10%, transparent) 40%,
    transparent 70%
  );
  opacity: var(--spot, 0);
  transition: opacity 0.35s ease;
  pointer-events: none;
}

.stack-card > *,
.capability-item > * {
  position: relative;
  z-index: 1;
}

.stack-card:hover {
  --lift: -5px;
  border-color: color-mix(in srgb, var(--accent) 60%, var(--glass-border));
  box-shadow: var(--shadow-md), 0 0 0 1px color-mix(in srgb, var(--accent) 28%, transparent),
    0 30px 70px -30px color-mix(in srgb, var(--accent-2) 55%, transparent);
}

.stack-card-head {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  width: 100%;
}

.stack-index {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-sans);
  font-size: 0.68rem;
  font-weight: 800;
}

.stack-icon {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 1px solid var(--glass-border);
  border-radius: 11px;
  background: var(--glass);
  color: var(--accent);
}

.stack-en {
  margin-left: auto;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-align: right;
}

.stack-card h3 {
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.stack-summary {
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.8;
}

.stack-items {
  display: flex;
  flex-wrap: wrap;
  gap: 0.38rem;
}

.stack-items li {
  padding: 0.28rem 0.62rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 600;
}

.stack-projects {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.35rem;
  margin-top: auto;
  padding-top: 0.85rem;
  border-top: 1px solid var(--line);
  width: 100%;
}

.stack-projects-label {
  margin-right: 0.15rem;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.1em;
}

.stack-project,
.stack-project-more {
  padding: 0.2rem 0.5rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.68rem;
  font-weight: 650;
}

.stack-project-more {
  color: var(--accent);
}

.capability-panel {
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
  margin-top: 1.1rem;
  padding: clamp(1.5rem, 3.5vw, 2.5rem);
  border-radius: 32px;
}

.capability-head {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
}

.capability-title {
  font-size: clamp(1.5rem, 3vw, 2.2rem);
  line-height: 1.3;
}

.capability-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.85rem;
}

.capability-item {
  position: relative;
  display: flex;
  align-items: flex-start;
  gap: 0.9rem;
  padding: 1.15rem;
  border: 1px solid var(--glass-border);
  border-radius: 22px;
  background: var(--glass);
  overflow: hidden;
  isolation: isolate;
  transform: perspective(900px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg)) translateY(var(--lift, 0px));
  transition: border-color 0.3s ease, transform 0.3s ease, box-shadow 0.3s ease;
}

.capability-item:hover {
  --lift: -3px;
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: 0 20px 50px -28px color-mix(in srgb, var(--accent-2) 55%, transparent);
}

.capability-num {
  display: grid;
  place-items: center;
  flex: none;
  width: 34px;
  height: 34px;
  border-radius: 11px;
  background: var(--accent-soft);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.68rem;
  font-weight: 800;
}

.capability-body {
  min-width: 0;
}

.capability-title-row {
  display: flex;
  align-items: baseline;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.capability-title-row h4 {
  font-family: var(--font-display);
  font-size: 1.02rem;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.capability-title-row span {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.6rem;
  font-weight: 700;
  letter-spacing: 0.08em;
}

.capability-body p {
  margin-top: 0.35rem;
  color: var(--muted);
  font-size: 0.84rem;
  line-height: 1.8;
}

.capability-projects {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-top: 0.65rem;
}

.capability-projects span {
  padding: 0.18rem 0.5rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.66rem;
  font-weight: 650;
}

/* Site section */
.site-section {
  padding-bottom: clamp(2rem, 5vw, 4rem);
}

.site-inner {
  display: flex;
  flex-direction: column;
  gap: clamp(2rem, 4vw, 3rem);
  padding: clamp(1.8rem, 4.5vw, 3.5rem);
  border-radius: 36px;
}

.site-head {
  display: flex;
  flex-direction: column;
  gap: 0.9rem;
  max-width: 720px;
}

.site-title {
  font-size: clamp(2rem, 4.2vw, 3.2rem);
}

.site-lead {
  color: var(--muted);
  font-size: 0.98rem;
  line-height: 1.9;
}

.site-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.site-step {
  display: flex;
  flex-direction: column;
  gap: 0.7rem;
  padding: 1.4rem;
  border: 1px solid var(--glass-border);
  border-radius: 24px;
  background: var(--glass);
  transition: transform 0.3s ease, border-color 0.3s ease;
}

.site-step:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
}

.step-num {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  border-radius: 12px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 800;
}

.site-step h3 {
  font-family: var(--font-display);
  font-size: 1.08rem;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.site-step p {
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.85;
}

.site-foot {
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  padding-top: 1.6rem;
  border-top: 1px solid var(--line);
}

.site-stack-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.stack-label {
  margin-right: 0.4rem;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.14em;
}

.stack-item {
  padding: 0.3rem 0.7rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 650;
}

.site-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.8rem;
}

@media (max-width: 960px) {
  .about-grid {
    grid-template-columns: 1fr;
  }

  .portrait {
    max-width: 420px;
  }

  .skills-grid,
  .stack-grid,
  .capability-grid,
  .site-steps {
    grid-template-columns: 1fr;
  }

  .stack-stats {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .timeline-item {
    grid-template-columns: auto minmax(0, 1fr);
  }

  .timeline-dot {
    display: none;
  }
}
</style>
