<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from 'vue'
import { useSiteStore } from '@/stores/site'
import { ACCENTS } from '@/config/theme'
import type { AccentId } from '@/types'
import { lockScroll, unlockScroll } from '@/composables/useScrollLock'
import { useToast } from '@/composables/useToast'
import AppIcon from './AppIcon.vue'
import ParticleField from './ParticleField.vue'

const store = useSiteStore()
const toast = useToast()

const name = ref('')
const role = ref(store.profile?.role || '独立创作者')
const tagline = ref(store.profile?.tagline || '做喜欢的事，把它做好。')
const email = ref('')
const accent = ref<AccentId>(store.settings.accent)
const error = ref('')
const busy = ref(false)
const nameInput = ref<HTMLInputElement | null>(null)

const initial = computed(() => name.value.trim().charAt(0) || '✳')

async function chooseAccent(id: AccentId): Promise<void> {
  accent.value = id
  await store.setAccent(id)
}

async function submit(): Promise<void> {
  if (!name.value.trim()) {
    error.value = '先告诉我怎么称呼你吧'
    nameInput.value?.focus()
    return
  }
  if (email.value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim())) {
    error.value = '邮箱格式看起来不太对，可以留空或稍后再填'
    return
  }
  error.value = ''
  busy.value = true
  try {
    await store.completeOnboarding({
      name: name.value.trim(),
      role: role.value.trim() || '独立创作者',
      tagline: tagline.value.trim() || '做喜欢的事，把它做好。',
      email: email.value.trim(),
      accent: accent.value,
    })
    toast.success(`欢迎，${name.value.trim()}！这里现在是你的了`)
  } catch (err) {
    error.value = `保存失败：${err instanceof Error ? err.message : String(err)}`
  } finally {
    busy.value = false
  }
}

async function skip(): Promise<void> {
  busy.value = true
  try {
    await store.skipOnboarding()
  } finally {
    busy.value = false
  }
}

onMounted(async () => {
  lockScroll()
  await nextTick()
  nameInput.value?.focus()
})

onBeforeUnmount(() => {
  unlockScroll()
})
</script>

<template>
  <Teleport to="body">
    <div class="onboarding" role="dialog" aria-modal="true" aria-labelledby="onboarding-title">
      <div class="onboarding-card glass">
        <aside class="onboarding-aside">
          <ParticleField :density="40" :link-distance="100" />
          <div class="aside-glow" aria-hidden="true"></div>

          <div class="aside-top">
            <span class="aside-mark" aria-hidden="true">✳</span>
            <span class="aside-pill">WELCOME / 欢迎</span>
          </div>

          <div class="aside-copy">
            <p class="aside-script">Hello, you.</p>
            <h2 class="display">这是你的<br /><em>一角。</em></h2>
            <p>没有虚构的人设，也没有千篇一律的模板。告诉我怎么称呼你，这里就会慢慢变成你的样子。</p>
          </div>

          <div class="aside-chips" aria-hidden="true">
            <span class="aside-chip">本地优先</span>
            <span class="aside-chip">玻璃质感</span>
            <span class="aside-chip">粒子与动效</span>
          </div>

          <div class="aside-foot">
            <span class="dot dot-pulse"></span>
            所有内容只保存在当前浏览器
          </div>
        </aside>

        <div class="onboarding-main">
          <div class="main-head">
            <span class="eyebrow">FIRST THINGS FIRST / 先认识一下</span>
            <h1 id="onboarding-title" class="display">怎么称呼你？</h1>
            <p>只需要一分钟。之后可以在「编辑网站」里随时修改，或者补充更多内容。</p>
          </div>

          <form class="onboarding-form" novalidate @submit.prevent="submit">
            <div class="form-grid">
              <label class="form-field">
                <span class="form-label">你的名字 <small>必填</small></span>
                <input
                  ref="nameInput"
                  v-model="name"
                  class="input"
                  :class="{ 'has-error': error && !name.trim() }"
                  type="text"
                  maxlength="24"
                  placeholder="例如：小满"
                  autocomplete="name"
                  @input="error = ''"
                />
              </label>
              <label class="form-field">
                <span class="form-label">身份 / 角色</span>
                <input
                  v-model="role"
                  class="input"
                  type="text"
                  maxlength="30"
                  placeholder="设计师 / 开发者 / 创作者"
                />
              </label>
            </div>

            <label class="form-field">
              <span class="form-label">一句话介绍 <small>会出现在首页</small></span>
              <input
                v-model="tagline"
                class="input"
                type="text"
                maxlength="60"
                placeholder="做喜欢的事，把它做好。"
              />
            </label>

            <label class="form-field">
              <span class="form-label">联系邮箱 <small>选填，之后也可以填</small></span>
              <input
                v-model="email"
                class="input"
                type="email"
                maxlength="80"
                placeholder="hello@example.com"
                autocomplete="email"
              />
            </label>

            <div class="form-field">
              <span class="form-label">选一个你的颜色</span>
              <div class="accent-row" role="group" aria-label="选择强调色">
                <button
                  v-for="item in ACCENTS"
                  :key="item.id"
                  class="accent-swatch"
                  :class="{ active: accent === item.id }"
                  type="button"
                  :style="{ '--swatch': item.light }"
                  :aria-pressed="accent === item.id"
                  :aria-label="item.label"
                  :title="item.label"
                  @click="chooseAccent(item.id)"
                >
                  <AppIcon v-if="accent === item.id" name="check" :size="14" :stroke="2.4" />
                </button>
                <span class="accent-name">{{ ACCENTS.find((item) => item.id === accent)?.label }}</span>
              </div>
            </div>

            <div class="preview-card" aria-live="polite">
              <span class="preview-avatar">{{ initial }}</span>
              <div class="preview-text">
                <strong>你好，我是{{ name.trim() || '你的名字' }}。</strong>
                <span>{{ role.trim() || '独立创作者' }} · {{ tagline.trim() || '做喜欢的事，把它做好。' }}</span>
              </div>
              <span class="preview-badge">实时预览</span>
            </div>

            <p v-if="error" class="form-error" role="alert">{{ error }}</p>

            <div class="form-actions">
              <button class="btn btn-primary btn-lg" type="submit" :disabled="busy">
                {{ busy ? '正在准备…' : '进入我的网站' }}
                <AppIcon name="arrow-right" :size="15" />
              </button>
              <button class="skip-btn" type="button" :disabled="busy" @click="skip">
                先随便看看，稍后再设置
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
.onboarding {
  position: fixed;
  inset: 0;
  z-index: 4000;
  display: grid;
  place-items: center;
  padding: 1.5rem;
  background: var(--bg);
  background-image: radial-gradient(circle at 10% 10%, color-mix(in srgb, var(--accent) 38%, transparent), transparent 40%),
    radial-gradient(circle at 90% 15%, color-mix(in srgb, var(--accent-2) 36%, transparent), transparent 42%),
    radial-gradient(circle at 75% 90%, color-mix(in srgb, var(--accent-3) 34%, transparent), transparent 44%);
  overflow-y: auto;
}

.onboarding-card {
  display: grid;
  grid-template-columns: 0.88fr 1.12fr;
  width: min(100%, 1020px);
  border-radius: 34px;
  background: var(--glass-strong);
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  animation: onboarding-in 0.7s cubic-bezier(0.2, 0.7, 0.2, 1) both;
}

@keyframes onboarding-in {
  from {
    opacity: 0;
    transform: translateY(18px) scale(0.985);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.onboarding-aside {
  position: relative;
  display: flex;
  flex-direction: column;
  gap: 1.6rem;
  padding: 2.2rem 2rem;
  overflow: hidden;
  background: linear-gradient(155deg, #062b3f 0%, #0d2a6b 48%, #3a1f7a 100%);
  color: #f2f6ff;
}

.aside-glow {
  position: absolute;
  inset: -20% -30% auto auto;
  width: 320px;
  height: 320px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(46, 230, 200, 0.55), transparent 68%);
  filter: blur(20px);
  pointer-events: none;
}

.aside-top,
.aside-copy,
.aside-chips,
.aside-foot {
  position: relative;
  z-index: 1;
}

.aside-top {
  display: flex;
  align-items: center;
  gap: 0.7rem;
}

.aside-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 12px;
  background: linear-gradient(135deg, #2ee6c8, #7c96ff 60%, #c39bff);
  color: #06101f;
  font-size: 0.95rem;
  line-height: 1;
  animation: spin-slow 16s linear infinite;
}

.aside-pill {
  padding: 0.3rem 0.7rem;
  border: 1px solid rgba(255, 255, 255, 0.22);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.16em;
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.aside-script {
  margin-bottom: 0.4rem;
  font-family: var(--font-display);
  font-size: 1.05rem;
  font-weight: 700;
  letter-spacing: 0.02em;
  color: #2ee6c8;
}

.aside-copy h2 {
  font-size: clamp(2.3rem, 4vw, 3.2rem);
  color: #f2f6ff;
}

.aside-copy h2 em {
  background: linear-gradient(115deg, #2ee6c8, #7c96ff 55%, #c39bff);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.aside-copy p:last-child {
  margin-top: 1.2rem;
  max-width: 26ch;
  color: rgba(226, 236, 255, 0.78);
  font-size: 0.88rem;
  line-height: 1.95;
}

.aside-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45rem;
  margin-top: auto;
}

.aside-chip {
  padding: 0.32rem 0.7rem;
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.08);
  font-family: var(--font-sans);
  font-size: 0.7rem;
  font-weight: 600;
  color: rgba(242, 246, 255, 0.9);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.aside-foot {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: rgba(226, 236, 255, 0.68);
  font-family: var(--font-sans);
  font-size: 0.7rem;
}

.onboarding-main {
  padding: clamp(1.8rem, 3.6vw, 2.9rem);
}

.main-head h1 {
  margin-top: 0.9rem;
  font-size: clamp(1.9rem, 3.2vw, 2.5rem);
}

.main-head p {
  margin-top: 0.7rem;
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.85;
}

.onboarding-form {
  display: flex;
  flex-direction: column;
  gap: 1.05rem;
  margin-top: 1.6rem;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 0.9rem;
}

.accent-row {
  display: flex;
  align-items: center;
  gap: 0.65rem;
}

.accent-swatch {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 50%;
  background: var(--swatch);
  color: #fff;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}

.accent-swatch:hover {
  transform: translateY(-2px) scale(1.06);
}

.accent-swatch.active {
  box-shadow: 0 0 0 3px var(--surface), 0 0 0 5px var(--swatch);
}

.accent-name {
  margin-left: 0.35rem;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 600;
}

.preview-card {
  display: flex;
  align-items: center;
  gap: 0.8rem;
  padding: 0.8rem 0.95rem;
  border: 1px solid var(--glass-border);
  border-radius: 18px;
  background: var(--glass);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
}

.preview-avatar {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  flex: none;
  border-radius: 14px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-display);
  font-size: 1.15rem;
  font-weight: 800;
  box-shadow: 0 10px 22px -10px color-mix(in srgb, var(--accent-2) 80%, transparent);
}

.preview-text {
  display: flex;
  flex-direction: column;
  gap: 0.15rem;
  min-width: 0;
  flex: 1;
}

.preview-text strong {
  font-size: 0.9rem;
  font-weight: 700;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.preview-text span {
  color: var(--muted);
  font-size: 0.76rem;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.preview-badge {
  flex: none;
  padding: 0.2rem 0.55rem;
  border-radius: 999px;
  background: var(--accent-soft);
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 700;
  letter-spacing: 0.06em;
  color: var(--ink-2);
}

.form-actions {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.8rem;
  margin-top: 0.3rem;
}

.skip-btn {
  padding: 0.2rem 0;
  border: 0;
  border-bottom: 1px solid var(--line-strong);
  background: transparent;
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.76rem;
  transition: color 0.2s ease, border-color 0.2s ease;
}

.skip-btn:hover {
  color: var(--ink);
  border-color: var(--ink);
}

@media (max-width: 820px) {
  .onboarding-card {
    grid-template-columns: 1fr;
    max-width: 560px;
  }

  .onboarding-aside {
    padding: 1.5rem 1.6rem;
    gap: 0.9rem;
  }

  .aside-copy h2 {
    font-size: 2rem;
  }

  .aside-copy p:last-child,
  .aside-chips,
  .aside-foot {
    display: none;
  }

  .aside-script {
    font-size: 0.95rem;
    margin-bottom: 0.1rem;
  }
}

@media (max-width: 520px) {
  .onboarding {
    padding: 0.75rem;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .preview-badge {
    display: none;
  }
}
</style>
