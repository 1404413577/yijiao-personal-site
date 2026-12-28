export type ThemeMode = 'light' | 'dark'

export type AccentId = 'orange' | 'cobalt' | 'forest' | 'rose'

export type CoverId = 'signal' | 'cobalt' | 'forest' | 'rose' | 'sun' | 'mono'

export type ProjectStatus = '已上线' | '进行中' | '概念' | '已归档'

export type NoteStatus = 'published' | 'draft'

export interface SocialLink {
  label: string
  url: string
}

export interface NowItem {
  label: string
  text: string
}

export interface SkillGroup {
  group: string
  items: string[]
}

export interface TimelineItem {
  year: string
  title: string
  description: string
}

export interface Profile {
  siteName: string
  name: string
  role: string
  tagline: string
  intro: string
  bio: string
  location: string
  email: string
  availability: string
  avatar: string
  socials: SocialLink[]
  now: NowItem[]
  skills: SkillGroup[]
  timeline: TimelineItem[]
  quote: string
}

export interface Project {
  id: string
  title: string
  summary: string
  description: string
  highlights: string[]
  tags: string[]
  status: ProjectStatus
  year: string
  role: string
  link: string
  repo: string
  cover: CoverId
  featured: boolean
  order: number
  createdAt: string
  updatedAt: string
}

export interface Note {
  id: string
  title: string
  excerpt: string
  content: string
  tags: string[]
  date: string
  status: NoteStatus
  createdAt: string
  updatedAt: string
}

export interface Settings {
  key: 'settings'
  theme: ThemeMode
  accent: AccentId
  onboarded: boolean
  seedVersion: string
  dismissedSeedVersion: string | null
}

export interface SeedData {
  version: number
  generatedAt: string
  profile: Profile
  projects: Project[]
  notes: Note[]
}
