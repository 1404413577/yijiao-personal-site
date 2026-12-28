import bundledSeed from '../../public/seed.json'
import { COVERS, PROJECT_STATUSES } from '@/config/theme'
import type {
  CoverId,
  Note,
  NoteStatus,
  NowItem,
  Profile,
  Project,
  ProjectStatus,
  SeedData,
  SkillGroup,
  SocialLink,
  TimelineItem,
} from '@/types'

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value)

const str = (value: unknown, fallback = ''): string => (typeof value === 'string' ? value : fallback)

const bool = (value: unknown, fallback = false): boolean => (typeof value === 'boolean' ? value : fallback)

const num = (value: unknown, fallback = 0): number =>
  typeof value === 'number' && Number.isFinite(value) ? value : fallback

const strArray = (value: unknown): string[] =>
  Array.isArray(value)
    ? value
        .filter((item): item is string => typeof item === 'string')
        .map((item) => item.trim())
        .filter(Boolean)
    : []

const isoString = (value: unknown, fallback: string): string => {
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) return new Date(value).toISOString()
  return fallback
}

const dateOnly = (value: unknown, fallback: string): string => {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value
  if (typeof value === 'string' && !Number.isNaN(Date.parse(value))) return new Date(value).toISOString().slice(0, 10)
  return fallback
}

export function createId(prefix: string): string {
  const random =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`
  return `${prefix}-${random}`
}

export function todayString(): string {
  const now = new Date()
  const offset = now.getTimezoneOffset() * 60000
  return new Date(now.getTime() - offset).toISOString().slice(0, 10)
}

const baseProfile = bundledSeed.profile as unknown as Profile

export function normalizeProfile(raw: unknown): Profile {
  const source = isRecord(raw) ? raw : {}
  const socialsSource = Array.isArray(source.socials) ? source.socials : baseProfile.socials
  const nowSource = Array.isArray(source.now) ? source.now : baseProfile.now
  const skillsSource = Array.isArray(source.skills) ? source.skills : baseProfile.skills
  const timelineSource = Array.isArray(source.timeline) ? source.timeline : baseProfile.timeline

  const socials: SocialLink[] = socialsSource
    .filter(isRecord)
    .map((item) => ({ label: str(item.label).trim(), url: str(item.url).trim() }))
    .filter((item) => item.label && item.url)

  const now: NowItem[] = nowSource
    .filter(isRecord)
    .map((item) => ({ label: str(item.label).trim(), text: str(item.text).trim() }))
    .filter((item) => item.label && item.text)

  const skills: SkillGroup[] = skillsSource
    .filter(isRecord)
    .map((item) => ({ group: str(item.group).trim(), items: strArray(item.items) }))
    .filter((item) => item.group && item.items.length > 0)

  const timeline: TimelineItem[] = timelineSource
    .filter(isRecord)
    .map((item) => ({
      year: str(item.year).trim(),
      title: str(item.title).trim(),
      description: str(item.description).trim(),
    }))
    .filter((item) => item.year && item.title)

  return {
    siteName: str(source.siteName, baseProfile.siteName).trim() || '一角',
    name: str(source.name, baseProfile.name).trim(),
    role: str(source.role, baseProfile.role).trim(),
    tagline: str(source.tagline, baseProfile.tagline).trim(),
    intro: str(source.intro, baseProfile.intro).trim(),
    bio: str(source.bio, baseProfile.bio).trim(),
    location: str(source.location, baseProfile.location).trim(),
    email: str(source.email, baseProfile.email).trim(),
    availability: str(source.availability, baseProfile.availability).trim(),
    avatar: str(source.avatar, baseProfile.avatar).trim(),
    socials,
    now,
    skills,
    timeline,
    quote: str(source.quote, baseProfile.quote).trim(),
  }
}

export function normalizeProject(raw: unknown, index = 0): Project {
  const source = isRecord(raw) ? raw : {}
  const now = new Date().toISOString()
  const cover = COVERS.some((item) => item.id === source.cover) ? (source.cover as CoverId) : 'signal'
  const status = PROJECT_STATUSES.includes(source.status as ProjectStatus)
    ? (source.status as ProjectStatus)
    : '进行中'
  const yearValue = typeof source.year === 'number' ? String(source.year) : str(source.year)

  return {
    id: str(source.id).trim() || createId('p'),
    title: str(source.title).trim() || '未命名作品',
    summary: str(source.summary).trim(),
    description: str(source.description),
    highlights: strArray(source.highlights),
    tags: strArray(source.tags),
    status,
    year: yearValue.trim() || String(new Date().getFullYear()),
    role: str(source.role).trim(),
    link: str(source.link).trim(),
    repo: str(source.repo).trim(),
    cover,
    featured: bool(source.featured, false),
    order: num(source.order, index + 1),
    createdAt: isoString(source.createdAt, now),
    updatedAt: isoString(source.updatedAt, now),
  }
}

export function normalizeNote(raw: unknown, index = 0): Note {
  const source = isRecord(raw) ? raw : {}
  const now = new Date().toISOString()
  const status: NoteStatus = source.status === 'draft' ? 'draft' : 'published'
  return {
    id: str(source.id).trim() || createId('n'),
    title: str(source.title).trim() || '未命名手记',
    excerpt: str(source.excerpt).trim(),
    content: str(source.content),
    tags: strArray(source.tags),
    date: dateOnly(source.date, todayString()),
    status,
    createdAt: isoString(source.createdAt, now),
    updatedAt: isoString(source.updatedAt, now),
  }
}

export function normalizeSeed(raw: unknown, options: { strict?: boolean } = {}): SeedData {
  if (!isRecord(raw)) throw new Error('数据格式不正确：根节点应该是一个对象')
  if (options.strict) {
    if (!isRecord(raw.profile)) throw new Error('数据格式不正确：缺少 profile')
    if (!Array.isArray(raw.projects)) throw new Error('数据格式不正确：缺少 projects 数组')
    if (!Array.isArray(raw.notes)) throw new Error('数据格式不正确：缺少 notes 数组')
  }
  const profile = normalizeProfile(raw.profile)
  const projects = (Array.isArray(raw.projects) ? raw.projects : [])
    .filter(isRecord)
    .map((item, index) => normalizeProject(item, index))
  const notes = (Array.isArray(raw.notes) ? raw.notes : [])
    .filter(isRecord)
    .map((item, index) => normalizeNote(item, index))
  const generatedAt = isoString(raw.generatedAt, new Date().toISOString())
  return { version: 1, generatedAt, profile, projects, notes }
}

export function sortProjects(list: Project[]): Project[] {
  return [...list].sort((a, b) => a.order - b.order || a.createdAt.localeCompare(b.createdAt))
}

export function sortNotes(list: Note[]): Note[] {
  return [...list].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
}

export async function fetchRemoteSeed(): Promise<SeedData | null> {
  try {
    const response = await fetch(`${import.meta.env.BASE_URL}seed.json`, { cache: 'no-store' })
    if (!response.ok) return null
    return normalizeSeed(await response.json())
  } catch (error) {
    console.warn('[seed] 无法读取远程 seed.json', error)
    return null
  }
}

export async function fetchPublishedSeed(): Promise<SeedData> {
  const remote = await fetchRemoteSeed()
  if (remote) return remote
  return normalizeSeed(bundledSeed)
}
