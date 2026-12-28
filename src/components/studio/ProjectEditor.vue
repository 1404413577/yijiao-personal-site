<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue'
import type { CoverId, Project, ProjectStatus } from '@/types'
import { COVERS, PROJECT_STATUSES } from '@/config/theme'
import { isSafeHttpUrl } from '@/utils/download'
import { useToast } from '@/composables/useToast'
import { useSiteStore } from '@/stores/site'
import BaseDrawer from './BaseDrawer.vue'
import CoverArt from '@/components/CoverArt.vue'
import MarkdownView from '@/components/MarkdownView.vue'
import AppIcon from '@/components/AppIcon.vue'

const props = defineProps<{ open: boolean; project: Project | null }>()
const emit = defineEmits<{ close: []; saved: [project: Project] }>()

const store = useSiteStore()
const toast = useToast()

const form = reactive({
  title: '',
  summary: '',
  description: '',
  tagsText: '',
  status: '进行中' as ProjectStatus,
  year: String(new Date().getFullYear()),
  role: '',
  link: '',
  repo: '',
  cover: 'signal' as CoverId,
  featured: false,
  highlights: [] as string[],
})

const errors = ref<Record<string, string>>({})
const saving = ref(false)
const descTab = ref<'edit' | 'preview'>('edit')

const isEdit = computed(() => Boolean(props.project))
const previewIndex = computed(() => {
  if (!props.project) return store.sortedProjects.length + 1
  return Math.max(1, store.sortedProjects.findIndex((item) => item.id === props.project?.id) + 1)
})

function parseTags(value: string): string[] {
  return value
    .split(/[,，、]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

function fill(): void {
  const project = props.project
  form.title = project?.title ?? ''
  form.summary = project?.summary ?? ''
  form.description = project?.description ?? ''
  form.tagsText = (project?.tags ?? []).join('、')
  form.status = project?.status ?? '进行中'
  form.year = project?.year ?? String(new Date().getFullYear())
  form.role = project?.role ?? ''
  form.link = project?.link ?? ''
  form.repo = project?.repo ?? ''
  form.cover = project?.cover ?? 'signal'
  form.featured = project?.featured ?? false
  form.highlights = [...(project?.highlights ?? [])]
  errors.value = {}
  descTab.value = 'edit'
}

watch(
  () => [props.open, props.project] as const,
  ([open]) => {
    if (open) fill()
  },
  { immediate: true },
)

function addHighlight(): void {
  form.highlights.push('')
}

function removeHighlight(index: number): void {
  form.highlights.splice(index, 1)
}

function validate(): boolean {
  const next: Record<string, string> = {}
  if (!form.title.trim()) next.title = '请填写作品名称'
  if (!form.summary.trim()) next.summary = '请写一句简介，它会显示在作品卡片上'
  if (!form.year.trim()) next.year = '请填写年份'
  if (form.link.trim() && !isSafeHttpUrl(form.link.trim())) next.link = '链接需要以 http:// 或 https:// 开头'
  if (form.repo.trim() && !isSafeHttpUrl(form.repo.trim())) next.repo = '链接需要以 http:// 或 https:// 开头'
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
    const payload: Project = {
      id: props.project?.id ?? '',
      title: form.title.trim(),
      summary: form.summary.trim(),
      description: form.description.trim(),
      highlights: form.highlights.map((item) => item.trim()).filter(Boolean),
      tags: parseTags(form.tagsText),
      status: form.status,
      year: form.year.trim(),
      role: form.role.trim(),
      link: form.link.trim(),
      repo: form.repo.trim(),
      cover: form.cover,
      featured: form.featured,
      order: props.project?.order ?? 0,
      createdAt: props.project?.createdAt ?? '',
      updatedAt: props.project?.updatedAt ?? '',
    }
    const saved = await store.saveProject(payload)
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
    :title="isEdit ? '编辑作品' : '新建作品'"
    :eyebrow="isEdit ? 'EDIT PROJECT' : 'NEW PROJECT'"
    :subtitle="isEdit ? '修改会立即保存在当前浏览器。' : '先写下一个大概，之后随时可以回来补充。'"
    size="lg"
    @close="emit('close')"
  >
    <form id="project-editor-form" class="editor-form" novalidate @submit.prevent="save">
      <div class="cover-preview">
        <CoverArt :cover="form.cover" :index="previewIndex" :title="form.title || '作品封面'" />
      </div>

      <div class="form-field">
        <span class="form-label">封面配色</span>
        <div class="cover-options">
          <button
            v-for="item in COVERS"
            :key="item.id"
            class="cover-option"
            :class="{ active: form.cover === item.id }"
            type="button"
            :aria-pressed="form.cover === item.id"
            @click="form.cover = item.id"
          >
            <span
              class="cover-swatch"
              :style="{ background: `linear-gradient(135deg, ${item.bg}, ${item.bg2})`, color: item.fg }"
            >
              <span :style="{ background: item.accent }"></span>
            </span>
            <span>{{ item.label }}</span>
          </button>
        </div>
      </div>

      <div class="field-grid two">
        <label class="form-field">
          <span class="form-label">作品名称 <small>必填</small></span>
          <input
            v-model="form.title"
            class="input"
            :class="{ 'has-error': errors.title }"
            type="text"
            maxlength="40"
            placeholder="例如：周末散步地图"
          />
          <span v-if="errors.title" class="form-error">{{ errors.title }}</span>
        </label>
        <label class="form-field">
          <span class="form-label">年份</span>
          <input
            v-model="form.year"
            class="input"
            :class="{ 'has-error': errors.year }"
            type="text"
            maxlength="10"
            placeholder="2026"
          />
          <span v-if="errors.year" class="form-error">{{ errors.year }}</span>
        </label>
      </div>

      <label class="form-field">
        <span class="form-label">一句话简介 <small>显示在作品卡片上</small></span>
        <textarea
          v-model="form.summary"
          class="textarea"
          :class="{ 'has-error': errors.summary }"
          rows="2"
          maxlength="140"
          placeholder="用一两句话说明这个作品是什么、解决了什么问题。"
        ></textarea>
        <span v-if="errors.summary" class="form-error">{{ errors.summary }}</span>
      </label>

      <div class="field-grid three">
        <label class="form-field">
          <span class="form-label">状态</span>
          <select v-model="form.status" class="select">
            <option v-for="status in PROJECT_STATUSES" :key="status" :value="status">{{ status }}</option>
          </select>
        </label>
        <label class="form-field">
          <span class="form-label">担任角色</span>
          <input v-model="form.role" class="input" type="text" maxlength="30" placeholder="设计 / 开发" />
        </label>
        <label class="form-field">
          <span class="form-label">标签 <small>顿号或逗号分隔</small></span>
          <input v-model="form.tagsText" class="input" type="text" maxlength="80" placeholder="Vue、工具、Side Project" />
        </label>
      </div>

      <div class="field-grid two">
        <label class="form-field">
          <span class="form-label">项目链接 <small>选填</small></span>
          <input
            v-model="form.link"
            class="input"
            :class="{ 'has-error': errors.link }"
            type="text"
            placeholder="https://…"
          />
          <span v-if="errors.link" class="form-error">{{ errors.link }}</span>
        </label>
        <label class="form-field">
          <span class="form-label">源码链接 <small>选填</small></span>
          <input
            v-model="form.repo"
            class="input"
            :class="{ 'has-error': errors.repo }"
            type="text"
            placeholder="https://github.com/…"
          />
          <span v-if="errors.repo" class="form-error">{{ errors.repo }}</span>
        </label>
      </div>

      <label class="check-row">
        <input v-model="form.featured" type="checkbox" />
        <span class="check-box"><AppIcon name="check" :size="13" :stroke="2.6" /></span>
        <span>
          <strong>设为精选作品</strong>
          <small>精选作品会优先出现在首页的作品展示区（最多展示 3 个）。</small>
        </span>
      </label>

      <div class="form-field">
        <div class="editor-tabs-head">
          <span class="form-label">项目故事 <small>支持 Markdown</small></span>
          <div class="mini-tabs">
            <button
              class="mini-tab"
              :class="{ active: descTab === 'edit' }"
              type="button"
              @click="descTab = 'edit'"
            >
              编辑
            </button>
            <button
              class="mini-tab"
              :class="{ active: descTab === 'preview' }"
              type="button"
              @click="descTab = 'preview'"
            >
              预览
            </button>
          </div>
        </div>
        <textarea
          v-if="descTab === 'edit'"
          v-model="form.description"
          class="textarea code-textarea"
          rows="12"
          placeholder="## 为什么做&#10;&#10;写下这个项目背后的想法…&#10;&#10;## 做了什么&#10;&#10;- 第一件事&#10;&#10;- 第二件事"
        ></textarea>
        <div v-else class="preview-box">
          <MarkdownView v-if="form.description.trim()" :source="form.description" />
          <p v-else class="preview-empty">还没有内容，切回「编辑」写点什么吧。</p>
        </div>
      </div>

      <div class="form-field">
        <span class="form-label">项目亮点 <small>显示在详情页右侧</small></span>
        <div v-if="form.highlights.length" class="highlight-editor">
          <div v-for="(item, index) in form.highlights" :key="index" class="highlight-row">
            <span class="highlight-index">{{ String(index + 1).padStart(2, '0') }}</span>
            <input
              v-model="form.highlights[index]"
              class="input input-sm"
              type="text"
              maxlength="80"
              placeholder="这个项目最值得说的一点"
            />
            <button
              class="icon-btn icon-btn-sm"
              type="button"
              aria-label="删除这条亮点"
              @click="removeHighlight(index)"
            >
              <AppIcon name="trash" :size="15" />
            </button>
          </div>
        </div>
        <button class="add-btn" type="button" @click="addHighlight">
          <AppIcon name="plus" :size="15" />
          添加一条亮点
        </button>
      </div>
    </form>

    <template #footer>
      <button class="btn btn-ghost" type="button" :disabled="saving" @click="emit('close')">取消</button>
      <button class="btn btn-primary" type="submit" form="project-editor-form" :disabled="saving">
        <AppIcon name="save" :size="16" />
        {{ saving ? '保存中…' : isEdit ? '保存修改' : '创建作品' }}
      </button>
    </template>
  </BaseDrawer>
</template>

<style scoped>
.editor-form {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
}

.cover-preview {
  aspect-ratio: 21 / 9;
  border-radius: 22px;
  overflow: hidden;
  box-shadow: 0 18px 36px -22px rgba(20, 35, 80, 0.55);
}

.cover-preview :deep(.cover-top) {
  top: 16px;
  left: 18px;
  right: 18px;
}

.cover-preview :deep(.cover-index) {
  left: 16px;
  bottom: 8px;
  font-size: 3.6rem;
}

.cover-options {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 0.5rem;
}

.cover-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.45rem 0.55rem;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--glass);
  color: var(--ink);
  font-size: 0.8rem;
  font-weight: 650;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

.cover-option:hover {
  border-color: var(--line-strong);
  transform: translateY(-2px);
}

.cover-option.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.cover-swatch {
  display: grid;
  place-items: center;
  width: 34px;
  height: 26px;
  flex: none;
  border-radius: 9px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.35);
}

.cover-swatch span {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.field-grid.two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.9rem;
}

.field-grid.three {
  display: grid;
  grid-template-columns: 0.8fr 1fr 1.2fr;
  gap: 0.9rem;
}

.check-row {
  display: flex;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 0.85rem 0.95rem;
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  background: var(--glass);
  cursor: pointer;
  transition: border-color 0.2s ease, background-color 0.2s ease;
}

.check-row:hover {
  border-color: var(--line-strong);
}

.check-row input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}

.check-box {
  display: grid;
  place-items: center;
  width: 20px;
  height: 20px;
  flex: none;
  margin-top: 1px;
  border: 1.5px solid var(--line-strong);
  border-radius: 7px;
  background: var(--surface);
  color: transparent;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease;
}

.check-row input:checked + .check-box {
  border-color: transparent;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
}

.check-row input:focus-visible + .check-box {
  outline: 2px solid var(--accent);
  outline-offset: 2px;
}

.check-row strong {
  display: block;
  font-size: 0.86rem;
  font-weight: 700;
}

.check-row small {
  display: block;
  margin-top: 0.15rem;
  color: var(--muted);
  font-size: 0.76rem;
  line-height: 1.6;
}

.editor-tabs-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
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
  transition: color 0.2s ease, background-color 0.2s ease;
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
  font-family: var(--font-mono);
  font-size: 0.84rem;
  line-height: 1.8;
}

.preview-box {
  min-height: 220px;
  padding: 1.1rem 1.2rem;
  border: 1px solid var(--glass-border);
  border-radius: 18px;
  background: var(--glass);
}

.preview-empty {
  color: var(--muted);
  font-size: 0.86rem;
}

.highlight-editor {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.highlight-row {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.highlight-index {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  flex: none;
  border-radius: 9px;
  background: var(--accent-soft);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 800;
}

.highlight-row .input {
  flex: 1;
  min-width: 0;
}

.add-btn {
  display: inline-flex;
  align-items: center;
  align-self: flex-start;
  gap: 0.4rem;
  padding: 0.5rem 0.9rem;
  border: 1px dashed var(--line-strong);
  border-radius: 999px;
  background: transparent;
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 650;
  transition: color 0.2s ease, border-color 0.2s ease, background-color 0.2s ease;
}

.add-btn:hover {
  color: var(--accent);
  border-color: var(--accent);
  background: var(--glass);
}

@media (max-width: 620px) {
  .field-grid.two,
  .field-grid.three {
    grid-template-columns: 1fr;
  }

  .cover-options {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
</style>
