import type { AccentId, CoverId, ProjectStatus } from '@/types'

export interface AccentOption {
  id: AccentId
  label: string
  light: string
  lightContrast: string
  softLight: string
  dark: string
  darkContrast: string
  softDark: string
}

export const ACCENTS: AccentOption[] = [
  {
    id: 'orange',
    label: '薄荷',
    light: '#00b8a9',
    lightContrast: '#f2fffc',
    softLight: '#d4f6f1',
    dark: '#2ee6c8',
    darkContrast: '#04211d',
    softDark: '#0d2f2b',
  },
  {
    id: 'cobalt',
    label: '电光蓝',
    light: '#4d6bfe',
    lightContrast: '#f6f7ff',
    softLight: '#e0e6ff',
    dark: '#7c96ff',
    darkContrast: '#070b24',
    softDark: '#161d45',
  },
  {
    id: 'forest',
    label: '青柠',
    light: '#4f9a1c',
    lightContrast: '#f8ffe9',
    softLight: '#e6f6d0',
    dark: '#a3e635',
    darkContrast: '#10200a',
    softDark: '#1e2f12',
  },
  {
    id: 'rose',
    label: '珊瑚粉',
    light: '#ef4f7a',
    lightContrast: '#fff5f7',
    softLight: '#ffe0e8',
    dark: '#ff7a9c',
    darkContrast: '#260812',
    softDark: '#3a1422',
  },
]

export interface CoverOption {
  id: CoverId
  label: string
  bg: string
  bg2: string
  fg: string
  accent: string
}

export const COVERS: CoverOption[] = [
  { id: 'signal', label: '极光', bg: '#00c2b2', bg2: '#3f7cff', fg: '#ffffff', accent: '#c8f56a' },
  { id: 'cobalt', label: '星云', bg: '#4d6bfe', bg2: '#9b5cff', fg: '#ffffff', accent: '#7cf5d5' },
  { id: 'forest', label: '青柠', bg: '#0ea5a0', bg2: '#65c466', fg: '#ffffff', accent: '#f7f0a0' },
  { id: 'rose', label: '晚霞', bg: '#ff6b9d', bg2: '#ff9a5c', fg: '#ffffff', accent: '#fff0a8' },
  { id: 'sun', label: '柠檬', bg: '#f7d65a', bg2: '#ff9f43', fg: '#1b1630', accent: '#4d6bfe' },
  { id: 'mono', label: '午夜', bg: '#141b3c', bg2: '#3a2a6b', fg: '#f2f6ff', accent: '#2ee6c8' },
]

export const PROJECT_STATUSES: ProjectStatus[] = ['已上线', '进行中', '概念', '已归档']

export function getAccent(id: AccentId): AccentOption {
  return ACCENTS.find((item) => item.id === id) ?? ACCENTS[0]
}

export function getCover(id: CoverId): CoverOption {
  return COVERS.find((item) => item.id === id) ?? COVERS[0]
}
