<script setup lang="ts">
import { computed } from 'vue'
import { renderMarkdown } from '@/utils/markdown'

const props = defineProps<{ source: string }>()
const rendered = computed(() => renderMarkdown(props.source))
</script>

<template>
  <div class="prose" v-html="rendered.html"></div>
</template>
