<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSiteStore } from '@/stores/site'
import type { Project, ProjectStatus } from '@/types'
import { formatDate } from '@/utils/format'
import { useToast } from '@/composables/useToast'
import CoverArt from '@/components/CoverArt.vue'
import AppIcon from '@/components/AppIcon.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import ProjectEditor from './ProjectEditor.vue'

const store = useSiteStore()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const query = ref('')
const editorOpen = ref(false)
const editing = ref<Project | null>(null)
const deleteTarget = ref<Project | null>(null)
const deleting = ref(false)

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  if (!keyword) return store.sortedProjects
  return store.sortedProjects.filter((project) =>
    [project.title, project.summary, project.role, ...project.tags].some((text) =>
      text.toLowerCase().includes(keyword),
    ),
  )
})

function indexOf(id: string): number {
  return store.sortedProjects.findIndex((item) => item.id === id)
}

function statusClass(status: ProjectStatus): string {
  if (status === '已上线') return 'status-live'
  if (status === '进行中') return 'status-progress'
  if (status === '概念') return 'status-concept'
  return 'status-archived'
}

function openCreate(): void {
  editing.value = null
  editorOpen.value = true
}

function openEdit(project: Project): void {
  editing.value = project
  editorOpen.value = true
}

function closeEditor(): void {
  editorOpen.value = false
  editing.value = null
}

function consumeQuery(): void {
  const isNew = route.query.new === '1'
  const editId = typeof route.query.edit === 'string' ? route.query.edit : ''
  if (!isNew && !editId) return
  if (isNew) {
    openCreate()
  } else if (editId) {
    const target = store.sortedProjects.find((item) => item.id === editId)
    if (target) openEdit(target)
  }
  const rest = { ...route.query }
  delete rest.new
  delete rest.edit
  void router.replace({ query: { ...rest, tab: 'projects' } })
}

watch(() => [route.query.new, route.query.edit], consumeQuery, { immediate: true })

function askDelete(project: Project): void {
  deleteTarget.value = project
}

async function confirmDelete(): Promise<void> {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    const id = deleteTarget.value.id
    await store.deleteProject(id)
    if (editing.value?.id === id) closeEditor()
    deleteTarget.value = null
  } catch (error) {
    toast.error(`删除失败：${error instanceof Error ? error.message : String(error)}`)
  } finally {
    deleting.value = false
  }
}

async function move(project: Project, direction: -1 | 1): Promise<void> {
  try {
    await store.moveProject(project.id, direction)
  } catch (error) {
    toast.error(`排序失败：${error instanceof Error ? error.message : String(error)}`)
  }
}
</script>

<template>
  <div class="manager">
    <div class="manager-toolbar">
      <label class="manager-search">
        <span class="sr-only">搜索作品</span>
        <AppIcon name="search" :size="16" />
        <input
          v-model="query"
          class="input input-sm"
          type="search"
          placeholder="搜索作品名称、标签或角色…"
          autocomplete="off"
        />
      </label>
      <button class="btn btn-primary btn-sm" type="button" @click="openCreate">
        <AppIcon name="plus" :size="15" />
        新建作品
      </button>
    </div>

    <div v-if="store.sortedProjects.length" class="manager-list">
      <div class="list-head" aria-hidden="true">
        <span>作品</span>
        <span>状态</span>
        <span>更新于</span>
        <span class="head-actions">排序 / 操作</span>
      </div>

      <article v-for="project in filtered" :key="project.id" class="project-row glass">
        <div class="project-cell">
          <div class="project-thumb">
            <CoverArt :cover="project.cover" :index="indexOf(project.id) + 1" :title="project.title" />
          </div>
          <div class="project-info">
            <div class="project-title-line">
              <strong>{{ project.title }}</strong>
              <span v-if="project.featured" class="featured-badge">
                <AppIcon name="star" :size="11" />
                精选
              </span>
            </div>
            <p>{{ project.summary || '还没有填写简介' }}</p>
            <div v-if="project.tags.length" class="project-tags">
              <span v-for="tag in project.tags.slice(0, 3)" :key="tag" class="tag">{{ tag }}</span>
              <span v-if="project.tags.length > 3" class="tag">+{{ project.tags.length - 3 }}</span>
            </div>
          </div>
        </div>

        <div class="cell-status">
          <span class="pill">
            <span class="dot" :class="statusClass(project.status)"></span>
            {{ project.status }}
          </span>
          <span class="cell-year">{{ project.year }}</span>
        </div>

        <div class="cell-updated">{{ formatDate(project.updatedAt) }}</div>

        <div class="cell-actions">
          <button
            class="icon-btn icon-btn-sm"
            type="button"
            aria-label="上移作品"
            title="上移"
            :disabled="indexOf(project.id) === 0"
            @click="move(project, -1)"
          >
            <AppIcon name="arrow-up" :size="15" />
          </button>
          <button
            class="icon-btn icon-btn-sm"
            type="button"
            aria-label="下移作品"
            title="下移"
            :disabled="indexOf(project.id) === store.sortedProjects.length - 1"
            @click="move(project, 1)"
          >
            <AppIcon name="arrow-down" :size="15" />
          </button>
          <button class="icon-btn icon-btn-sm" type="button" aria-label="编辑作品" title="编辑" @click="openEdit(project)">
            <AppIcon name="edit" :size="15" />
          </button>
          <button class="icon-btn icon-btn-sm danger" type="button" aria-label="删除作品" title="删除" @click="askDelete(project)">
            <AppIcon name="trash" :size="15" />
          </button>
        </div>
      </article>
    </div>

    <div v-else-if="store.sortedProjects.length" class="empty-state">
      <span class="empty-state-mark" aria-hidden="true">✳</span>
      <h3>没有找到匹配的作品</h3>
      <p>换一个关键词试试，或者清空搜索查看全部作品。</p>
      <button class="btn btn-primary" type="button" @click="query = ''">
        <AppIcon name="rotate-ccw" :size="16" />
        清空搜索
      </button>
    </div>

    <div v-else class="empty-state">
      <span class="empty-state-mark" aria-hidden="true">✳</span>
      <h3>作品集还是空的</h3>
      <p>从第一个作品开始吧。不用想得太完美，先写下名字和一句简介，之后随时可以补充。</p>
      <button class="btn btn-primary" type="button" @click="openCreate">
        <AppIcon name="plus" :size="16" />
        新建第一个作品
      </button>
    </div>

    <ProjectEditor :open="editorOpen" :project="editing" @close="closeEditor" />

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="删除这个作品？"
      :message="`「${deleteTarget?.title ?? ''}」将从你的作品集中移除，此操作无法撤销。`"
      confirm-text="删除作品"
      tone="danger"
      :busy="deleting"
      @cancel="deleteTarget = null"
      @confirm="confirmDelete"
    />
  </div>
</template>

<style scoped>
.manager-toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.75rem;
  margin-bottom: 1rem;
}

.manager-search {
  position: relative;
  flex: 1 1 240px;
  max-width: 380px;
}

.manager-search > svg {
  position: absolute;
  top: 50%;
  left: 13px;
  z-index: 1;
  color: var(--muted);
  transform: translateY(-50%);
  pointer-events: none;
}

.manager-search .input {
  padding-left: 2.3rem;
  border-radius: 999px;
}

.manager-search .input::-webkit-search-cancel-button {
  display: none;
}

.manager-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.list-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 150px 96px 164px;
  gap: 1rem;
  align-items: center;
  padding: 0 0.95rem 0.25rem;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.64rem;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.head-actions {
  text-align: right;
}

.project-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 150px 96px 164px;
  gap: 1rem;
  align-items: center;
  padding: 0.85rem;
  border-radius: 22px;
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
}

.project-row:hover {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--glass-border));
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.project-cell {
  display: flex;
  align-items: center;
  gap: 0.9rem;
  min-width: 0;
}

.project-thumb {
  width: 112px;
  aspect-ratio: 16 / 10;
  flex: none;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 10px 22px -14px rgba(20, 35, 80, 0.5);
}

.project-thumb :deep(.cover-top) {
  top: 8px;
  left: 9px;
  right: 9px;
}

.project-thumb :deep(.cover-label) {
  font-size: 0.46rem;
  padding: 0.15rem 0.4rem;
}

.project-thumb :deep(.cover-index) {
  left: 9px;
  bottom: 6px;
  font-size: 1rem;
}

.project-info {
  min-width: 0;
}

.project-title-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
}

.project-title-line strong {
  font-family: var(--font-display);
  font-size: 0.98rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.featured-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.25rem;
  padding: 0.14rem 0.5rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 700;
}

.project-info p {
  margin-top: 0.25rem;
  color: var(--muted);
  font-size: 0.8rem;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-line-clamp: 1;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.project-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-top: 0.45rem;
}

.cell-status {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.35rem;
}

.cell-year {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.72rem;
  font-weight: 650;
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

.cell-updated {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 600;
}

.cell-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.35rem;
}

.cell-actions .danger:hover {
  color: var(--danger);
  border-color: var(--danger);
}

@media (max-width: 900px) {
  .list-head {
    display: none;
  }

  .project-row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.75rem;
  }

  .cell-status {
    flex-direction: row;
    align-items: center;
    grid-column: 1;
    padding-left: 0.15rem;
  }

  .cell-updated {
    display: none;
  }

  .cell-actions {
    grid-column: 2;
    grid-row: 1 / span 2;
    flex-wrap: wrap;
    max-width: 84px;
  }
}

@media (max-width: 560px) {
  .project-thumb {
    width: 88px;
  }

  .project-row {
    padding: 0.7rem;
  }
}
</style>
