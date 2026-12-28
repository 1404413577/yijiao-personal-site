<script setup lang="ts">
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSiteStore } from '@/stores/site'
import AppIcon from '@/components/AppIcon.vue'
import StudioOverview from '@/components/studio/StudioOverview.vue'
import ProfileEditor from '@/components/studio/ProfileEditor.vue'
import ProjectsManager from '@/components/studio/ProjectsManager.vue'
import NotesManager from '@/components/studio/NotesManager.vue'
import DataPanel from '@/components/studio/DataPanel.vue'

type TabId = 'overview' | 'profile' | 'projects' | 'notes' | 'data'

const tabs: { id: TabId; label: string; icon: string; hint: string }[] = [
  { id: 'overview', label: '概览', icon: 'layout', hint: '站点状态、最近更新与快捷操作' },
  { id: 'profile', label: '个人资料', icon: 'user', hint: '名字、简介、社交链接、时间线与外观' },
  { id: 'projects', label: '作品', icon: 'folder', hint: '管理作品集、封面与展示顺序' },
  { id: 'notes', label: '手记', icon: 'file', hint: '写文章、保存草稿与发布' },
  { id: 'data', label: '数据与发布', icon: 'database', hint: '导出、备份、导入与发布到 Docker' },
]

const route = useRoute()
const router = useRouter()
const store = useSiteStore()

const activeTab = computed<TabId>(() => {
  const tab = String(route.query.tab ?? 'overview')
  return tabs.some((item) => item.id === tab) ? (tab as TabId) : 'overview'
})

const activeMeta = computed(() => tabs.find((item) => item.id === activeTab.value) ?? tabs[0])

function setTab(tab: TabId): void {
  if (tab === activeTab.value) return
  void router.replace({ query: { tab } })
}

function goCreate(kind: 'projects' | 'notes'): void {
  void router.push({ query: { tab: kind, new: '1' } })
}
</script>

<template>
  <div class="studio">
    <aside class="studio-sidebar">
      <div class="sidebar-panel glass">
        <RouterLink to="/" class="studio-brand">
          <span class="brand-mark" aria-hidden="true">✳</span>
          <div>
            <strong>{{ store.siteName }}</strong>
            <small>STUDIO / 编辑台</small>
          </div>
        </RouterLink>

        <nav class="studio-nav" aria-label="编辑台导航">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            class="studio-nav-item"
            :class="{ active: activeTab === tab.id }"
            type="button"
            @click="setTab(tab.id)"
          >
            <AppIcon :name="tab.icon" :size="18" />
            <span>{{ tab.label }}</span>
            <span v-if="tab.id === 'projects'" class="nav-count">{{ store.sortedProjects.length }}</span>
            <span v-else-if="tab.id === 'notes'" class="nav-count">{{ store.sortedNotes.length }}</span>
          </button>
        </nav>

        <div class="studio-sidebar-foot">
          <div class="storage-status">
            <span class="dot dot-pulse"></span>
            <div>
              <strong>本地存储运行中</strong>
              <small>IndexedDB · 仅保存在此浏览器</small>
            </div>
          </div>
          <div class="sidebar-actions">
            <button class="btn btn-ghost btn-sm" type="button" @click="store.toggleTheme()">
              <AppIcon :name="store.settings.theme === 'dark' ? 'sun' : 'moon'" :size="15" />
              {{ store.settings.theme === 'dark' ? '浅色模式' : '深色模式' }}
            </button>
            <RouterLink to="/" class="btn btn-primary btn-sm">
              <AppIcon name="external" :size="15" />
              查看网站
            </RouterLink>
          </div>
        </div>
      </div>
    </aside>

    <div class="studio-main">
      <header class="studio-topbar">
        <RouterLink to="/" class="studio-topbar-brand">
          <span class="brand-mark" aria-hidden="true">✳</span>
          <span>{{ store.siteName }} · 编辑台</span>
        </RouterLink>
        <RouterLink to="/" class="btn btn-ghost btn-sm">
          <AppIcon name="external" :size="14" />
          查看网站
        </RouterLink>
      </header>

      <div class="studio-mobile-tabs" role="tablist" aria-label="编辑台分区">
        <button
          v-for="tab in tabs"
          :key="tab.id"
          class="mobile-tab"
          :class="{ active: activeTab === tab.id }"
          type="button"
          role="tab"
          :aria-selected="activeTab === tab.id"
          @click="setTab(tab.id)"
        >
          <AppIcon :name="tab.icon" :size="15" />
          {{ tab.label }}
        </button>
      </div>

      <div class="studio-content">
        <div class="studio-page-head">
          <div>
            <span class="eyebrow">STUDIO / {{ activeMeta.label }}</span>
            <h1 class="display">{{ activeMeta.label }}</h1>
            <p>{{ activeMeta.hint }}</p>
          </div>
          <button
            class="icon-btn studio-theme-mobile"
            type="button"
            :aria-label="store.settings.theme === 'dark' ? '切换到浅色模式' : '切换到深色模式'"
            @click="store.toggleTheme()"
          >
            <AppIcon :name="store.settings.theme === 'dark' ? 'sun' : 'moon'" :size="18" />
          </button>
        </div>

        <StudioOverview
          v-if="activeTab === 'overview'"
          @create-project="goCreate('projects')"
          @create-note="goCreate('notes')"
          @go="setTab"
        />
        <ProfileEditor v-else-if="activeTab === 'profile'" />
        <ProjectsManager v-else-if="activeTab === 'projects'" />
        <NotesManager v-else-if="activeTab === 'notes'" />
        <DataPanel v-else />
      </div>
    </div>
  </div>
</template>

<style scoped>
.studio {
  display: flex;
  min-height: 100vh;
}

.studio-sidebar {
  position: sticky;
  top: 0;
  display: flex;
  flex: none;
  width: 272px;
  height: 100vh;
  padding: 1.1rem 0 1.1rem 1.1rem;
}

.sidebar-panel {
  display: flex;
  flex-direction: column;
  width: 100%;
  padding: 1.3rem 0.95rem 1.1rem;
  border-radius: 28px;
}

.studio-brand {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  padding: 0.3rem 0.45rem 1.4rem;
}

.brand-mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: none;
  border-radius: 13px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2) 60%, var(--accent-3));
  color: #fff;
  font-size: 1.15rem;
  line-height: 1;
  box-shadow: 0 10px 22px -10px color-mix(in srgb, var(--accent-2) 80%, transparent);
}

.studio-brand strong {
  display: block;
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 800;
  letter-spacing: -0.02em;
  line-height: 1.15;
}

.studio-brand small {
  display: block;
  margin-top: 0.15rem;
  font-family: var(--font-sans);
  font-size: 0.56rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  color: var(--muted);
}

.studio-nav {
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}

.studio-nav-item {
  display: flex;
  align-items: center;
  gap: 0.7rem;
  width: 100%;
  padding: 0.72rem 0.8rem;
  border: 0;
  border-radius: 14px;
  background: transparent;
  color: var(--ink-2);
  font-size: 0.9rem;
  font-weight: 650;
  text-align: left;
  transition: background-color 0.2s ease, color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease;
}

.studio-nav-item:hover {
  background: var(--glass);
  color: var(--ink);
  transform: translateX(2px);
}

.studio-nav-item.active {
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 82%, #0a6b62), var(--accent-2));
  color: var(--btn-primary-ink);
  box-shadow: 0 10px 24px -12px color-mix(in srgb, var(--accent-2) 80%, transparent);
}

.nav-count {
  margin-left: auto;
  padding: 0.08rem 0.45rem;
  border-radius: 999px;
  background: color-mix(in srgb, currentColor 14%, transparent);
  font-family: var(--font-sans);
  font-size: 0.66rem;
  font-weight: 700;
  line-height: 1.5;
}

.studio-sidebar-foot {
  margin-top: auto;
  padding-top: 1rem;
  border-top: 1px solid var(--line);
}

.storage-status {
  display: flex;
  align-items: flex-start;
  gap: 0.6rem;
  padding: 0.4rem 0.4rem 0.9rem;
}

.storage-status .dot {
  margin-top: 0.42rem;
}

.storage-status strong {
  display: block;
  font-size: 0.8rem;
  font-weight: 700;
}

.storage-status small {
  display: block;
  margin-top: 0.15rem;
  color: var(--muted);
  font-size: 0.7rem;
  line-height: 1.5;
}

.sidebar-actions {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.sidebar-actions .btn {
  width: 100%;
}

.studio-main {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
}

.studio-topbar,
.studio-mobile-tabs {
  display: none;
}

.studio-content {
  width: 100%;
  max-width: 1200px;
  margin: 0 auto;
  padding: clamp(1.5rem, 3vw, 2.5rem) clamp(1.25rem, 3vw, 2.5rem) 4rem;
}

.studio-page-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 1rem;
  margin-bottom: 1.8rem;
}

.studio-page-head h1 {
  margin-top: 0.55rem;
  font-size: clamp(2rem, 3.6vw, 2.8rem);
}

.studio-page-head p {
  margin-top: 0.45rem;
  color: var(--muted);
  font-size: 0.92rem;
}

.studio-theme-mobile {
  display: none;
}

@media (max-width: 960px) {
  .studio {
    display: block;
  }

  .studio-sidebar {
    display: none;
  }

  .studio-topbar {
    position: sticky;
    top: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 1rem;
    height: 64px;
    padding: 0 1.1rem;
    border-bottom: 1px solid var(--glass-border);
    background: var(--header-bg);
    backdrop-filter: blur(20px) saturate(1.4);
    -webkit-backdrop-filter: blur(20px) saturate(1.4);
  }

  .studio-topbar-brand {
    display: inline-flex;
    align-items: center;
    gap: 0.6rem;
    font-family: var(--font-display);
    font-size: 1rem;
    font-weight: 750;
    letter-spacing: -0.02em;
  }

  .studio-topbar .brand-mark {
    width: 34px;
    height: 34px;
    border-radius: 11px;
    font-size: 1rem;
  }

  .studio-mobile-tabs {
    position: sticky;
    top: 64px;
    z-index: 40;
    display: flex;
    gap: 0.4rem;
    padding: 0.75rem 1.1rem;
    border-bottom: 1px solid var(--glass-border);
    background: var(--header-bg);
    backdrop-filter: blur(20px) saturate(1.4);
    -webkit-backdrop-filter: blur(20px) saturate(1.4);
    overflow-x: auto;
    scrollbar-width: none;
  }

  .studio-mobile-tabs::-webkit-scrollbar {
    display: none;
  }

  .mobile-tab {
    display: inline-flex;
    align-items: center;
    gap: 0.35rem;
    padding: 0.46rem 0.85rem;
    border: 1px solid var(--glass-border);
    border-radius: 999px;
    background: var(--glass);
    color: var(--ink-2);
    font-size: 0.8rem;
    font-weight: 650;
    white-space: nowrap;
    transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
  }

  .mobile-tab.active {
    border-color: transparent;
    background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 82%, #0a6b62), var(--accent-2));
    color: var(--btn-primary-ink);
  }

  .studio-content {
    padding-top: 1.5rem;
  }

  .studio-theme-mobile {
    display: inline-grid;
    flex: none;
  }
}
</style>
