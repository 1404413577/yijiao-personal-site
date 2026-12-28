import DOMPurify from 'dompurify'
import { marked } from 'marked'

export interface Heading {
  id: string
  text: string
  level: 2 | 3
}

export interface RenderedMarkdown {
  html: string
  headings: Heading[]
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{Letter}\p{Number}]+/gu, '-')
    .replace(/^-+|-+$/g, '')
}

export function renderMarkdown(source: string): RenderedMarkdown {
  const rawHtml = marked.parse(source ?? '', { gfm: true, breaks: false, async: false }) as string
  const cleanHtml = DOMPurify.sanitize(rawHtml)
  const container = document.createElement('div')
  container.innerHTML = cleanHtml

  container.querySelectorAll('a').forEach((anchor) => {
    const href = anchor.getAttribute('href') ?? ''
    if (/^https?:\/\//i.test(href)) {
      anchor.setAttribute('target', '_blank')
      anchor.setAttribute('rel', 'noopener noreferrer')
    }
  })

  const headings: Heading[] = []
  const used = new Map<string, number>()
  container.querySelectorAll('h2, h3').forEach((element, index) => {
    const text = element.textContent?.trim() || `第 ${index + 1} 节`
    const base = slugify(text) || `section-${index + 1}`
    const count = used.get(base) ?? 0
    used.set(base, count + 1)
    const id = count === 0 ? base : `${base}-${count + 1}`
    element.id = id
    headings.push({ id, text, level: element.tagName === 'H2' ? 2 : 3 })
  })

  return { html: container.innerHTML, headings }
}

export function stripMarkdown(source: string): string {
  return (source ?? '')
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/^>\s?/gm, '')
    .replace(/^[-*+]\s+/gm, '')
    .replace(/^\d+\.\s+/gm, '')
    .replace(/[*_~]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
}

export function countWords(source: string): number {
  const text = stripMarkdown(source)
  const chinese = text.match(/[\u3400-\u9fff]/g)?.length ?? 0
  const latin = text.replace(/[\u3400-\u9fff]/g, ' ').match(/[A-Za-z0-9]+/g)?.length ?? 0
  return chinese + latin
}

export function readingMinutes(source: string): number {
  return Math.max(1, Math.round(countWords(source) / 300))
}

export function autoExcerpt(source: string, maxLength = 88): string {
  const text = stripMarkdown(source)
  if (text.length <= maxLength) return text
  return `${text.slice(0, maxLength).trimEnd()}…`
}
