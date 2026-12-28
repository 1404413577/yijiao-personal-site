<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useSiteStore } from '@/stores/site'
import { formatBytes, formatDateTime } from '@/utils/format'
import { copyText } from '@/utils/download'
import { useToast } from '@/composables/useToast'
import AppIcon from '@/components/AppIcon.vue'
import ParticleField from '@/components/ParticleField.vue'
import ConfirmDialog from '@/components/ConfirmDialog.vue'

const store = useSiteStore()
const toast = useToast()

const storage = ref<{ usage: number; quota: number } | null>(null)
const fileInput = ref<HTMLInputElement | null>(null)
const pendingImport = ref<unknown | null>(null)
const importFileName = ref('')
const importError = ref('')
const resetDialogOpen = ref(false)
const busy = ref(false)

onMounted(async () => {
  storage.value = await store.getStorageEstimate()
})

const seedVersionLabel = computed(() =>
  store.settings.seedVersion ? formatDateTime(store.settings.seedVersion) : '尚未记录',
)

const publishCommands = [
  { label: '替换 public/seed.json 后，重新构建并启动容器', command: 'docker compose up -d --build' },
  { label: '查看容器运行状态', command: 'docker compose ps' },
  { label: '本地开发预览（可选）', command: 'npm install && npm run dev' },
]

async function copyCommand(command: string): Promise<void> {
  const ok = await copyText(command)
  if (ok) toast.success('命令已复制')
  else toast.error('复制失败，请手动选择命令')
}

function pickFile(): void {
  fileInput.value?.click()
}

async function onFileChange(event: Event): Promise<void> {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  input.value = ''
  if (!file) return
  importError.value = ''
  try {
    const text = await file.text()
    let parsed: unknown
    try {
      parsed = JSON.parse(text)
    } catch {
      throw new Error('文件不是有效的 JSON')
    }
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      !('profile' in parsed) ||
      !('projects' in parsed) ||
      !('notes' in parsed)
    ) {
      throw new Error('这不是本站导出的数据文件（缺少 profile / projects / notes）')
    }
    pendingImport.value = parsed
    importFileName.value = file.name
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    importError.value = message
    toast.error(`导入失败：${message}`)
  }
}

async function confirmImport(): Promise<void> {
  if (!pendingImport.value) return
  busy.value = true
  try {
    await store.importData(pendingImport.value)
    pendingImport.value = null
    importFileName.value = ''
    storage.value = await store.getStorageEstimate()
  } catch (error) {
    toast.error(`导入失败：${error instanceof Error ? error.message : String(error)}`)
  } finally {
    busy.value = false
  }
}

async function doReset(): Promise<void> {
  busy.value = true
  try {
    await store.resetToSeed()
    resetDialogOpen.value = false
    storage.value = await store.getStorageEstimate()
  } catch (error) {
    toast.error(`恢复失败：${error instanceof Error ? error.message : String(error)}`)
  } finally {
    busy.value = false
  }
}
</script>

<template>
  <div class="data-panel">
    <section class="data-hero" v-reveal>
      <ParticleField :density="44" :link-distance="110" />
      <div class="hero-glow" aria-hidden="true"></div>
      <div class="hero-copy">
        <span class="eyebrow hero-eyebrow">YOUR DATA / 你的数据</span>
        <h2 class="display">你的数据，<br /><em>只属于你。</em></h2>
        <p>
          这个网站没有后端数据库。所有内容都保存在当前浏览器的 IndexedDB 里，你可以随时把它们带走、备份，或者发布给所有人。
        </p>
      </div>
      <div class="hero-stats">
        <div>
          <span class="mono">STORAGE USED</span>
          <strong>{{ storage ? formatBytes(storage.usage) : '—' }}</strong>
          <small>浏览器本地占用</small>
        </div>
        <div>
          <span class="mono">SEED VERSION</span>
          <strong>{{ seedVersionLabel }}</strong>
          <small>当前发布版本时间</small>
        </div>
        <div>
          <span class="mono">CONTENT</span>
          <strong>{{ store.sortedProjects.length }} 作品 · {{ store.sortedNotes.length }} 手记</strong>
          <small>共 {{ store.allTags.length }} 个标签</small>
        </div>
      </div>
    </section>

    <div class="data-grid">
      <section class="data-card glass" v-reveal>
        <div class="card-icon"><AppIcon name="download" :size="20" /></div>
        <h3>导出 seed.json</h3>
        <p>
          用于发布网站。导出的文件包含个人资料、作品和手记，把它替换到项目的
          <code>public/seed.json</code>，重新构建 Docker 镜像后，所有访客都会看到新内容。
        </p>
        <button class="btn btn-primary" type="button" @click="store.exportSeed()">
          <AppIcon name="download" :size="16" />
          导出 seed.json
        </button>
      </section>

      <section class="data-card glass" v-reveal="60">
        <div class="card-icon"><AppIcon name="shield" :size="20" /></div>
        <h3>下载完整备份</h3>
        <p>
          用于迁移或存档。备份文件与 seed.json 格式相同，可以在另一台电脑或另一个浏览器里通过「导入数据」恢复全部内容。
        </p>
        <button class="btn btn-soft" type="button" @click="store.exportBackup()">
          <AppIcon name="save" :size="16" />
          下载备份文件
        </button>
      </section>

      <section class="data-card glass" v-reveal="120">
        <div class="card-icon"><AppIcon name="upload" :size="20" /></div>
        <h3>导入数据</h3>
        <p>
          从之前导出的 seed.json 或备份文件恢复内容。导入会<strong>覆盖</strong>当前浏览器里的全部内容，但不会改变你的主题和强调色设置。
        </p>
        <input
          ref="fileInput"
          class="sr-only"
          type="file"
          accept="application/json,.json"
          @change="onFileChange"
        />
        <button class="btn btn-soft" type="button" @click="pickFile">
          <AppIcon name="upload" :size="16" />
          选择 JSON 文件
        </button>
        <p v-if="importError" class="form-error">{{ importError }}</p>
      </section>

      <section class="data-card danger-card glass" v-reveal="180">
        <div class="card-icon danger"><AppIcon name="rotate-ccw" :size="20" /></div>
        <h3>恢复为发布版本</h3>
        <p>
          清空当前浏览器里的所有修改，重新读取服务器上的 <code>seed.json</code>。如果你在本地做了很多还没导出的修改，请先下载备份。
        </p>
        <button class="btn btn-ghost" type="button" @click="resetDialogOpen = true">
          <AppIcon name="rotate-ccw" :size="16" />
          恢复为发布版本
        </button>
      </section>
    </div>

    <section class="publish-guide glass" v-reveal>
      <div class="guide-head">
        <span class="eyebrow">PUBLISH / 发布指南</span>
        <h3>把本地修改发布给所有人</h3>
        <p>
          IndexedDB 是按浏览器隔离的，所以你在自己电脑上写的内容，别人打开网站时默认看不到。发布流程只有三步：
        </p>
      </div>

      <ol class="guide-steps">
        <li>
          <span class="guide-num">01</span>
          <div>
            <strong>导出 seed.json</strong>
            <p>点击上方「导出 seed.json」，浏览器会下载一个包含当前全部内容的 JSON 文件。</p>
          </div>
        </li>
        <li>
          <span class="guide-num">02</span>
          <div>
            <strong>替换项目里的 public/seed.json</strong>
            <p>用刚下载的文件覆盖项目目录中的 <code>public/seed.json</code>。这个文件会随镜像一起打包。</p>
          </div>
        </li>
        <li>
          <span class="guide-num">03</span>
          <div>
            <strong>重新构建并启动容器</strong>
            <p>
              在项目目录运行下面的命令。已经访问过旧版本的访客会在页面顶部看到「站点有新的发布版本」，点击即可同步。
            </p>
          </div>
        </li>
      </ol>

      <div class="command-list">
        <div v-for="item in publishCommands" :key="item.command" class="command-row">
          <div class="command-copy">
            <span>{{ item.label }}</span>
            <code>{{ item.command }}</code>
          </div>
          <button
            class="icon-btn icon-btn-sm"
            type="button"
            aria-label="复制命令"
            title="复制命令"
            @click="copyCommand(item.command)"
          >
            <AppIcon name="copy" :size="15" />
          </button>
        </div>
      </div>
    </section>

    <section class="how-card glass" v-reveal>
      <div>
        <span class="eyebrow how-eyebrow">HOW IT WORKS / 它是如何工作的</span>
        <h3 class="display">本地优先，<br />但不止于本地。</h3>
      </div>
      <div class="how-points">
        <div>
          <span class="how-num">01</span>
          <strong>IndexedDB 保存一切</strong>
          <p>个人资料、作品、手记和设置都存在浏览器的对象仓库里，刷新和重启浏览器都不会丢失。</p>
        </div>
        <div>
          <span class="how-num">02</span>
          <strong>seed.json 是发布快照</strong>
          <p>
            访客第一次打开网站时，浏览器会读取 seed.json 并写入自己的 IndexedDB。之后所有浏览都不再依赖服务器数据。
          </p>
        </div>
        <div>
          <span class="how-num">03</span>
          <strong>Docker 只负责托管静态文件</strong>
          <p>Vue 构建产物由 Nginx 提供，没有后端进程，也没有数据库服务，部署和迁移都很轻。</p>
        </div>
      </div>
    </section>

    <ConfirmDialog
      :open="Boolean(pendingImport)"
      title="导入并覆盖当前内容？"
      :message="`即将从「${importFileName}」导入数据。当前浏览器里的个人资料、作品和手记会被全部替换，此操作无法撤销。`"
      confirm-text="导入并覆盖"
      tone="danger"
      :busy="busy"
      @cancel="pendingImport = null"
      @confirm="confirmImport"
    />

    <ConfirmDialog
      :open="resetDialogOpen"
      title="恢复为发布版本？"
      message="当前浏览器里的所有修改都会被清空，并重新读取服务器上的 seed.json。建议先下载一份完整备份。"
      confirm-text="恢复为发布版本"
      tone="danger"
      :busy="busy"
      @cancel="resetDialogOpen = false"
      @confirm="doReset"
    />
  </div>
</template>

<style scoped>
.data-hero {
  position: relative;
  display: grid;
  grid-template-columns: minmax(0, 1.1fr) minmax(0, 0.9fr);
  gap: 2rem;
  align-items: center;
  padding: clamp(1.6rem, 3.5vw, 2.6rem);
  border-radius: 30px;
  background: linear-gradient(150deg, #062b3f 0%, #0d2a6b 48%, #3a1f7a 100%);
  color: #f2f6ff;
  overflow: hidden;
  isolation: isolate;
  box-shadow: var(--shadow-md);
}

.hero-glow {
  position: absolute;
  top: -140px;
  right: -100px;
  z-index: -1;
  width: 380px;
  height: 380px;
  border-radius: 50%;
  background: #2ee6c8;
  filter: blur(110px);
  opacity: 0.45;
}

.hero-copy,
.hero-stats {
  position: relative;
  z-index: 1;
}

.hero-eyebrow {
  color: rgba(226, 236, 255, 0.72);
}

.hero-copy h2 {
  margin-top: 0.8rem;
  font-size: clamp(2rem, 4vw, 3.1rem);
  color: #f2f6ff;
}

.hero-copy h2 em {
  background: linear-gradient(115deg, #2ee6c8, #7c96ff 55%, #c39bff);
  -webkit-background-clip: text;
  background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
}

.hero-copy p {
  margin-top: 0.9rem;
  max-width: 52ch;
  color: rgba(226, 236, 255, 0.76);
  font-size: 0.92rem;
  line-height: 1.8;
}

.hero-stats {
  display: flex;
  flex-direction: column;
  gap: 0.85rem;
  padding: 1.2rem;
  border: 1px solid rgba(255, 255, 255, 0.18);
  border-radius: 22px;
  background: rgba(255, 255, 255, 0.08);
  backdrop-filter: blur(14px);
  -webkit-backdrop-filter: blur(14px);
}

.hero-stats > div {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding-bottom: 0.8rem;
  border-bottom: 1px solid rgba(255, 255, 255, 0.14);
}

.hero-stats > div:last-child {
  padding-bottom: 0;
  border-bottom: 0;
}

.hero-stats .mono {
  color: rgba(226, 236, 255, 0.6);
  font-size: 0.62rem;
}

.hero-stats strong {
  font-family: var(--font-display);
  font-size: 1.18rem;
  font-weight: 750;
  letter-spacing: -0.02em;
  line-height: 1.35;
}

.hero-stats small {
  color: rgba(226, 236, 255, 0.62);
  font-size: 0.74rem;
}

.data-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1.1rem;
  margin-top: 1.1rem;
}

.data-card {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 0.65rem;
  padding: 1.5rem;
  border-radius: 26px;
}

.danger-card {
  border-color: color-mix(in srgb, var(--danger) 32%, var(--glass-border));
}

.card-icon {
  display: grid;
  place-items: center;
  width: 46px;
  height: 46px;
  border-radius: 15px;
  background: var(--accent-soft);
  color: var(--ink);
}

.card-icon.danger {
  background: var(--danger-soft);
  color: var(--danger);
}

.data-card h3 {
  font-family: var(--font-display);
  font-size: 1.2rem;
  font-weight: 750;
  letter-spacing: -0.025em;
}

.data-card p {
  color: var(--muted);
  font-size: 0.88rem;
  line-height: 1.8;
}

.data-card p strong {
  color: var(--ink);
  font-weight: 700;
}

.data-card code,
.guide-steps code {
  padding: 0.12em 0.4em;
  border: 1px solid var(--line);
  border-radius: 7px;
  background: var(--surface-2);
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.82em;
}

.data-card .btn {
  margin-top: auto;
}

.publish-guide {
  display: flex;
  flex-direction: column;
  gap: 1.4rem;
  margin-top: 1.1rem;
  padding: clamp(1.4rem, 3vw, 2rem);
  border-radius: 28px;
}

.guide-head h3 {
  margin-top: 0.55rem;
  font-family: var(--font-display);
  font-size: 1.5rem;
  font-weight: 750;
  letter-spacing: -0.03em;
}

.guide-head p {
  margin-top: 0.45rem;
  max-width: 62ch;
  color: var(--muted);
  font-size: 0.9rem;
  line-height: 1.8;
}

.guide-steps {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1rem;
}

.guide-steps li {
  display: flex;
  align-items: flex-start;
  gap: 0.75rem;
  padding: 1.1rem;
  border: 1px solid var(--glass-border);
  border-radius: 20px;
  background: var(--glass);
}

.guide-num {
  display: grid;
  place-items: center;
  width: 32px;
  height: 32px;
  flex: none;
  border-radius: 11px;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
  color: #fff;
  font-family: var(--font-sans);
  font-size: 0.64rem;
  font-weight: 800;
}

.guide-steps strong {
  display: block;
  font-size: 0.88rem;
  font-weight: 700;
}

.guide-steps p {
  margin-top: 0.25rem;
  color: var(--muted);
  font-size: 0.8rem;
  line-height: 1.7;
}

.command-list {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.command-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  padding: 0.75rem 0.8rem 0.75rem 1rem;
  border: 1px solid var(--glass-border);
  border-radius: 16px;
  background: var(--glass);
}

.command-copy {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  min-width: 0;
}

.command-copy span {
  color: var(--muted);
  font-family: var(--font-sans);
  font-size: 0.74rem;
  font-weight: 600;
}

.command-copy code {
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 0.84rem;
  overflow-wrap: anywhere;
}

.how-card {
  display: grid;
  grid-template-columns: minmax(0, 0.8fr) minmax(0, 1.2fr);
  gap: 2rem;
  align-items: start;
  margin-top: 1.1rem;
  padding: clamp(1.4rem, 3vw, 2rem);
  border-radius: 28px;
}

.how-eyebrow {
  color: var(--muted);
}

.how-card h3 {
  margin-top: 0.7rem;
  font-size: clamp(1.5rem, 2.8vw, 2.1rem);
}

.how-points {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.how-points > div {
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  column-gap: 0.75rem;
  row-gap: 0.2rem;
  align-items: center;
}

.how-num {
  display: grid;
  place-items: center;
  width: 30px;
  height: 30px;
  border-radius: 10px;
  background: var(--accent-soft);
  color: var(--ink);
  font-family: var(--font-sans);
  font-size: 0.62rem;
  font-weight: 800;
}

.how-points strong {
  font-size: 0.9rem;
  font-weight: 700;
}

.how-points p {
  grid-column: 2;
  color: var(--muted);
  font-size: 0.84rem;
  line-height: 1.75;
}

@media (max-width: 900px) {
  .data-hero,
  .how-card {
    grid-template-columns: 1fr;
  }

  .guide-steps {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 640px) {
  .data-grid {
    grid-template-columns: 1fr;
  }
}
</style>
