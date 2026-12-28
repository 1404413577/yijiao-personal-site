import { execSync } from 'node:child_process'
import { copyFileSync, mkdirSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const base = process.env.PAGES_BASE || '/yijiao-personal-site/'
const outDir = resolve(root, 'docs')

execSync(`npx vite build --base=${base} --outDir docs`, { cwd: root, stdio: 'inherit' })

const seed = JSON.parse(readFileSync(resolve(root, 'public/seed.json'), 'utf8'))
const routes = ['work', 'notes', 'about', 'studio']

for (const project of seed.projects ?? []) {
  if (project?.id) routes.push(`work/${project.id}`)
}
for (const note of seed.notes ?? []) {
  if (note?.id && note.status !== 'draft') routes.push(`notes/${note.id}`)
}

const indexFile = resolve(outDir, 'index.html')
copyFileSync(indexFile, resolve(outDir, '404.html'))

for (const route of routes) {
  const target = resolve(outDir, route, 'index.html')
  mkdirSync(dirname(target), { recursive: true })
  copyFileSync(indexFile, target)
}

console.log(`\nGitHub Pages 构建完成：docs/（base: ${base}，预生成 ${routes.length} 个路由入口）`)
