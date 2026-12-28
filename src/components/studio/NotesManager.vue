<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSiteStore } from '@/stores/site'
import type { Note } from '@/types'
import { formatDate } from '@/utils/format'
import { countWords } from '@/utils/markdown'
import { useToast } from '@/composables/useToast'
import AppIcon from '@/components/AppIcon.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'
import NoteEditor from './NoteEditor.vue'

const store = useSiteStore()
const route = useRoute()
const router = useRouter()
const toast = useToast()

const query = ref('')
const statusFilter = ref<'all' | 'published' | 'draft'>('all')
const editorOpen = ref(false)
const editing = ref<Note | null>(null)
const deleteTarget = ref<Note | null>(null)
const deleting = ref(false)

const filtered = computed(() => {
  const keyword = query.value.trim().toLowerCase()
  return store.sortedNotes.filter((note) => {
    if (statusFilter.value !== 'all' && note.status !== statusFilter.value) return false
    if (!keyword) return true
    return [note.title, note.excerpt, note.content, ...note.tags].some((text) =>
      text.toLowerCase().includes(keyword),
    )
  })
})

const counts = computed(() => ({
  all: store.sortedNotes.length,
  published: store.publishedNotes.length,
  draft: store.draftNotes.length,
}))

function openCreate(): void {
  editing.value = null
  editorOpen.value = true
}

function openEdit(note: Note): void {
  editing.value = note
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
    const target = store.sortedNotes.find((item) => item.id === editId)
    if (target) openEdit(target)
  }
  const rest = { ...route.query }
  delete rest.new
  delete rest.edit
  void router.replace({ query: { ...rest, tab: 'notes' } })
}

watch(() => [route.query.new, route.query.edit], consumeQuery, { immediate: true })

function askDelete(note: Note): void {
  deleteTarget.value = note
}

async function confirmDelete(): Promise<void> {
  if (!deleteTarget.value) return
  deleting.value = true
  try {
    const id = deleteTarget.value.id
    await store.deleteNote(id)
    if (editing.value?.id === id) closeEditor()
    deleteTarget.value = null
  } catch (error) {
    toast.error(`删除失败：${error instanceof Error ? error.message : String(error)}`)
  } finally {
    deleting.value = false
  }
}

function clearFilters(): void {
  query.value = ''
  statusFilter.value = 'all'
}
</script>

<template>
  <div class="manager">
    <div class="manager-toolbar">
      <label class="manager-search">
        <span class="sr-only">搜索手记</span>
        <AppIcon name="search" :size="16" />
        <input
          v-model="query"
          class="input input-sm"
          type="search"
          placeholder="搜索标题、正文或标签…"
          autocomplete="off"
        />
      </label>

      <div class="status-chips" role="group" aria-label="按状态筛选手记">
        <button
          class="status-chip"
          :class="{ active: statusFilter === 'all' }"
          type="button"
          :aria-pressed="statusFilter === 'all'"
          @click="statusFilter = 'all'"
        >
          全部 <span>{{ counts.all }}</span>
        </button>
        <button
          class="status-chip"
          :class="{ active: statusFilter === 'published' }"
          type="button"
          :aria-pressed="statusFilter === 'published'"
          @click="statusFilter = 'published'"
        >
          已发布 <span>{{ counts.published }}</span>
        </button>
        <button
          class="status-chip"
          :class="{ active: statusFilter === 'draft' }"
          type="button"
          :aria-pressed="statusFilter === 'draft'"
          @click="statusFilter = 'draft'"
        >
          草稿 <span>{{ counts.draft }}</span>
        </button>
      </div>

      <button class="btn btn-primary btn-sm new-btn" type="button" @click="openCreate">
        <AppIcon name="plus" :size="15" />
        写一篇手记
      </button>
    </div>

    <div v-if="store.sortedNotes.length" class="manager-list">
      <div class="list-head" aria-hidden="true">
        <span>手记</span>
        <span>状态</span>
        <span class="head-actions">操作</span>
      </div>

      <article v-for="note in filtered" :key="note.id" class="note-row glass">
        <div class="note-cell">
          <div class="note-meta-line">
            <span>{{ formatDate(note.date) }}</span>
            <span class="meta-sep"></span>
            <span>{{ countWords(note.content) }} 字</span>
            <span class="meta-sep"></span>
            <span>更新于 {{ formatDate(note.updatedAt) }}</span>
          </div>
          <div class="note-title-line">
            <strong>{{ note.title }}</strong>
            <span v-if="note.status === 'draft'" class="draft-badge">草稿</span>
          </div>
          <p>{{ note.excerpt || '还没有摘要，编辑时会自动从正文提取。' }}</p>
          <div v-if="note.tags.length" class="note-tags">
            <span v-for="tag in note.tags.slice(0, 4)" :key="tag" class="tag">{{ tag }}</span>
            <span v-if="note.tags.length > 4" class="tag">+{{ note.tags.length - 4 }}</span>
          </div>
        </div>

        <div class="note-status">
          <span class="pill" :class="note.status === 'published' ? 'pill-live' : 'pill-draft'">
            <span class="dot" :class="note.status === 'published' ? 'dot-live' : 'dot-draft'"></span>
            {{ note.status === 'published' ? '已发布' : '草稿' }}
          </span>
        </div>

        <div class="note-actions">
          <button class="icon-btn icon-btn-sm" type="button" aria-label="编辑手记" title="编辑" @click="openEdit(note)">
            <AppIcon name="edit" :size="15" />
          </button>
          <button class="icon-btn icon-btn-sm danger" type="button" aria-label="删除手记" title="删除" @click="askDelete(note)">
            <AppIcon name="trash" :size="15" />
          </button>
        </div>
      </article>
    </div>

    <div v-else-if="store.sortedNotes.length" class="empty-state">
      <span class="empty-state-mark" aria-hidden="true">✳</span>
      <h3>没有找到匹配的手记</h3>
      <p>换一个关键词或状态筛选试试，也可以清空条件查看全部手记。</p>
      <button class="btn btn-primary" type="button" @click="clearFilters">
        <AppIcon name="rotate-ccw" :size="16" />
        清空筛选
      </button>
    </div>

    <div v-else class="empty-state">
      <span class="empty-state-mark" aria-hidden="true">✳</span>
      <h3>还没有手记</h3>
      <p>写下第一篇文章吧。可以先存为草稿，等想清楚了再发布。</p>
      <button class="btn btn-primary" type="button" @click="openCreate">
        <AppIcon name="plus" :size="16" />
        写第一篇手记
      </button>
    </div>

    <NoteEditor :open="editorOpen" :note="editing" @close="closeEditor" />

    <ConfirmDialog
      :open="Boolean(deleteTarget)"
      title="删除这篇手记？"
      :message="`「${deleteTarget?.title ?? ''}」将从你的手记中移除，此操作无法撤销。`"
      confirm-text="删除手记"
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
  flex-wrap: wrap;
  gap: 0.65rem;
  margin-bottom: 1rem;
}

.manager-search {
  position: relative;
  flex: 1 1 220px;
  max-width: 330px;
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

.status-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.status-chip {
  display: inline-flex;
  align-items: center;
  gap: 0.3rem;
  padding: 0.42rem 0.8rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--ink-2);
  font-size: 0.8rem;
  font-weight: 650;
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

.status-chip span {
  font-family: var(--font-sans);
  font-size: 0.66rem;
  font-weight: 700;
  opacity: 0.65;
}

.status-chip:hover {
  border-color: var(--accent);
  color: var(--ink);
}

.status-chip.active {
  border-color: transparent;
  background: linear-gradient(135deg, color-mix(in srgb, var(--accent) 82%, #0a6b62), var(--accent-2));
  color: var(--btn-primary-ink);
}

.new-btn {
  margin-left: auto;
}

.manager-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.list-head {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 110px 88px;
  gap: 1rem;
  align-items: center;
  padding: 0 1rem 0.25rem;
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

.note-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 110px 88px;
  gap: 1rem;
  align-items: center;
  padding: 1rem 1rem 1.05rem;
  border-radius: 22px;
  transition: border-color 0.25s ease, box-shadow 0.25s ease, transform 0.25s ease;
}

.note-row:hover {
  border-color: color-mix(in srgb, var(--accent) 45%, var(--glass-border));
  box-shadow: var(--shadow-md);
  transform: translateY(-2px);
}

.note-cell {
  min-width: 0;
}

.note-meta-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.45rem;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.68rem;
  font-weight: 600;
}

.meta-sep {
  width: 3px;
  height: 3px;
  border-radius: 50%;
  background: var(--line-strong);
}

.note-title-line {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-top: 0.35rem;
}

.note-title-line strong {
  font-family: var(--font-display);
  font-size: 1.02rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  line-height: 1.4;
}

.draft-badge {
  padding: 0.14rem 0.5rem;
  border-radius: 999px;
  background: var(--accent-soft);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 700;
}

.note-cell p {
  margin-top: 0.3rem;
  color: var(--muted);
  font-size: 0.82rem;
  line-height: 1.65;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}

.note-tags {
  display: flex;
  flex-wrap: wrap;
  gap: 0.3rem;
  margin-top: 0.55rem;
}

.note-status {
  display: flex;
  align-items: center;
}

.pill-live {
  border-color: transparent;
  background: color-mix(in srgb, #22c55e 16%, transparent);
  color: var(--ink);
}

.pill-draft {
  border-color: var(--glass-border);
  background: var(--glass);
  color: var(--ink-2);
}

.dot-live {
  background: #22c55e;
  box-shadow: 0 0 8px #22c55e;
}

.dot-draft {
  background: var(--muted);
}

.note-actions {
  display: flex;
  align-items: center;
  justify-content: flex-end;
  gap: 0.35rem;
}

.note-actions .danger:hover {
  color: var(--danger);
  border-color: var(--danger);
}

@media (max-width: 760px) {
  .list-head {
    display: none;
  }

  .note-row {
    grid-template-columns: minmax(0, 1fr) auto;
    gap: 0.75rem;
  }

  .note-status {
    grid-column: 1;
    padding-left: 0.1rem;
  }

  .note-actions {
    grid-column: 2;
    grid-row: 1 / span 2;
    flex-direction: column;
  }

  .new-btn {
    margin-left: 0;
  }
}
</style>
