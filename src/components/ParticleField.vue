<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue'

const props = withDefaults(
  defineProps<{
    density?: number
    linkDistance?: number
    interactive?: boolean
  }>(),
  { density: 64, linkDistance: 118, interactive: true },
)

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  color: string
  phase: number
}

const canvasRef = ref<HTMLCanvasElement | null>(null)

let ctx: CanvasRenderingContext2D | null = null
let particles: Particle[] = []
let width = 0
let height = 0
let dpr = 1
let raf = 0
let running = false
let visible = true
let reduced = false
let resizeObserver: ResizeObserver | null = null
let intersectionObserver: IntersectionObserver | null = null
let themeObserver: MutationObserver | null = null
let palette: string[] = ['#00b8a9', '#5b7cfa', '#b06bff', '#22c55e']
const mouse = { x: 0, y: 0, active: false }

function readPalette(): void {
  const styles = getComputedStyle(document.documentElement)
  const values = ['--accent', '--accent-2', '--accent-3', '--lime']
    .map((name) => styles.getPropertyValue(name).trim())
    .filter(Boolean)
  if (values.length) palette = values
}

function hexToRgba(hex: string, alpha: number): string {
  const value = hex.replace('#', '')
  const full = value.length === 3 ? value.split('').map((c) => c + c).join('') : value
  const num = Number.parseInt(full, 16)
  if (Number.isNaN(num)) return `rgba(91, 124, 250, ${alpha})`
  const r = (num >> 16) & 255
  const g = (num >> 8) & 255
  const b = num & 255
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

function resize(): void {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  width = Math.max(1, rect.width)
  height = Math.max(1, rect.height)
  dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(width * dpr)
  canvas.height = Math.round(height * dpr)
  ctx = canvas.getContext('2d')
  if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  seed()
}

function seed(): void {
  const count = Math.max(18, Math.round((width * height) / 16000))
  const total = Math.min(props.density, count)
  particles = Array.from({ length: total }, (_, index) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    vx: (Math.random() - 0.5) * 0.28,
    vy: (Math.random() - 0.5) * 0.28,
    r: 1 + Math.random() * 1.9,
    color: palette[index % palette.length],
    phase: Math.random() * Math.PI * 2,
  }))
}

function draw(time: number): void {
  if (!ctx) return
  ctx.clearRect(0, 0, width, height)

  for (const p of particles) {
    if (!reduced) {
      p.x += p.vx + Math.sin(time * 0.0004 + p.phase) * 0.08
      p.y += p.vy + Math.cos(time * 0.00035 + p.phase) * 0.08
    }
    if (p.x < -20) p.x = width + 20
    if (p.x > width + 20) p.x = -20
    if (p.y < -20) p.y = height + 20
    if (p.y > height + 20) p.y = -20

    if (props.interactive && mouse.active && !reduced) {
      const dx = p.x - mouse.x
      const dy = p.y - mouse.y
      const dist = Math.hypot(dx, dy)
      if (dist < 130 && dist > 0.1) {
        const force = (130 - dist) / 130
        p.x += (dx / dist) * force * 0.9
        p.y += (dy / dist) * force * 0.9
      }
    }
  }

  for (let i = 0; i < particles.length; i += 1) {
    const a = particles[i]
    for (let j = i + 1; j < particles.length; j += 1) {
      const b = particles[j]
      const dx = a.x - b.x
      const dy = a.y - b.y
      const dist = Math.hypot(dx, dy)
      if (dist < props.linkDistance) {
        const alpha = (1 - dist / props.linkDistance) * 0.2
        ctx.strokeStyle = hexToRgba(a.color, alpha)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(b.x, b.y)
        ctx.stroke()
      }
    }

    if (props.interactive && mouse.active && !reduced) {
      const dx = a.x - mouse.x
      const dy = a.y - mouse.y
      const dist = Math.hypot(dx, dy)
      if (dist < 170) {
        ctx.strokeStyle = hexToRgba(a.color, (1 - dist / 170) * 0.32)
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(a.x, a.y)
        ctx.lineTo(mouse.x, mouse.y)
        ctx.stroke()
      }
    }

    const pulse = reduced ? 1 : 0.75 + Math.sin(time * 0.0016 + a.phase) * 0.25
    ctx.fillStyle = hexToRgba(a.color, 0.72 * pulse)
    ctx.beginPath()
    ctx.arc(a.x, a.y, a.r * pulse, 0, Math.PI * 2)
    ctx.fill()
  }
}

function loop(time: number): void {
  if (!running) return
  draw(time)
  raf = window.requestAnimationFrame(loop)
}

function start(): void {
  if (running || reduced) return
  running = true
  raf = window.requestAnimationFrame(loop)
}

function stop(): void {
  running = false
  window.cancelAnimationFrame(raf)
}

function onPointerMove(event: PointerEvent): void {
  const canvas = canvasRef.value
  if (!canvas) return
  const rect = canvas.getBoundingClientRect()
  mouse.x = event.clientX - rect.left
  mouse.y = event.clientY - rect.top
  mouse.active = mouse.x >= 0 && mouse.y >= 0 && mouse.x <= rect.width && mouse.y <= rect.height
}

function onPointerLeave(): void {
  mouse.active = false
}

onMounted(() => {
  const canvas = canvasRef.value
  if (!canvas) return
  reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  readPalette()
  resize()

  if (typeof ResizeObserver !== 'undefined') {
    resizeObserver = new ResizeObserver(() => resize())
    resizeObserver.observe(canvas)
  } else {
    window.addEventListener('resize', resize)
  }

  if (typeof IntersectionObserver !== 'undefined') {
    intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? true
        if (visible) start()
        else stop()
      },
      { threshold: 0.02 },
    )
    intersectionObserver.observe(canvas)
  }

  themeObserver = new MutationObserver(() => {
    readPalette()
    particles.forEach((p, index) => {
      p.color = palette[index % palette.length]
    })
  })
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'style'] })

  if (props.interactive) {
    window.addEventListener('pointermove', onPointerMove, { passive: true })
    window.addEventListener('pointerleave', onPointerLeave)
  }

  if (reduced) {
    draw(0)
  } else {
    start()
  }
})

onBeforeUnmount(() => {
  stop()
  resizeObserver?.disconnect()
  intersectionObserver?.disconnect()
  themeObserver?.disconnect()
  window.removeEventListener('resize', resize)
  window.removeEventListener('pointermove', onPointerMove)
  window.removeEventListener('pointerleave', onPointerLeave)
})
</script>

<template>
  <canvas ref="canvasRef" class="particle-field" aria-hidden="true"></canvas>
</template>

<style scoped>
.particle-field {
  position: absolute;
  inset: 0;
  z-index: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}
</style>
