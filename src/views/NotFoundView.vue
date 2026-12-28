<script setup lang="ts">
import AppIcon from '@/components/AppIcon.vue'
import ParticleField from '@/components/ParticleField.vue'
</script>

<template>
  <div class="not-found">
    <div class="not-found-particles">
      <ParticleField :density="56" :link-distance="120" />
    </div>
    <div class="container">
      <div class="not-found-inner glass" v-reveal>
        <span class="not-found-mark" aria-hidden="true">✳</span>
        <span class="eyebrow">ERROR 404 / 走丢了</span>
        <h1 class="display">这个角落<br /><em>还没有被建造。</em></h1>
        <p>你访问的页面不存在，或者已经被移动到别的地方了。不如回到首页，重新逛一逛。</p>
        <div class="not-found-actions">
          <RouterLink to="/" class="btn btn-primary">
            <AppIcon name="arrow-left" :size="14" />
            回到首页
          </RouterLink>
          <RouterLink to="/work" class="link-arrow">
            看看作品
            <AppIcon name="arrow-right" :size="14" />
          </RouterLink>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.not-found {
  position: relative;
  padding: clamp(3rem, 8vw, 6rem) 0;
  overflow: hidden;
}

.not-found-particles {
  position: absolute;
  inset: 0;
  pointer-events: none;
}

.not-found-inner {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 1.2rem;
  max-width: 820px;
  margin-inline: auto;
  padding: clamp(2rem, 5vw, 4rem);
  border-radius: 36px;
}

.not-found-mark {
  display: grid;
  place-items: center;
  width: 52px;
  height: 52px;
  border-radius: 18px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2) 60%, var(--accent-3));
  color: #fff;
  font-size: 1.3rem;
  line-height: 1;
  box-shadow: 0 16px 34px -14px color-mix(in srgb, var(--accent-2) 80%, transparent);
  animation: spin-slow 14s linear infinite;
}

.not-found h1 {
  font-size: clamp(2.4rem, 6vw, 4.8rem);
}

.not-found p {
  max-width: 42ch;
  color: var(--muted);
  font-size: 0.98rem;
  line-height: 1.95;
}

.not-found-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1rem;
  margin-top: 0.6rem;
}
</style>
