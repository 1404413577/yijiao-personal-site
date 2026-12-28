<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { useSiteStore } from '@/stores/site'
import { getAccent } from '@/config/theme'
import { formatBytes, formatCompactNumber, formatDateTime, greetingForHour } from '@/utils/format'
import AppIcon from '@/components/AppIcon.vue'
import ParticleField from '@/components/ParticleField.vue'

type TabId = 'overview' | 'profile' | 'projects' | 'notes' | 'data'

const emit = defineEmits<{
  'create-project': []
  'create-note': []
  go: [tab: TabId]
}>()

const store = useSiteStore()
const router = useRouter()
const storage = ref<{ usage: number; quota: number } | null>(null)

onMounted(async () => {
  storage.value = await store.getStorageEstimate()
})

const greeting = computed(() => greetingForHour(new Date().getHours()))
const accentLabel = computed(() => getAccent(store.settings.accent).label)

const stats = computed(() => [
  {
    label: '作品',
    value: String(store.sortedProjects.length).padStart(2, '0'),
    hint: `${store.sortedProjects.filter((item) => item.featured).length} 个精选`,
    icon: 'folder',
    tab: 'projects' as TabId,
  },
  {
    label: '已发布手记',
    value: String(store.publishedNotes.length).padStart(2, '0'),
    hint: `${formatCompactNumber(store.totalWords)} 字`,
    icon: 'file',
    tab: 'notes' as TabId,
  },
  {
    label: '草稿',
    value: String(store.draftNotes.length).padStart(2, '0'),
    hint: '等待继续写完',
    icon: 'edit',
    tab: 'notes' as TabId,
  },
  {
    label: '标签',
    value: String(store.allTags.length).padStart(2, '0'),
    hint: '跨作品与手记',
    icon: 'tag',
    tab: 'projects' as TabId,
  },
])

const recent = computed(() => {
  const items = [
    ...store.sortedProjects.map((project) => ({
      id: project.id,
      title: project.title,
      type: '作品',
      icon: 'folder',
      updatedAt: project.updatedAt,
      tab: 'projects' as TabId,
    })),
    ...store.sortedNotes.map((note) => ({
      id: note.id,
      title: note.title,
      type: note.status === 'draft' ? '手记 · 草稿' : '手记',
      icon: 'file',
      updatedAt: note.updatedAt,
      tab: 'notes' as TabId,
    })),
  ]
  return items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5)
})

const seedVersionLabel = computed(() =>
  store.settings.seedVersion ? formatDateTime(store.settings.seedVersion) : '尚未记录',
)

const storagePercent = computed(() => {
  if (!storage.value || !storage.value.quota) return 0
  return Math.min(100, Math.max(0.5, (storage.value.usage / storage.value.quota) * 100))
})

function editRecent(item: { id: string; tab: TabId }): void {
  void router.push({ query: { tab: item.tab, edit: item.id } })
}
</script>

<template>
  <div class="overview">
    <section class="overview-hero" v-reveal>
      <ParticleField :density="44" :link-distance="110" />
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="hero-copy">
        <span class="eyebrow hero-eyebrow">OVERVIEW / 今日概览</span>
        <h2 class="display">{{ greeting }}，{{ store.displayName }}。</h2>
        <p>
          这里是你的编辑台。所有修改都会立即保存在当前浏览器，不需要额外点击发布。想看看访客看到的样子，随时点右上角的「查看网站」。
        </p>
      </div>
      <div class="hero-actions">
        <button class="hero-action primary" type="button" @click="emit('create-project')">
          <AppIcon name="plus" :size="16" />
          新建作品
        </button>
        <button class="hero-action" type="button" @click="emit('create-note')">
          <AppIcon name="edit" :size="16" />
          写一篇手记
        </button>
        <button class="hero-action" type="button" @click="emit('go', 'profile')">
          <AppIcon name="user" :size="16" />
          编辑个人资料
        </button>
        <button class="hero-action" type="button" @click="store.exportSeed()">
          <AppIcon name="download" :size="16" />
          导出 seed.json
        </button>
      </div>
    </section>

    <section class="stats-grid" aria-label="内容统计">
      <button
        v-for="(item, index) in stats"
        :key="item.label"
        class="stat-card glass"
        type="button"
        v-reveal="index * 50"
        @click="emit('go', item.tab)"
      >
        <div class="stat-top">
          <span class="stat-icon"><AppIcon :name="item.icon" :size="17" /></span>
          <AppIcon name="arrow-up-right" :size="16" />
        </div>
        <div class="stat-value">{{ item.value }}</div>
        <div class="stat-label">{{ item.label }}</div>
        <div class="stat-hint">{{ item.hint }}</div>
      </button>
    </section>

    <div class="overview-grid">
      <section class="panel glass" v-reveal>
        <div class="panel-head">
          <div>
            <span class="eyebrow">RECENT / 最近更新</span>
            <h3>刚刚动过的东西</h3>
          </div>
          <button class="link-arrow panel-link" type="button" @click="emit('go', 'projects')">
            全部作品
            <AppIcon name="arrow-right" :size="15" />
          </button>
        </div>

        <ul v-if="recent.length" class="recent-list">
          <li v-for="item in recent" :key="`${item.type}-${item.id}`">
            <button class="recent-row" type="button" @click="editRecent(item)">
              <span class="recent-icon"><AppIcon :name="item.icon" :size="17" /></span>
              <span class="recent-main">
                <strong>{{ item.title }}</strong>
                <small>{{ item.type }} · 更新于 {{ formatDateTime(item.updatedAt) }}</small>
              </span>
              <AppIcon name="chevron-right" :size="16" />
            </button>
          </li>
        </ul>
        <p v-else class="panel-empty">还没有内容，从新建一个作品或写一篇手记开始吧。</p>
      </section>

      <section class="panel publish-panel glass" v-reveal="80">
        <div class="panel-head">
          <div>
            <span class="eyebrow">PUBLISH / 发布流程</span>
            <h3>让内容被所有人看见</h3>
          </div>
        </div>

        <ol class="publish-steps">
          <li>
            <span class="step-num">01</span>
            <div>
              <strong>在编辑台修改内容</strong>
              <p>所有改动会立即保存在当前浏览器。</p>
            </div>
          </li>
          <li>
            <span class="step-num">02</span>
            <div>
              <strong>导出 seed.json</strong>
              <p>用导出的文件替换项目里的 public/seed.json。</p>
            </div>
          </li>
          <li>
            <span class="step-num">03</span>
            <div>
              <strong>重新构建 Docker 镜像</strong>
              <p>运行 docker compose up -d --build，新内容就会上线。</p>
            </div>
          </li>
        </ol>

        <button class="btn btn-primary" type="button" @click="emit('go', 'data')">
          前往数据与发布
          <AppIcon name="arrow-right" :size="16" />
        </button>
      </section>
    </div>

    <section class="panel status-panel glass" v-reveal>
      <div class="panel-head">
        <div>
          <span class="eyebrow">STATUS / 站点状态</span>
          <h3>当前运行情况</h3>
        </div>
      </div>

      <div class="status-grid">
        <div class="status-item">
          <span class="mono">主题</span>
          <strong>{{ store.settings.theme === 'dark' ? '深色模式' : '浅色模式' }}</strong>
          <button class="text-link" type="button" @click="store.toggleTheme()">切换主题</button>
        </div>
        <div class="status-item">
          <span class="mono">强调色</span>
          <strong><span class="color-dot"></span>{{ accentLabel }}</strong>
          <button class="text-link" type="button" @click="emit('go', 'profile')">修改颜色</button>
        </div>
        <div class="status-item">
          <span class="mono">发布版本</span>
          <strong>{{ seedVersionLabel }}</strong>
          <button class="text-link" type="button" @click="emit('go', 'data')">管理版本</button>
        </div>
        <div class="status-item">
          <span class="mono">本地存储</span>
          <strong>
            {{ storage ? `${formatBytes(storage.usage)} / ${formatBytes(storage.quota)}` : '正在估算…' }}
          </strong>
          <div class="storage-bar" aria-hidden="true">
            <span :style="{ width: `${storagePercent}%` }"></span>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.overview-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 2rem;
  align-items: center;
  padding: clamp(1.6rem, 3.5vw, 2.6rem);
  border-radius: 30px;
  background: linear-gradient(150deg, #062b3f 0%, #0d2a6b 48%, #3a1f7a 100%);
  color: #f2f6ff;
  overflow: hidden;
  isolation: isolate;
  box-shadow: var(--shadow-md);
}

.hero-glow {
  position: absolute;
  top: -140px;
  right: -100px;
  z-index: -1;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  background: #2ee6c8;
  filter: blur(110px);
  opacity: 0.45;
}

.hero-copy,
.hero-actions {
  position: relative;
  z-index: 1;
}

.hero-eyebrow {
  color: rgba(226, 236, 255, 0.72);
}

.hero-copy h2 {
  margin-top: 0.8rem;
  font-size: clamp(1.8rem, 3.4vw, 2.7rem);
  color: #f2f6ff;
}

.hero-copy p {
  margin-top: 0.8rem;
  max-width: 52ch;
  color: rgba(226, 236, 255, 0.76);
  font-size: 0.92rem;
  line-height: 1.8;
}

.hero-actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.6rem;
}

.hero-action {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.82rem 0.9rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 16px;
  background: rgba(255, 255, 255, 0.08);
  color: #f2f6ff;
  font-size: 0.85rem;
  font-weight: 650;
  text-align: left;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition: transform 0.22s ease, background-color 0.22s ease, border-color 0.22s ease;
}

.hero-action:hover {
  transform: translateY(-2px);
  border-color: rgba(255, 255, 255, 0.5);
  background: rgba(255, 255, 255, 0.14);
}

.hero-action.primary {
  border-color: transparent;
  background: linear-gradient(135deg, #2ee6c8, #7c96ff);
  color: #06101f;
}

.hero-action.primary:hover {
  filter: brightness(1.06);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
  margin-top: 1.25rem;
}

.stat-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  padding: 1.25rem;
  border-radius: 24px;
  color: var(--ink);
  text-align: left;
  transition: transform 0.28s cubic-bezier(0.2, 0.7, 0.2, 1), border-color 0.28s ease,
    box-shadow 0.28s ease;
}

.stat-card:hover {
  transform: translateY(-4px);
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
  box-shadow: var(--shadow-md);
}

.stat-top {
  display: flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;
  color: var(--muted);
}

.stat-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  border-radius: 13px;
  background: var(--accent-soft);
  color: var(--ink);
}

.stat-value {
  margin-top: 1.1rem;
  font-family: var(--font-display);
  font-size: clamp(2rem, 3.2vw, 2.6rem);
  font-weight: 800;
  letter-spacing: -0.05em;
  line-height: 1;
  background: linear-gradient(115deg, var(--accent), var(--accent-2));
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.stat-label {
  margin-top: 0.55rem;
  font-size: 0.88rem;
  font-weight: 700;
}

.stat-hint {
  margin-top: 0.15rem;
  color: var(--muted);
  font-size: 0.74rem;
}

.overview-grid {
  display: grid;
  grid-template-columns: minmax(0, 1.15fr) minmax(0, 0.85fr);
  gap: 1.1rem;
  margin-top: 1.1rem;
}

.panel {
  display: flex;
  flex-direction: column;
  gap: 1.2rem;
  padding: clamp(1.3rem, 2.6vw, 1.8rem);
  border-radius: 28px;
}

.panel-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
}

.panel-head h3 {
  margin-top: 0.5rem;
  font-family: var(--font-display);
  font-size: 1.3rem;
  font-weight: 750;
  letter-spacing: -0.025em;
  line-height: 1.3;
}

.panel-link {
  flex: none;
}

.recent-list {
  display: flex;
  flex-direction: column;
  gap: 0.4rem;
}

.recent-row {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  width: 100%;
  padding: 0.75rem 0.8rem;
  border: 1px solid transparent;
  border-radius: 16px;
  background: transparent;
  color: var(--ink);
  text-align: left;
  transition: background-color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.recent-row:hover {
  background: var(--glass);
  border-color: var(--glass-border);
  transform: translateX(3px);
}

.recent-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  flex: none;
  border-radius: 12px;
  background: var(--accent-soft);
  color: var(--ink);
}

.recent-main {
  display: flex;
  flex-direction: column;
  gap: 0.1rem;
  min-width: 0;
  flex: 1;
}

.recent-main strong {
  font-size: 0.9rem;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent-main small {
  color: var(--muted);
  font-size: 0.72rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.recent-row > svg {
  flex: none;
  color: var(--muted);
}

.panel-empty {
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.8;
}

.publish-steps {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
}

.publish-steps li {
  display: flex;
  align-items: flex-start;
  gap: 0.8rem;
}

.step-num {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: none;
  border-radius: 11px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-sans);
  font-size: 0.64rem;
  font-weight: 800;
}

.publish-steps strong {
  display: block;
  font-size: 0.88rem;
  font-weight: 700;
}

.publish-steps p {
  margin-top: 0.15rem;
  color: var(--muted);
  font-size: 0.8rem;
  line-height: 1.65;
}

.publish-panel .btn {
  align-self: flex-start;
  margin-top: auto;
}

.status-panel {
  margin-top: 1.1rem;
}

.status-grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 1rem;
}

.status-item {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
  padding: 1rem;
  border: 1px solid var(--glass-border);
  border-radius: 18px;
  background: var(--glass);
}

.status-item strong {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  font-size: 0.88rem;
  font-weight: 700;
  overflow-wrap: anywhere;
}

.color-dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--accent);
  box-shadow: 0 0 10px var(--accent);
}

.text-link {
  padding: 0;
  border: 0;
  background: transparent;
  color: var(--accent);
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 650;
  transition: opacity 0.2s ease;
}

.text-link:hover {
  opacity: 0.75;
}

.storage-bar {
  width: 100%;
  height: 6px;
  margin-top: 0.25rem;
  border-radius: 999px;
  background: var(--line);
  overflow: hidden;
}

.storage-bar span {
  display: block;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, var(--accent), var(--accent-2));
  transition: width 0.6s ease;
}

@media (max-width: 1100px) {
  .stats-grid,
  .status-grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 860px) {
  .overview-hero,
  .overview-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 560px) {
  .stats-grid,
  .status-grid {
    grid-template-columns: 1fr;
  }

  .hero-actions {
    grid-template-columns: 1fr;
  }

  .panel-head {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
