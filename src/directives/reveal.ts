import type { Directive } from 'vue'

interface RevealElement extends HTMLElement {
  __revealObserver?: IntersectionObserver
}

const revealDirective: Directive<RevealElement, number | undefined> = {
  mounted(element, binding) {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    element.classList.add('reveal')
    if (typeof binding.value === 'number') {
      element.style.setProperty('--reveal-delay', `${binding.value}ms`)
    }
    if (reduceMotion || typeof IntersectionObserver === 'undefined') {
      element.classList.add('is-visible')
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            element.classList.add('is-visible')
            observer.unobserve(element)
          }
        })
      },
      { threshold: 0.08, rootMargin: '0px 0px -6% 0px' },
    )
    observer.observe(element)
    element.__revealObserver = observer
  },
  unmounted(element) {
    element.__revealObserver?.disconnect()
  },
}

export default revealDirective
