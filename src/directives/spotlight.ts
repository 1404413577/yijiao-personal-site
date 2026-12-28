import type { Directive } from 'vue'

interface SpotlightOptions {
  tilt?: number
}

interface SpotlightElement extends HTMLElement {
  __spotlightCleanup?: () => void
}

const spotlight: Directive<SpotlightElement, SpotlightOptions | undefined> = {
  mounted(element, binding) {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    if (window.matchMedia('(hover: none)').matches) return

    const tilt = binding.value?.tilt ?? 5

    const handleMove = (event: PointerEvent) => {
      const rect = element.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const x = event.clientX - rect.left
      const y = event.clientY - rect.top
      const px = Math.min(1, Math.max(0, x / rect.width))
      const py = Math.min(1, Math.max(0, y / rect.height))
      element.style.setProperty('--mx', `${(px * 100).toFixed(2)}%`)
      element.style.setProperty('--my', `${(py * 100).toFixed(2)}%`)
      element.style.setProperty('--rx', `${((0.5 - py) * tilt).toFixed(2)}deg`)
      element.style.setProperty('--ry', `${((px - 0.5) * tilt).toFixed(2)}deg`)
      element.style.setProperty('--spot', '1')
    }

    const handleLeave = () => {
      element.style.setProperty('--rx', '0deg')
      element.style.setProperty('--ry', '0deg')
      element.style.setProperty('--spot', '0')
    }

    element.addEventListener('pointermove', handleMove)
    element.addEventListener('pointerleave', handleLeave)
    element.addEventListener('pointercancel', handleLeave)
    element.__spotlightCleanup = () => {
      element.removeEventListener('pointermove', handleMove)
      element.removeEventListener('pointerleave', handleLeave)
      element.removeEventListener('pointercancel', handleLeave)
    }
  },
  unmounted(element) {
    element.__spotlightCleanup?.()
  },
}

export default spotlight
