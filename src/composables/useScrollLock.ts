let lockCount = 0

export function lockScroll(): void {
  lockCount += 1
  document.body.classList.add('no-scroll')
}

export function unlockScroll(): void {
  lockCount = Math.max(0, lockCount - 1)
  if (lockCount === 0) document.body.classList.remove('no-scroll')
}
