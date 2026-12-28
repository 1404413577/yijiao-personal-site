<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue'
import { useSiteStore } from '@/stores/site'
import { ACCENTS } from '@/config/theme'
import type { Profile } from '@/types'
import { isEmail, isSafeLink } from '@/utils/download'
import { useToast } from '@/composables/useToast'
import AppIcon from '@/components/AppIcon.vue'

const store = useSiteStore()
const toast = useToast()

function cloneProfile(source: Profile): Profile {
  return JSON.parse(JSON.stringify(source)) as Profile
}

function parseList(value: string): string[] {
  return value
    .split(/[,，、]/)
    .map((item) => item.trim())
    .filter(Boolean)
}

const form = reactive<Profile>(cloneProfile(store.profile!))
const skillTexts = ref<string[]>(form.skills.map((group) => group.items.join('、')))
const errors = ref<Record<string, string>>({})
const avatarError = ref('')
const saving = ref(false)
const avatarInput = ref<HTMLInputElement | null>(null)

const initial = computed(() => form.name.trim().charAt(0) || '✳')

function snapshot(): string {
  return JSON.stringify({
    ...form,
    skills: form.skills.map((group, index) => ({
      group: group.group,
      items: parseList(skillTexts.value[index] ?? ''),
    })),
  })
}

const dirty = computed(() => snapshot() !== JSON.stringify(store.profile))

function resetForm(): void {
  if (!store.profile) return
  Object.assign(form, cloneProfile(store.profile))
  skillTexts.value = form.skills.map((group) => group.items.join('、'))
  errors.value = {}
  avatarError.value = ''
}

watch(
  () => store.profile,
  (next) => {
    if (next && !dirty.value) resetForm()
  },
  { deep: true },
)

function addSocial(): void {
  form.socials.push({ label: '', url: '' })
}

function removeSocial(index: number): void {
  form.socials.splice(index, 1)
}

function addNow(): void {
  form.now.push({ label: '', text: '' })
}

function removeNow(index: number): void {
  form.now.splice(index, 1)
}

function addSkill(): void {
  form.skills.push({ group: '', items: [] })
  skillTexts.value.push('')
}

function removeSkill(index: number): void {
  form.skills.splice(index, 1)
  skillTexts.value.splice(index, 1)
}

function addTimeline(): void {
  form.timeline.push({ year: '', title: '', description: '' })
}

function removeTimeline(index: number): void {
  form.timeline.splice(index, 1)
}

function pickAvatar(): void {
  avatarInput.value?.click()
}

function onAvatarChange(event: Event): void {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  if (!file.type.startsWith('image/')) {
    avatarError.value = '请选择图片文件（JPG、PNG、WebP 等）'
    return
  }
  if (file.size > 1.5 * 1024 * 1024) {
    avatarError.value = '图片不能超过 1.5MB，建议先压缩一下再上传'
    return
  }
  const reader = new FileReader()
  reader.onload = () => {
    form.avatar = String(reader.result ?? '')
    avatarError.value = ''
  }
  reader.onerror = () => {
    avatarError.value = '读取图片失败，请重试'
  }
  reader.readAsDataURL(file)
}

function clearAvatar(): void {
  form.avatar = ''
  avatarError.value = ''
}

function validate(): boolean {
  const next: Record<string, string> = {}
  if (!form.siteName.trim()) next.siteName = '站点名称不能为空'
  if (form.email.trim() && !isEmail(form.email.trim())) next.email = '邮箱格式不正确'
  if (form.avatar.trim() && !/^(data:image\/|https?:\/\/|\/)/.test(form.avatar.trim())) {
    next.avatar = '请填写 http(s) 图片地址，或直接上传图片'
  }
  form.socials.forEach((item, index) => {
    const label = item.label.trim()
    const url = item.url.trim()
    if (!label && !url) return
    if (!label) next[`social-${index}`] = '请填写链接名称'
    else if (!url) next[`social-${index}`] = '请填写链接地址'
    else if (!isSafeLink(url)) next[`social-${index}`] = '链接需要以 http://、https:// 或 mailto: 开头'
  })
  form.now.forEach((item, index) => {
    const label = item.label.trim()
    const text = item.text.trim()
    if (!label && !text) return
    if (!label || !text) next[`now-${index}`] = '标签和内容都需要填写'
  })
  form.skills.forEach((item, index) => {
    const group = item.group.trim()
    const items = parseList(skillTexts.value[index] ?? '')
    if (!group && !items.length) return
    if (!group) next[`skill-${index}`] = '请填写分组名称'
    else if (!items.length) next[`skill-${index}`] = '至少填写一项技能，用顿号或逗号分隔'
  })
  form.timeline.forEach((item, index) => {
    const year = item.year.trim()
    const title = item.title.trim()
    const description = item.description.trim()
    if (!year && !title && !description) return
    if (!year || !title) next[`timeline-${index}`] = '年份和标题都需要填写'
  })
  errors.value = next
  if (Object.keys(next).length) {
    toast.error('请检查表单中标红的字段')
    return false
  }
  return true
}

async function save(): Promise<void> {
  if (!validate()) {
    await nextTick()
    document.querySelector('.profile-form .has-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    return
  }
  saving.value = true
  try {
    const payload: Profile = {
      ...form,
      siteName: form.siteName.trim(),
      name: form.name.trim(),
      role: form.role.trim(),
      tagline: form.tagline.trim(),
      intro: form.intro.trim(),
      bio: form.bio.trim(),
      location: form.location.trim(),
      email: form.email.trim(),
      availability: form.availability.trim(),
      avatar: form.avatar.trim(),
      quote: form.quote.trim(),
      socials: form.socials
        .map((item) => ({ label: item.label.trim(), url: item.url.trim() }))
        .filter((item) => item.label && item.url),
      now: form.now
        .map((item) => ({ label: item.label.trim(), text: item.text.trim() }))
        .filter((item) => item.label && item.text),
      skills: form.skills
        .map((item, index) => ({ group: item.group.trim(), items: parseList(skillTexts.value[index] ?? '') }))
        .filter((item) => item.group && item.items.length),
      timeline: form.timeline
        .map((item) => ({
          year: item.year.trim(),
          title: item.title.trim(),
          description: item.description.trim(),
        }))
        .filter((item) => item.year && item.title),
    }
    await store.saveProfile(payload)
    resetForm()
  } catch (error) {
    toast.error(`保存失败：${error instanceof Error ? error.message : String(error)}`)
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <form class="profile-form" novalidate @submit.prevent="save">
    <div class="editor-grid">
      <div class="editor-main">
        <section class="form-card glass" v-reveal>
          <div class="card-head">
            <span class="eyebrow">BASICS / 基本信息</span>
            <h3>先让大家认识你</h3>
            <p>这些内容会出现在首页、导航栏和关于页。</p>
          </div>

          <div class="field-grid two">
            <label class="form-field">
              <span class="form-label">站点名称</span>
              <input
                v-model="form.siteName"
                class="input"
                :class="{ 'has-error': errors.siteName }"
                type="text"
                maxlength="16"
                placeholder="一角"
              />
              <span v-if="errors.siteName" class="form-error">{{ errors.siteName }}</span>
            </label>
            <label class="form-field">
              <span class="form-label">你的名字</span>
              <input v-model="form.name" class="input" type="text" maxlength="24" placeholder="访客会看到的名字" />
            </label>
            <label class="form-field">
              <span class="form-label">身份 / 角色</span>
              <input v-model="form.role" class="input" type="text" maxlength="30" placeholder="独立创作者" />
            </label>
            <label class="form-field">
              <span class="form-label">当前状态</span>
              <input v-model="form.availability" class="input" type="text" maxlength="24" placeholder="开放合作" />
            </label>
            <label class="form-field">
              <span class="form-label">所在地</span>
              <input v-model="form.location" class="input" type="text" maxlength="30" placeholder="中国 · 杭州" />
            </label>
            <label class="form-field">
              <span class="form-label">联系邮箱</span>
              <input
                v-model="form.email"
                class="input"
                :class="{ 'has-error': errors.email }"
                type="email"
                maxlength="80"
                placeholder="hello@example.com"
              />
              <span v-if="errors.email" class="form-error">{{ errors.email }}</span>
            </label>
          </div>

          <label class="form-field">
            <span class="form-label">一句话介绍 <small>显示在名字下方</small></span>
            <input v-model="form.tagline" class="input" type="text" maxlength="60" placeholder="做喜欢的事，把它做好。" />
          </label>

          <label class="form-field">
            <span class="form-label">首页介绍 <small>建议 60–120 字</small></span>
            <textarea
              v-model="form.intro"
              class="textarea"
              rows="3"
              maxlength="240"
              placeholder="欢迎来到我的个人主页…"
            ></textarea>
          </label>
        </section>

        <section class="form-card glass" v-reveal>
          <div class="card-head">
            <span class="eyebrow">PORTRAIT & STORY / 头像与简介</span>
            <h3>让大家多了解你一点</h3>
            <p>头像会出现在首页名片和关于页；简介会显示在关于页。</p>
          </div>

          <div class="avatar-editor">
            <div class="avatar-preview">
              <img v-if="form.avatar" :src="form.avatar" alt="头像预览" />
              <span v-else>{{ initial }}</span>
            </div>
            <div class="avatar-controls">
              <div class="avatar-buttons">
                <button class="btn btn-soft btn-sm" type="button" @click="pickAvatar">
                  <AppIcon name="upload" :size="15" />
                  上传头像
                </button>
                <button v-if="form.avatar" class="btn btn-ghost btn-sm" type="button" @click="clearAvatar">
                  移除头像
                </button>
                <input
                  ref="avatarInput"
                  class="sr-only"
                  type="file"
                  accept="image/*"
                  @change="onAvatarChange"
                />
              </div>
              <input
                v-model="form.avatar"
                class="input input-sm"
                :class="{ 'has-error': errors.avatar }"
                type="text"
                placeholder="或粘贴图片地址：https://…"
              />
              <span class="form-hint">支持 JPG / PNG / WebP，上传图片不超过 1.5MB。</span>
              <span v-if="avatarError || errors.avatar" class="form-error">{{ avatarError || errors.avatar }}</span>
            </div>
          </div>

          <label class="form-field">
            <span class="form-label">关于页简介 <small>段落之间空一行</small></span>
            <textarea
              v-model="form.bio"
              class="textarea"
              rows="6"
              placeholder="你好，我是这里的主人。&#10;&#10;我关心设计、技术与日常生活之间的交叉地带…"
            ></textarea>
          </label>

          <label class="form-field">
            <span class="form-label">座右铭 <small>显示在首页名片底部</small></span>
            <input v-model="form.quote" class="input" type="text" maxlength="48" placeholder="慢慢来，比较快。" />
          </label>
        </section>

        <section class="form-card glass" v-reveal>
          <div class="card-head">
            <span class="eyebrow">NOW / 近况</span>
            <h3>最近在做什么</h3>
            <p>首页的「现在」卡片会展示这些内容，建议保留 3–4 条。</p>
          </div>

          <div class="repeat-list">
            <div v-for="(item, index) in form.now" :key="index" class="repeat-row">
              <input
                v-model="item.label"
                class="input input-sm row-label"
                type="text"
                maxlength="8"
                placeholder="在做"
              />
              <input
                v-model="item.text"
                class="input input-sm row-grow"
                :class="{ 'has-error': errors[`now-${index}`] }"
                type="text"
                maxlength="80"
                placeholder="正在做的事、读的书、听的歌…"
              />
              <button class="icon-btn icon-btn-sm row-remove" type="button" aria-label="删除这条近况" @click="removeNow(index)">
                <AppIcon name="trash" :size="15" />
              </button>
              <span v-if="errors[`now-${index}`]" class="form-error row-error">{{ errors[`now-${index}`] }}</span>
            </div>
          </div>
          <button class="add-btn" type="button" @click="addNow">
            <AppIcon name="plus" :size="15" />
            添加一条近况
          </button>
        </section>

        <section class="form-card glass" v-reveal>
          <div class="card-head">
            <span class="eyebrow">LINKS / 社交链接</span>
            <h3>别人可以在哪里找到你</h3>
            <p>会出现在首页、关于页、联系区域和页脚。</p>
          </div>

          <div class="repeat-list">
            <div v-for="(item, index) in form.socials" :key="index" class="repeat-row">
              <input
                v-model="item.label"
                class="input input-sm row-label"
                type="text"
                maxlength="16"
                placeholder="GitHub"
              />
              <input
                v-model="item.url"
                class="input input-sm row-grow"
                :class="{ 'has-error': errors[`social-${index}`] }"
                type="text"
                placeholder="https://github.com/yourname"
              />
              <button class="icon-btn icon-btn-sm row-remove" type="button" aria-label="删除这个链接" @click="removeSocial(index)">
                <AppIcon name="trash" :size="15" />
              </button>
              <span v-if="errors[`social-${index}`]" class="form-error row-error">{{ errors[`social-${index}`] }}</span>
            </div>
          </div>
          <button class="add-btn" type="button" @click="addSocial">
            <AppIcon name="plus" :size="15" />
            添加一个链接
          </button>
        </section>

        <section class="form-card glass" v-reveal>
          <div class="card-head">
            <span class="eyebrow">TOOLKIT / 技能与工具</span>
            <h3>你擅长和常用的东西</h3>
            <p>每一项会显示在关于页的技能卡片里，多项之间用顿号或逗号分隔。</p>
          </div>

          <div class="repeat-list">
            <div v-for="(item, index) in form.skills" :key="index" class="repeat-row">
              <input
                v-model="item.group"
                class="input input-sm row-label"
                type="text"
                maxlength="16"
                placeholder="设计"
              />
              <input
                v-model="skillTexts[index]"
                class="input input-sm row-grow"
                :class="{ 'has-error': errors[`skill-${index}`] }"
                type="text"
                placeholder="视觉设计、交互设计、品牌表达"
              />
              <button class="icon-btn icon-btn-sm row-remove" type="button" aria-label="删除这个技能分组" @click="removeSkill(index)">
                <AppIcon name="trash" :size="15" />
              </button>
              <span v-if="errors[`skill-${index}`]" class="form-error row-error">{{ errors[`skill-${index}`] }}</span>
            </div>
          </div>
          <button class="add-btn" type="button" @click="addSkill">
            <AppIcon name="plus" :size="15" />
            添加一个分组
          </button>
        </section>

        <section class="form-card glass" v-reveal>
          <div class="card-head">
            <span class="eyebrow">TIMELINE / 时间线</span>
            <h3>一些路过的站</h3>
            <p>关于页会按填写顺序展示这些经历，可以写年份，也可以写「现在」。</p>
          </div>

          <div class="repeat-list">
            <div v-for="(item, index) in form.timeline" :key="index" class="repeat-row timeline-row">
              <input
                v-model="item.year"
                class="input input-sm row-year"
                type="text"
                maxlength="10"
                placeholder="2025"
              />
              <input
                v-model="item.title"
                class="input input-sm row-title"
                type="text"
                maxlength="30"
                placeholder="开始独立做项目"
              />
              <input
                v-model="item.description"
                class="input input-sm row-grow"
                type="text"
                maxlength="100"
                placeholder="用一句话描述这段经历"
              />
              <button class="icon-btn icon-btn-sm row-remove" type="button" aria-label="删除这条时间线" @click="removeTimeline(index)">
                <AppIcon name="trash" :size="15" />
              </button>
              <span v-if="errors[`timeline-${index}`]" class="form-error row-error">{{ errors[`timeline-${index}`] }}</span>
            </div>
          </div>
          <button class="add-btn" type="button" @click="addTimeline">
            <AppIcon name="plus" :size="15" />
            添加一条经历
          </button>
        </section>
      </div>

      <aside class="editor-side">
        <section class="form-card preview-card glass" v-reveal="60">
          <span class="eyebrow">PREVIEW / 实时预览</span>
          <div class="mini-preview">
            <span class="mini-avatar">
              <img v-if="form.avatar" :src="form.avatar" alt="" />
              <template v-else>{{ initial }}</template>
            </span>
            <div class="mini-copy">
              <strong>你好，我是{{ form.name.trim() || '你的名字' }}。</strong>
              <span>{{ form.role.trim() || '独立创作者' }} · {{ form.tagline.trim() || '一句话介绍' }}</span>
            </div>
          </div>
          <div class="mini-meta">
            <span class="pill"><AppIcon name="map-pin" :size="13" /> {{ form.location.trim() || '某处' }}</span>
            <span class="pill"><span class="dot dot-pulse"></span>{{ form.availability.trim() || '开放合作' }}</span>
          </div>
        </section>

        <section class="form-card appearance-card glass" v-reveal="100">
          <span class="eyebrow">APPEARANCE / 外观</span>
          <h3>选一个你的颜色</h3>
          <div class="accent-grid">
            <button
              v-for="item in ACCENTS"
              :key="item.id"
              class="accent-option"
              :class="{ active: store.settings.accent === item.id }"
              type="button"
              :aria-pressed="store.settings.accent === item.id"
              @click="store.setAccent(item.id)"
            >
              <span class="accent-dot" :style="{ background: item.light }"></span>
              <span>{{ item.label }}</span>
              <AppIcon v-if="store.settings.accent === item.id" name="check" :size="15" />
            </button>
          </div>
          <div class="theme-row">
            <div>
              <strong>主题模式</strong>
              <small>当前：{{ store.settings.theme === 'dark' ? '深色' : '浅色' }}</small>
            </div>
            <button class="btn btn-soft btn-sm" type="button" @click="store.toggleTheme()">
              <AppIcon :name="store.settings.theme === 'dark' ? 'sun' : 'moon'" :size="15" />
              切换
            </button>
          </div>
        </section>

        <section class="form-card tips-card glass" v-reveal="140">
          <span class="eyebrow">TIPS / 小提示</span>
          <ul>
            <li>所有修改只保存在当前浏览器，刷新后依然在。</li>
            <li>想让访客看到新内容，记得导出 seed.json 并重新构建。</li>
            <li>头像建议使用 1:1 的图片，显示效果最好。</li>
          </ul>
        </section>
      </aside>
    </div>

    <div class="save-bar glass" :class="{ dirty }">
      <div class="save-state">
        <span class="dot" :class="{ 'dot-pulse': dirty }"></span>
        {{ dirty ? '有未保存的修改' : '所有修改已保存' }}
      </div>
      <div class="save-actions">
        <button class="btn btn-ghost btn-sm" type="button" :disabled="!dirty || saving" @click="resetForm">
          还原
        </button>
        <button class="btn btn-primary btn-sm" type="submit" :disabled="!dirty || saving">
          <AppIcon name="save" :size="15" />
          {{ saving ? '保存中…' : '保存修改' }}
        </button>
      </div>
    </div>
  </form>
</template>

<style scoped>
.editor-grid {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 300px;
  gap: 1.25rem;
  align-items: start;
}

.editor-main,
.editor-side {
  display: flex;
  flex-direction: column;
  gap: 1.25rem;
  min-width: 0;
}

.editor-side {
  position: sticky;
  top: 1.5rem;
}

.form-card {
  display: flex;
  flex-direction: column;
  gap: 1.1rem;
  padding: 1.5rem;
  border-radius: 26px;
}

.card-head h3 {
  margin-top: 0.55rem;
  font-family: var(--font-display);
  font-size: 1.35rem;
  font-weight: 750;
  letter-spacing: -0.03em;
  line-height: 1.25;
}

.card-head p {
  margin-top: 0.35rem;
  color: var(--muted);
  font-size: 0.86rem;
  line-height: 1.65;
}

.field-grid.two {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.avatar-editor {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.avatar-preview {
  display: grid;
  place-items: center;
  width: 88px;
  height: 88px;
  flex: none;
  border-radius: 24px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-display);
  font-size: 2rem;
  font-weight: 800;
  overflow: hidden;
  box-shadow: 0 14px 30px -14px color-mix(in srgb, var(--accent-2) 80%, transparent);
}

.avatar-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.avatar-controls {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
  min-width: 0;
  flex: 1;
}

.avatar-buttons {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.repeat-list {
  display: flex;
  flex-direction: column;
  gap: 0.6rem;
}

.repeat-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.5rem;
}

.row-label {
  flex: 0 0 120px;
  min-width: 0;
}

.row-grow {
  flex: 1 1 180px;
  min-width: 0;
}

.row-year {
  flex: 0 0 84px;
}

.row-title {
  flex: 0 0 150px;
}

.row-remove {
  flex: none;
  color: var(--muted);
}

.row-remove:hover {
  color: var(--danger);
  border-color: var(--danger);
}

.row-error {
  flex-basis: 100%;
  padding-left: 0.15rem;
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

.preview-card {
  gap: 0.9rem;
}

.mini-preview {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.mini-avatar {
  display: grid;
  place-items: center;
  width: 48px;
  height: 48px;
  flex: none;
  border-radius: 16px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-display);
  font-size: 1.25rem;
  font-weight: 800;
  overflow: hidden;
}

.mini-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.mini-copy {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
}

.mini-copy strong {
  font-size: 0.88rem;
  font-weight: 700;
  line-height: 1.4;
}

.mini-copy span {
  color: var(--muted);
  font-size: 0.74rem;
  line-height: 1.5;
}

.mini-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.appearance-card h3 {
  font-family: var(--font-display);
  font-size: 1.1rem;
  font-weight: 750;
  letter-spacing: -0.02em;
}

.accent-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.5rem;
}

.accent-option {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.55rem 0.7rem;
  border: 1px solid var(--line);
  border-radius: 14px;
  background: var(--glass);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 650;
  text-align: left;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease, background-color 0.2s ease;
}

.accent-option:hover {
  transform: translateY(-2px);
  border-color: var(--line-strong);
  color: var(--ink);
}

.accent-option.active {
  border-color: var(--accent);
  background: var(--accent-soft);
  color: var(--ink);
}

.accent-option > svg {
  margin-left: auto;
  color: var(--accent);
}

.accent-dot {
  width: 16px;
  height: 16px;
  flex: none;
  border-radius: 50%;
  box-shadow: 0 0 0 2px var(--surface), 0 0 0 3px color-mix(in srgb, currentColor 20%, transparent);
}

.theme-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding-top: 0.9rem;
  border-top: 1px solid var(--line);
}

.theme-row strong {
  display: block;
  font-size: 0.84rem;
  font-weight: 700;
}

.theme-row small {
  display: block;
  margin-top: 0.1rem;
  color: var(--muted);
  font-size: 0.72rem;
}

.tips-card ul {
  display: flex;
  flex-direction: column;
  gap: 0.55rem;
}

.tips-card li {
  position: relative;
  padding-left: 1rem;
  color: var(--muted);
  font-size: 0.8rem;
  line-height: 1.7;
}

.tips-card li::before {
  content: '';
  position: absolute;
  top: 0.6rem;
  left: 0;
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--accent);
}

.save-bar {
  position: sticky;
  bottom: 1rem;
  z-index: 20;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.25rem;
  padding: 0.7rem 0.8rem 0.7rem 1.2rem;
  border-radius: 999px;
  background: var(--glass-strong);
  box-shadow: var(--shadow-md);
}

.save-bar.dirty {
  border-color: color-mix(in srgb, var(--accent) 55%, var(--glass-border));
}

.save-state {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.8rem;
  font-weight: 650;
}

.save-state .dot {
  background: var(--muted);
}

.save-state .dot.dot-pulse {
  background: var(--accent);
  box-shadow: 0 0 10px var(--accent);
}

.save-actions {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

@media (max-width: 1080px) {
  .editor-grid {
    grid-template-columns: 1fr;
  }

  .editor-side {
    position: static;
    display: grid;
    grid-template-columns: 1fr 1fr;
    align-items: start;
  }

  .tips-card {
    grid-column: 1 / -1;
  }
}

@media (max-width: 640px) {
  .field-grid.two,
  .editor-side {
    grid-template-columns: 1fr;
  }

  .avatar-editor {
    flex-direction: column;
    align-items: flex-start;
  }

  .avatar-controls {
    width: 100%;
  }

  .row-label,
  .row-year,
  .row-title {
    flex: 1 1 100%;
  }

  .save-bar {
    border-radius: 24px;
    flex-wrap: wrap;
    padding: 0.75rem 0.9rem;
  }

  .save-actions {
    width: 100%;
  }

  .save-actions .btn {
    flex: 1;
  }
}
</style>
