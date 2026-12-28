import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { AccentId, Note, Profile, Project, SeedData, Settings, ThemeMode } from '@/types'
import {
  dbDelete,
  dbGet,
  dbGetAll,
  dbGetSettings,
  dbPut,
  dbReplaceAll,
  isIndexedDbAvailable,
} from '@/db'
import {
  createId,
  fetchPublishedSeed,
  fetchRemoteSeed,
  normalizeNote,
  normalizeProfile,
  normalizeProject,
  normalizeSeed,
  sortNotes,
  sortProjects,
} from '@/db/seed'
import { getAccent } from '@/config/theme'
import { downloadJson } from '@/utils/download'
import { fileStamp } from '@/utils/format'
import { countWords } from '@/utils/markdown'
import { useToast } from '@/composables/useToast'

const DEFAULT_SETTINGS: Settings = {
  key: 'settings',
  theme: 'light',
  accent: 'orange',
  onboarded: false,
  seedVersion: '',
  dismissedSeedVersion: null,
}

export const useSiteStore = defineStore('site', () => {
  const toast = useToast()

  const ready = ref(false)
  const fatalError = ref('')
  const profile = ref<Profile | null>(null)
  const projects = ref<Project[]>([])
  const notes = ref<Note[]>([])
  const settings = ref<Settings>({ ...DEFAULT_SETTINGS })
  const updateAvailable = ref<SeedData | null>(null)

  const displayName = computed(() => profile.value?.name.trim() || '你的名字')
  const siteName = computed(() => profile.value?.siteName.trim() || '一角')
  const sortedProjects = computed(() => sortProjects(projects.value))
  const featuredProjects = computed(() => {
    const featured = sortedProjects.value.filter((item) => item.featured)
    const rest = sortedProjects.value.filter((item) => !item.featured)
    return [...featured, ...rest].slice(0, 3)
  })
  const sortedNotes = computed(() => sortNotes(notes.value))
  const publishedNotes = computed(() => sortedNotes.value.filter((item) => item.status === 'published'))
  const draftNotes = computed(() => sortedNotes.value.filter((item) => item.status === 'draft'))
  const allTags = computed(() => {
    const tags = new Set<string>()
    sortedProjects.value.forEach((item) => item.tags.forEach((tag) => tags.add(tag)))
    publishedNotes.value.forEach((item) => item.tags.forEach((tag) => tags.add(tag)))
    return [...tags]
  })
  const totalWords = computed(() =>
    publishedNotes.value.reduce((sum, item) => sum + countWords(item.content), 0),
  )
  const showOnboarding = computed(
    () => ready.value && !fatalError.value && !settings.value.onboarded,
  )

  function applyAppearance(): void {
    const root = document.documentElement
    const dark = settings.value.theme === 'dark'
    const accent = getAccent(settings.value.accent)
    root.dataset.theme = settings.value.theme
    root.style.setProperty('--accent', dark ? accent.dark : accent.light)
    root.style.setProperty('--accent-contrast', dark ? accent.darkContrast : accent.lightContrast)
    root.style.setProperty('--accent-soft', dark ? accent.softDark : accent.softLight)
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', dark ? '#070b18' : '#eef4ff')
  }

  async function persistSettings(): Promise<void> {
    await dbPut('settings', settings.value, 'settings')
  }

  async function applySeedInternal(
    seed: SeedData,
    options: { onboarded: boolean; seedVersion: string; resetDismissed?: boolean },
  ): Promise<void> {
    const normalized = normalizeSeed(seed)
    await dbReplaceAll({
      profile: normalized.profile,
      projects: normalized.projects,
      notes: normalized.notes,
    })
    profile.value = normalized.profile
    projects.value = sortProjects(normalized.projects)
    notes.value = sortNotes(normalized.notes)
    settings.value = {
      ...settings.value,
      seedVersion: options.seedVersion,
      onboarded: options.onboarded,
      dismissedSeedVersion: options.resetDismissed ? null : settings.value.dismissedSeedVersion,
    }
    await persistSettings()
  }

  async function init(): Promise<void> {
    if (ready.value) return
    if (!isIndexedDbAvailable()) {
      fatalError.value = '当前浏览器无法使用 IndexedDB，请更换现代浏览器或关闭无痕模式后重试。'
      ready.value = true
      return
    }
    try {
      const [savedProfile, savedProjects, savedNotes, savedSettings] = await Promise.all([
        dbGet<Profile>('profile', 'profile'),
        dbGetAll<Project>('projects'),
        dbGetAll<Note>('notes'),
        dbGetSettings(),
      ])

      if (savedProfile) {
        profile.value = normalizeProfile(savedProfile)
        projects.value = sortProjects(savedProjects.map((item, index) => normalizeProject(item, index)))
        notes.value = sortNotes(savedNotes.map((item, index) => normalizeNote(item, index)))
        settings.value = {
          ...DEFAULT_SETTINGS,
          ...(savedSettings ?? {}),
          key: 'settings',
          onboarded: savedSettings?.onboarded ?? Boolean(savedProfile.name?.trim()),
        }
        if (!savedSettings) await persistSettings()
      } else {
        const seed = await fetchPublishedSeed()
        settings.value = { ...DEFAULT_SETTINGS }
        await applySeedInternal(seed, {
          onboarded: Boolean(seed.profile.name.trim()),
          seedVersion: seed.generatedAt,
          resetDismissed: true,
        })
      }

      applyAppearance()
      ready.value = true
      void checkForSeedUpdate()
    } catch (error) {
      console.error('[site] 初始化失败', error)
      fatalError.value = `读取本地数据失败：${error instanceof Error ? error.message : String(error)}`
      ready.value = true
    }
  }

  async function checkForSeedUpdate(): Promise<void> {
    const remote = await fetchRemoteSeed()
    if (!remote) return
    const localVersion = settings.value.seedVersion
    const remoteTime = Date.parse(remote.generatedAt)
    const localTime = Date.parse(localVersion)
    const isNewer = !localVersion || Number.isNaN(localTime)
      ? true
      : !Number.isNaN(remoteTime) && remoteTime > localTime
    if (isNewer && remote.generatedAt !== settings.value.dismissedSeedVersion) {
      updateAvailable.value = remote
    }
  }

  async function toggleTheme(): Promise<void> {
    await setTheme(settings.value.theme === 'light' ? 'dark' : 'light')
  }

  async function setTheme(theme: ThemeMode): Promise<void> {
    settings.value = { ...settings.value, theme }
    applyAppearance()
    await persistSettings()
  }

  async function setAccent(accent: AccentId): Promise<void> {
    settings.value = { ...settings.value, accent }
    applyAppearance()
    await persistSettings()
  }

  async function saveSettings(partial: Partial<Omit<Settings, 'key'>>): Promise<void> {
    settings.value = { ...settings.value, ...partial, key: 'settings' }
    applyAppearance()
    await persistSettings()
  }

  async function completeOnboarding(payload: {
    name: string
    role: string
    tagline: string
    email: string
    accent: AccentId
  }): Promise<void> {
    if (!profile.value) return
    const next = normalizeProfile({
      ...profile.value,
      name: payload.name,
      role: payload.role,
      tagline: payload.tagline,
      email: payload.email,
    })
    await dbPut('profile', next, 'profile')
    profile.value = next
    settings.value = { ...settings.value, accent: payload.accent, onboarded: true }
    applyAppearance()
    await persistSettings()
  }

  async function skipOnboarding(): Promise<void> {
    settings.value = { ...settings.value, onboarded: true }
    await persistSettings()
  }

  async function saveProfile(input: Profile): Promise<void> {
    const next = normalizeProfile(input)
    await dbPut('profile', next, 'profile')
    profile.value = next
    toast.success('个人资料已保存')
  }

  async function saveProject(input: Project): Promise<Project> {
    const existing = projects.value.find((item) => item.id === input.id)
    const now = new Date().toISOString()
    const nextOrder = Math.max(0, ...projects.value.map((item) => item.order)) + 1
    const next = normalizeProject({
      ...input,
      id: input.id || createId('p'),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
      order: existing?.order ?? nextOrder,
    })
    await dbPut('projects', next)
    projects.value = sortProjects([...projects.value.filter((item) => item.id !== next.id), next])
    toast.success(existing ? '作品已更新' : '作品已创建')
    return next
  }

  async function deleteProject(id: string): Promise<void> {
    await dbDelete('projects', id)
    projects.value = projects.value.filter((item) => item.id !== id)
    toast.success('作品已删除')
  }

  async function moveProject(id: string, direction: -1 | 1): Promise<void> {
    const list = [...sortedProjects.value]
    const index = list.findIndex((item) => item.id === id)
    const target = index + direction
    if (index < 0 || target < 0 || target >= list.length) return
    ;[list[index], list[target]] = [list[target], list[index]]
    const updated = list.map((item, position) => ({ ...item, order: position + 1 }))
    await Promise.all(updated.map((item) => dbPut('projects', item)))
    projects.value = updated
  }

  async function saveNote(input: Note): Promise<Note> {
    const existing = notes.value.find((item) => item.id === input.id)
    const now = new Date().toISOString()
    const next = normalizeNote({
      ...input,
      id: input.id || createId('n'),
      createdAt: existing?.createdAt ?? now,
      updatedAt: now,
    })
    await dbPut('notes', next)
    notes.value = sortNotes([...notes.value.filter((item) => item.id !== next.id), next])
    toast.success(existing ? '手记已更新' : '手记已创建')
    return next
  }

  async function deleteNote(id: string): Promise<void> {
    await dbDelete('notes', id)
    notes.value = notes.value.filter((item) => item.id !== id)
    toast.success('手记已删除')
  }

  function buildSeed(): SeedData {
    if (!profile.value) throw new Error('站点数据尚未准备好')
    return {
      version: 1,
      generatedAt: new Date().toISOString(),
      profile: profile.value,
      projects: sortedProjects.value,
      notes: sortedNotes.value,
    }
  }

  function exportSeed(): void {
    downloadJson('seed.json', buildSeed())
    toast.success('已导出 seed.json，替换 public/seed.json 后重新构建即可发布')
  }

  function exportBackup(): void {
    downloadJson(`yijiao-backup-${fileStamp()}.json`, buildSeed())
    toast.success('完整备份已下载')
  }

  async function importData(raw: unknown): Promise<void> {
    const seed = normalizeSeed(raw, { strict: true })
    await applySeedInternal(seed, {
      onboarded: true,
      seedVersion: seed.generatedAt,
      resetDismissed: true,
    })
    updateAvailable.value = null
    toast.success('数据已导入，当前浏览器中的内容已更新')
  }

  async function resetToSeed(): Promise<void> {
    const seed = await fetchPublishedSeed()
    await applySeedInternal(seed, {
      onboarded: true,
      seedVersion: seed.generatedAt,
      resetDismissed: true,
    })
    updateAvailable.value = null
    toast.success('已恢复为发布版本')
  }

  async function syncUpdate(): Promise<void> {
    const seed = updateAvailable.value
    if (!seed) return
    await applySeedInternal(seed, {
      onboarded: true,
      seedVersion: seed.generatedAt,
      resetDismissed: true,
    })
    updateAvailable.value = null
    toast.success('已同步到最新发布版本')
  }

  async function dismissUpdate(): Promise<void> {
    const seed = updateAvailable.value
    if (!seed) return
    settings.value = { ...settings.value, dismissedSeedVersion: seed.generatedAt }
    await persistSettings()
    updateAvailable.value = null
  }

  async function getStorageEstimate(): Promise<{ usage: number; quota: number } | null> {
    try {
      if (navigator.storage?.estimate) {
        const estimate = await navigator.storage.estimate()
        return { usage: estimate.usage ?? 0, quota: estimate.quota ?? 0 }
      }
    } catch {
      // 忽略不支持或隐私模式下的异常
    }
    return null
  }

  return {
    ready,
    fatalError,
    profile,
    projects,
    notes,
    settings,
    updateAvailable,
    displayName,
    siteName,
    sortedProjects,
    featuredProjects,
    sortedNotes,
    publishedNotes,
    draftNotes,
    allTags,
    totalWords,
    showOnboarding,
    init,
    checkForSeedUpdate,
    toggleTheme,
    setTheme,
    setAccent,
    saveSettings,
    completeOnboarding,
    skipOnboarding,
    saveProfile,
    saveProject,
    deleteProject,
    moveProject,
    saveNote,
    deleteNote,
    buildSeed,
    exportSeed,
    exportBackup,
    importData,
    resetToSeed,
    syncUpdate,
    dismissUpdate,
    getStorageEstimate,
  }
})
