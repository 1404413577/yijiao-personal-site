<script setup lang="ts">
import { computed } from 'vue'
import { useSiteStore } from '@/stores/site'
import { copyText } from '@/utils/download'
import { useToast } from '@/composables/useToast'
import AppIcon from './AppIcon.vue'
import ParticleField from './ParticleField.vue'

const store = useSiteStore()
const toast = useToast()

const email = computed(() => store.profile?.email.trim() ?? '')
const socials = computed(() => store.profile?.socials ?? [])

async function copyEmail(): Promise<void> {
  const ok = await copyText(email.value)
  if (ok) toast.success('邮箱已复制到剪贴板')
  else toast.error('复制失败，请手动选择邮箱地址')
}
</script>

<template>
  <section class="contact-section">
    <div class="container">
      <div class="contact-inner glass" v-reveal>
        <ParticleField :density="46" :link-distance="110" />
        <div class="contact-glow" aria-hidden="true"></div>
        <div class="contact-content">
          <span class="eyebrow">GET IN TOUCH / 联系我</span>
          <h2 class="contact-title display">有想法？<br /><em>一起聊聊。</em></h2>
          <p class="contact-desc">
            无论是合作、交流，还是只想打个招呼，都欢迎写信给我。通常会在两个工作日内回复。
          </p>

          <div class="contact-actions">
            <template v-if="email">
              <a :href="`mailto:${email}`" class="contact-email">
                <span>{{ email }}</span>
                <span class="contact-email-icon"><AppIcon name="arrow-up-right" :size="18" /></span>
              </a>
              <button class="btn btn-ghost btn-sm" type="button" @click="copyEmail">
                <AppIcon name="copy" :size="13" />
                复制邮箱
              </button>
            </template>
            <template v-else>
              <p class="contact-empty">
                还没有填写邮箱。进入编辑台，在「个人资料」里加上你的联系方式，访客就能找到你。
              </p>
              <RouterLink to="/studio?tab=profile" class="btn btn-primary">
                去填写邮箱
                <AppIcon name="arrow-right" :size="14" />
              </RouterLink>
            </template>
          </div>

          <div v-if="socials.length" class="contact-socials">
            <a
              v-for="item in socials"
              :key="item.label"
              :href="item.url"
              :target="item.url.startsWith('mailto:') ? undefined : '_blank'"
              :rel="item.url.startsWith('mailto:') ? undefined : 'noopener noreferrer'"
            >
              {{ item.label }}
              <AppIcon name="arrow-up-right" :size="12" />
            </a>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
.contact-section {
  padding-top: clamp(1.5rem, 4vw, 3rem);
  padding-bottom: clamp(2rem, 5vw, 4rem);
}

.contact-inner {
  position: relative;
  overflow: hidden;
  padding: clamp(3rem, 7vw, 5.5rem) clamp(1.5rem, 5vw, 4rem);
  border-radius: 40px;
  text-align: center;
}

.contact-glow {
  position: absolute;
  inset: auto -10% -55% -10%;
  height: 70%;
  background: radial-gradient(ellipse at 50% 50%, color-mix(in srgb, var(--accent) 34%, transparent), transparent 68%);
  filter: blur(30px);
  pointer-events: none;
}

.contact-content {
  position: relative;
  z-index: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
}

.contact-title {
  margin-top: 1.4rem;
  font-size: clamp(2.6rem, 6.4vw, 5rem);
}

.contact-desc {
  margin-top: 1.4rem;
  max-width: 44ch;
  color: var(--muted);
  font-size: 0.96rem;
  line-height: 1.9;
}

.contact-actions {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.1rem;
  margin-top: 2.2rem;
}

.contact-email {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  max-width: 100%;
  padding: 0.65rem 0.7rem 0.65rem 1.4rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass-strong);
  font-family: var(--font-display);
  font-size: clamp(1.05rem, 2.2vw, 1.5rem);
  font-weight: 750;
  letter-spacing: -0.02em;
  overflow-wrap: anywhere;
  transition: transform 0.25s ease, border-color 0.25s ease, box-shadow 0.25s ease;
}

.contact-email:hover {
  transform: translateY(-2px);
  border-color: var(--accent);
  box-shadow: 0 18px 36px -18px color-mix(in srgb, var(--accent) 70%, transparent);
}

.contact-email-icon {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  flex: none;
  border-radius: 50%;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
}

.contact-empty {
  max-width: 42ch;
  color: var(--muted);
  font-size: 0.92rem;
  line-height: 1.9;
}

.contact-socials {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 0.6rem;
  margin-top: 2.2rem;
}

.contact-socials a {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  padding: 0.45rem 0.9rem;
  border: 1px solid var(--glass-border);
  border-radius: 999px;
  background: var(--glass);
  color: var(--ink-2);
  font-family: var(--font-sans);
  font-size: 0.78rem;
  font-weight: 650;
  transition: color 0.25s ease, gap 0.25s ease, border-color 0.25s ease, transform 0.25s ease;
}

.contact-socials a:hover {
  color: var(--accent);
  border-color: var(--accent);
  gap: 0.55rem;
  transform: translateY(-2px);
}
</style>
