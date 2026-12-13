// Distances are in screens. They stay the same on rotation and with touch input.
export const clamp = (n) => Math.max(0, Math.min(n, 1))
export function smooth(start, end, value) {
  const t = clamp((value - start) / (end - start))
  return t * t * (3 - 2 * t)
}

export const galleryStart = 3.71
export const galleryStep = 0.883
export const projectAt = (p) => (p - galleryStart) / galleryStep

export const chapters = [
  ['Demand', 0.14, 0.63],
  ['Proof', 3.02, galleryStart],
  ['Position zero', 11.48, 12.41],
  ['Calculator', 13.48, 14.51],
  ['Method', 15.86, 17.11],
  ['Services', 19.5, 21.41],
]

// The first two screens move freely. The gallery and the later chapters
// settle on the nearest framed view after wheel or touch input finishes.
const stops = [
  2.45,
  ...Array.from({ length: 7 }, (_, i) => galleryStart + i * galleryStep),
  10.51,
  11.41,
  12.41,
  14.51,
  17.11,
  17.91,
  21.41,
  22.81,
  26.62,
  27.93,
]
export function createScrollControl(getPosition, getHeight, reduced) {
  let pending = 0,
    motion = 0,
    touching = false,
    previous = 0,
    direction = 0
  let lastStop = -1,
    lastManual = -Infinity
  let wheelDirection = 0,
    touchMoved = false
  const interrupt = () => {
    clearTimeout(pending)
    cancelAnimationFrame(motion)
    motion = 0
    wheelDirection = 0
    lastManual = performance.now()
  }
  const go = (value, jump = true) => {
    clearTimeout(pending)
    cancelAnimationFrame(motion)
    const dest = Math.round(value * getHeight())
    const start = scrollY
    const duration = jump
      ? Math.min(1400, 430 + Math.abs(value - getPosition()) * 68)
      : Math.min(835, 400 + Math.abs(value - getPosition()) * 120)
    const t0 = performance.now()
    const run = (now) => {
      const t = reduced.matches ? 1 : clamp((now - t0) / duration)
      const ease = jump ? t * t * (3 - 2 * t) : 1 - (1 - t) ** 3
      window.scrollTo({ top: start + (dest - start) * ease, behavior: 'instant' })
      if (t < 1) motion = requestAnimationFrame(run)
      else {
        motion = 0
        lastStop = stops.indexOf(value)
        lastManual = -Infinity
        previous = getPosition()
      }
    }
    motion = requestAnimationFrame(run)
  }
  function settle() {
    const p = getPosition()
    if (reduced.matches || touching || motion || p < 3.08 || p > 26.79) return
    const nearest = stops.reduce(
      (idx, n, i) => (Math.abs(n - p) < Math.abs(stops[idx] - p) ? i : idx),
      0
    )
    let target = nearest
    // One small follow-up gesture can leave a long section. Don't pull the
    // reader back to the same stop or prevent leaving the pinned sequence.
    if (target === lastStop && Math.abs(stops[target] - p) > 0.035) {
      target += wheelDirection || direction
    }
    if (target >= 0 && target < stops.length && Math.abs(stops[target] - p) > 0.02)
      go(stops[target], false)
  }
  const input = () => {
    interrupt()
    previous = getPosition()
  }
  window.addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey || Math.abs(e.deltaY) < 2 || document.body.classList.contains('menu-open')) return
      input()
      // A passive wheel event can arrive after the compositor has scrolled.
      // Keep its sign, even if the next scroll event reports no displacement.
      wheelDirection = Math.sign(e.deltaY)
    },
    { passive: true }
  )
  window.addEventListener(
    'touchstart',
    () => {
      touching = true
      touchMoved = false
      input()
    },
    { passive: true }
  )
  const release = () => {
    touching = false
    if (touchMoved) pending = setTimeout(settle, 240)
  }
  window.addEventListener('touchend', release, { passive: true })
  window.addEventListener('touchcancel', release, { passive: true })
  window.addEventListener('pointerdown', interrupt, { passive: true })
  window.addEventListener('keydown', (e) => {
    if (
      ['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(e.key) &&
      e.target.tagName !== 'INPUT'
    )
      input()
  })
  window.addEventListener(
    'scroll',
    () => {
      clearTimeout(pending)
      const p = getPosition()
      if (
        !motion &&
        performance.now() - lastManual < 1400 &&
        !document.body.classList.contains('menu-open')
      ) {
        if (Math.abs(p - previous) > 0.001) {
          direction = Math.sign(p - previous)
          if (touching) touchMoved = true
        }
        lastManual = performance.now()
        if (!touching) pending = setTimeout(settle, 230)
      }
      if (!motion && performance.now() - lastManual >= 1400) {
        lastStop = stops.findIndex((stop) => Math.abs(stop - p) < 0.015)
      }
      previous = p
    },
    { passive: true }
  )
  return go
}
