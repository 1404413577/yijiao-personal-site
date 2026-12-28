<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { Note, NoteStatus } from '@/types'
import { todayString } from '@/db/seed'
import { autoExcerpt, countWords, readingMinutes } from '@/utils/markdown'
import { useToast } from '@/composables/useToast'
import { useSiteStore } from '@/stores/site'
import BaseDrawer from './BaseDrawer.vue'
import MarkdownView from '@/components/MarkdownView.vue'
import AppIcon from '@/components/AppIcon.vue'

const props = defineProps<{ open: boolean; note: Note | null }>()
const emit = defineEmits<{ close: []; saved: [note: Note] }>()

const store = useSiteStore()
const toast = useToast()

const form = reactive({
  title: '',
  excerpt: '',
  content: '',
  tagsText: '',
  date: todayString(),
  status: 'published' as NoteStatus,
})

const errors = ref<Record<string, string>>({})
const saving = ref(false)
const contentTab = ref<'edit' | 'preview'>('edit')

const isEdit = computed(() => Boolean(props.note))
const words = computed(() => countWords(form.content))
const minutes = computed(() => readingMinutes(form.content))

function parseTags(value: string): string[] {
  return value
    .split(/[,，、]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function fill(): void {
  const note = props.note
  form.title = note?.title ?? ''
  form.excerpt = note?.excerpt ?? ''
  form.content = note?.content ?? ''
  form.tagsText = (note?.tags ?? []).join('、')
  form.date = note?.date ?? todayString()
  form.status = note?.status ?? 'published'
  errors.value = {}
  contentTab.value = 'edit'
}

watch(
  () => [props.open, props.note] as const,
  ([open]) => {
    if (open) fill()
  },
  { immediate: true },
)

function validate(): boolean {
  const next: Record<string, string> = {}
  if (!form.title.trim()) next.title = '请填写手记标题'
  if (!form.date) next.date = '请选择日期'
  if (form.status === 'published' && !form.content.trim()) next.content = '发布的手记需要填写正文'
  errors.value = next
  if (Object.keys(next).length) {
    toast.error('请检查表单中标红的字段')
    return false
  }
  return true
}

async function save(): Promise<void> {
  if (!validate()) return
  saving.value = true
  try {
    const content = form.content.trim()
    const payload: Note = {
      id: props.note?.id ?? '',
      title: form.title.trim(),
      excerpt: form.excerpt.trim() || autoExcerpt(content),
      content,
      tags: parseTags(form.tagsText),
      date: form.date,
      status: form.status,
      createdAt: props.note?.createdAt ?? '',
      updatedAt: props.note?.updatedAt ?? '',
    }
    const saved = await store.saveNote(payload)
    emit('saved', saved)
    emit('close')
  } catch (error) {
    toast.error(`保存失败：${error instanceof Error ? error.message : String(error)}`)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <BaseDrawer
    :open="open"
    :title="isEdit ? '编辑手记' : '写一篇手记'"
    :eyebrow="isEdit ? 'EDIT NOTE' : 'NEW NOTE'"
    :subtitle="isEdit ? '修改会立即保存在当前浏览器。' : '支持 Markdown，可以先存为草稿，想好了再发布。'"
    size="lg"
    @close="emit('close')"
  >
    <form id="note-editor-form" class="editor-form" novalidate @submit.prevent="save">
      <label class="form-field">
        <span class="form-label">标题 <small>必填</small></span>
        <input
          v-model="form.title"
          class="input title-input"
          :class="{ 'has-error': errors.title }"
          type="text"
          maxlength="60"
          placeholder="给这篇手记起个名字"
        />
        <span v-if="errors.title" class="form-error">{{ errors.title }}</span>
      </label>

      <div class="field-grid three">
        <label class="form-field">
          <span class="form-label">日期</span>
          <input v-model="form.date" class="input" :class="{ 'has-error': errors.date }" type="date" />
          <span v-if="errors.date" class="form-error">{{ errors.date }}</span>
        </label>
        <label class="form-field">
          <span class="form-label">状态</span>
          <select v-model="form.status" class="select">
            <option value="published">已发布</option>
            <option value="draft">草稿</option>
          </select>
        </label>
        <label class="form-field">
          <span class="form-label">标签 <small>顿号或逗号分隔</small></span>
          <input v-model="form.tagsText" class="input" type="text" maxlength="80" placeholder="生活、创作" />
        </label>
      </div>

      <p class="status-hint">
        <AppIcon :name="form.status === 'draft' ? 'lock' : 'globe'" :size="14" />
        {{
          form.status === 'draft'
            ? '草稿只会在编辑台显示，不会出现在公开页面。'
            : '已发布的手记会出现在「手记」列表和首页的最新手记里。'
        }}
      </p>

      <label class="form-field">
        <span class="form-label">摘要 <small>选填，留空会自动从正文提取</small></span>
        <textarea
          v-model="form.excerpt"
          class="textarea"
          rows="2"
          maxlength="160"
          placeholder="用一两句话概括这篇手记，会显示在列表里。"
        ></textarea>
      </label>

      <div class="form-field">
        <div class="editor-tabs-head">
          <span class="form-label">
            正文 <small>支持 Markdown</small>
          </span>
          <div class="editor-tabs-right">
            <span class="word-count">{{ words }} 字 · 约 {{ minutes }} 分钟</span>
            <div class="mini-tabs">
              <button
                class="mini-tab"
                :class="{ active: contentTab === 'edit' }"
                type="button"
                @click="contentTab = 'edit'"
              >
                编辑
              </button>
              <button
                class="mini-tab"
                :class="{ active: contentTab === 'preview' }"
                type="button"
                @click="contentTab = 'preview'"
              >
                预览
              </button>
            </div>
          </div>
        </div>

        <textarea
          v-if="contentTab === 'edit'"
          v-model="form.content"
          class="textarea code-textarea"
          :class="{ 'has-error': errors.content }"
          rows="16"
          placeholder="从这里开始写…&#10;&#10;## 一个小标题&#10;&#10;正文段落。支持 **加粗**、列表、引用和代码块。"
        ></textarea>
        <div v-else class="preview-box">
          <MarkdownView v-if="form.content.trim()" :source="form.content" />
          <p v-else class="preview-empty">还没有内容，切回「编辑」写点什么吧。</p>
        </div>
        <span v-if="errors.content" class="form-error">{{ errors.content }}</span>
      </div>
    </form>

    <template #footer>
      <button class="btn btn-ghost" type="button" :disabled="saving" @click="emit('close')">取消</button>
      <button class="btn btn-primary" type="submit" form="note-editor-form" :disabled="saving">
        <AppIcon name="save" :size="16" />
        {{ saving ? '保存中…' : form.status === 'draft' ? '保存草稿' : isEdit ? '保存并发布' : '发布手记' }}
      </button>
    </template>
  </BaseDrawer>
</template>

<style scoped>
.editor-form {
  display: flex;
  flex-direction: column;
  gap: 1.15rem;
}

.title-input {
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.field-grid.three {
  display: grid;
  grid-template-columns: 0.8fr 0.8fr 1.4fr;
  gap: 0.9rem;
}

.status-hint {
  display: flex;
  align-items: flex-start;
  gap: 0.45rem;
  margin-top: -0.35rem;
  padding: 0.6rem 0.85rem;
  border: 1px solid var(--glass-border);
  border-radius: 14px;
  background: var(--glass);
  color: var(--muted);
  font-size: 0.8rem;
  line-height: 1.6;
}

.status-hint svg {
  flex: none;
  margin-top: 0.2rem;
  color: var(--accent);
}

.editor-tabs-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.6rem;
}

.editor-tabs-right {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.word-count {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 600;
  white-space: nowrap;
}

.mini-tabs {
  display: inline-flex;
  padding: 0.2rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
}

.mini-tab {
  padding: 0.28rem 0.75rem;
  border: 0;
  border-radius: 999px;
  background: transparent;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 650;
  transition: background-color 0.2s ease, color 0.2s ease;
}

.mini-tab.active {
  background: var(--surface);
  color: var(--ink);
  box-shadow: 0 4px 10px -6px rgba(20, 35, 80, 0.3);
}

html[data-theme='dark'] .mini-tab.active {
  background: rgba(255, 255, 255, 0.12);
  box-shadow: none;
}

.code-textarea {
  min-height: 360px;
  font-family: var(--font-mono);
  font-size: 0.88rem;
  line-height: 1.8;
}

.preview-box {
  min-height: 360px;
  max-height: 560px;
  padding: 1.4rem;
  border: 1px solid var(--glass-border);
  border-radius: 18px;
  background: var(--glass);
  overflow-y: auto;
}

.preview-box :deep(.prose) {
  font-size: 0.98rem;
  line-height: 1.9;
}

.preview-empty {
  color: var(--muted);
  font-size: 0.9rem;
}

@media (max-width: 620px) {
  .field-grid.three {
    grid-template-columns: 1fr;
  }
}
</style>
