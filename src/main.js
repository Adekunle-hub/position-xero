import { mountContent } from './content.js'
import { mountGallery } from './gallery.js'
import { lettering } from './art.js'
import { clamp, smooth as mix, chapters as stops, createScrollControl } from './timeline.js'
import { buildHeadings, buildSignature } from './lettering.js'

const one = (selector) => document.querySelector(selector)
const all = (selector) => [...document.querySelectorAll(selector)]
const stage = one('#stage')
const track = one('#track')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
mountContent()
const drawGallery = mountGallery()
one('.static-word').append(lettering())
const drawHeadings = buildHeadings()
const drawSignature = buildSignature(one('footer'))

function updateEstimate() {
  const [price, leads, rate] = all('#calculator input').map((input) => {
    const n = input.valueAsNumber
    const display = input.id === 'value' ? money(n) : input.id === 'rate' ? n + '%' : String(n)
    input.previousElementSibling.value = display
    input.setAttribute('aria-valuetext', display)
    input.style.setProperty('--progress', ((n - input.min) / (input.max - input.min)) * 100 + '%')
    return n
  })
  const wins = (leads * rate) / 100
  one('#annual').textContent = money(price * wins * 12)
  one('#month').textContent = money(price * wins)
  one('#customers').textContent = wins.toLocaleString('en-US', { maximumFractionDigits: 2 })
}
function money(n) {
  return 'R' + Math.round(n).toLocaleString('en-US')
}
one('#calculator').addEventListener('input', updateEstimate)
updateEstimate()

const toggle = one('#menu')
const drawer = one('#drawer')
function menu(open) {
  document.body.classList.toggle('menu-open', open)
  toggle.setAttribute('aria-expanded', open)
  toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu')
  drawer.inert = !open
  if (open) drawer.querySelector('a').focus({ preventScroll: true })
  else toggle.focus({ preventScroll: true })
}
toggle.addEventListener('click', () => menu(drawer.inert))
one('.veil').onclick = () => menu(false)
drawer.onclick = (e) => {
  if (e.target.closest('a')) menu(false)
}
window.addEventListener('keydown', (e) => {
  if (drawer.inert) return
  if (e.key === 'Escape') menu(false)
  if (e.key === 'Tab') {
    const last = drawer.querySelector('.social a:last-child')
    if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault()
      toggle.focus()
    } else if (e.shiftKey && document.activeElement === toggle) {
      e.preventDefault()
      last.focus()
    }
  }
})

// One unit of the timeline is one screen of native scrolling. Input devices
// keep their normal browser behavior, including keyboard and touch inertia.
let renderer,
  frame = 0,
  height = 0,
  width = 0
let where = 0,
  last = -1,
  time = 0
let x = 0,
  y = 0,
  targetX = 0,
  targetY = 0
const jump = createScrollControl(position, () => height, reduced)
const buttons = stops.map(([name, , position]) => {
  const button = document.createElement('button')
  button.textContent = name
  button.addEventListener('click', () => jump(position))
  one('.chapters').append(button)
  return button
})
one('#explore').onclick = () => jump(0.65)

// Entry and exit are independent, so rapidly reversing scroll also reverses
// the motion without a backlog of queued fades.
const panels = [
  ['intro', -1, 0, 0.07, 0.245],
  ['demand', 0.095, 0.28, 0.97, 1.33],
  ['nearby', 1.42, 1.72, 2.41, 2.75],
  ['gallery', 2.93, 3.19, 9.62, 10.04],
  ['proof', 10.59, 10.99, 12.85, 13.47],
  ['calculator', 13.13, 13.76, 15.34, 15.96],
  ['method', 15.63, 16.02, 18.52, 18.99],
  ['websites', 20.15, 20.86, 21.9, 22.32],
  ['search', 22.1, 22.57, 23.74, 24.37],
  ['cognexa', 24.44, 25.26, 27.45, 27.82],
].map(([name, a, b, c, d]) => ({ el: one('.' + name), a, b, c, d }))
const displays = all('.display')
const chapters = one('.chapters')
const white = one('.white-room')
const fallback = one('.fallback')
const header = one('header')
const lines = all('.proof li')
const steps = all('.steps>div')
const featured = one('#projects')
const cogFrame = one('.frame-end')
const paperTitle = one('.proof p')
const finalNote = one('.method p')
let age = 0,
  nextPaint = 0,
  clock = 0,
  topOfFooter = 0,
  trackTop = 0,
  beforeDraw = 0
function layer(el, amount, lift = 0) {
  const visible = amount > 0.001
  const accessible = amount > 0.44
  el.style.visibility = visible ? 'visible' : 'hidden'
  el.style.opacity = amount
  if (el.inert === accessible) el.inert = !accessible
  if (visible) el.style.translate = '0 ' + (reduced.matches ? 0 : lift) + 'px'
}
function rise(el, amount, dy = 20) {
  el.style.opacity = amount
  el.style.translate = '0 ' + (reduced.matches ? 0 : dy * (1 - amount)) + 'px'
}
function update(p, still) {
  const mobile = width <= 760
  const bright = mix(10.3, 11.04, p) * (1 - mix(18.98, 19.71, p))
  stage.classList.toggle('light', bright > 0.52)
  white.style.clipPath =
    'polygon(0 ' + (117 - 146 * bright) + '%,100% ' + (146 - 146 * bright) + '%,100% 100%,0 100%)'
  white.style.opacity = bright > 0.007 ? 1 : 0
  white.style.backgroundPosition =
    'center,' + -p * 16 + 'px ' + p * 10 + 'px,' + -p * 16 + 'px ' + p * 10 + 'px'
  white.style.setProperty('--offset', p * 21 + 'px')
  const end = mix(24.64, 25.33, p)
  const nav = 1 - mix(24.54, 25.25, p)
  cogFrame.style.opacity = end
  cogFrame.style.setProperty('--draw', mix(24.9, 25.72, p))
  layer(header, nav)
  layer(chapters, mix(0.085, 0.21, p) * nav)
  let active = stops.findLastIndex(([, s]) => p >= s)
  buttons.forEach((b, i) => b.setAttribute('aria-current', String(active === i)))
  panels.forEach(({ el, a, b, c, d }) => {
    const enter = mix(a, b, p),
      exit = mix(c, d, p)
    const opacity = enter * (1 - exit)
    layer(el, opacity, el.classList.contains('intro') ? 0 : 16 * (1 - enter) - 15 * exit)
  })
  if (p >= 2.9 && p < 10.15) {
    drawGallery(p, mobile, still)
    rise(featured, mix(3.18, 3.43, p) * (1 - mix(9.31, 9.71, p)), 18)
  }
  drawHeadings(p, still)
  lines.forEach((line, i) => rise(line, mix(10.6 + i * 0.16, 11.0 + i * 0.16, p)))
  rise(paperTitle, mix(11.09, 11.41, p))
  steps.forEach((step, i) => rise(step, mix(15.61 + i * 0.19, 16.12 + i * 0.19, p)))
  rise(finalNote, mix(16.08, 16.8, p))
  displays.forEach((el, i) => {
    const t = (p - [21.22, 22.53, 24.66][i]) / 1.61
    const offset = still ? 0 : -t * (mobile ? 117 : 81)
    const opacity = clamp(((still ? 0.52 : 0.87) - Math.abs(t)) * 3.6) * (1 - end)
    el.style.opacity = opacity
    el.style.visibility = opacity > 0.001 ? 'visible' : 'hidden'
    el.style.transform = `translate3d(${offset}vw,0,${-14 * t * t}vw) rotateY(${still ? 0 : 18 * t + 19}deg)`
  })
  if (!renderer) {
    fallback.style.setProperty('--intro', 1 - mix(0.015, 0.145, p))
    fallback.style.setProperty('--size', 0.5 - 0.06 * mix(0.25, 1.05, p))
    fallback.style.setProperty('--turn', (still ? 0 : -p * 34) + 'deg')
  }
}

function measure() {
  const old = height
  const prevWidth = width
  width = stage.clientWidth
  height = stage.clientHeight
  if (width > 760 && !drawer.inert) menu(false)
  if (old > 0 && old !== height && prevWidth !== width && scrollY < old * 26.78) {
    window.scrollTo({ top: (height * scrollY) / old, behavior: 'instant' })
  }
  renderer?.resize(width, height)
  trackTop = track.offsetTop
  topOfFooter = one('footer').offsetTop
  where = position()
  last = -1
  nextPaint = 0
  schedule()
}
function position() {
  return Math.max(0, (scrollY - trackTop) / height)
}
function tick(now) {
  frame = 0
  if (document.hidden) return
  const dt = Math.max(0, Math.min(90, now - time))
  const still = reduced.matches
  time = now
  const dest = position()
  if (dest > 27 || where > 27) {
    const start = topOfFooter - (width <= 760 ? 0.21 : 0.23) * height
    const end = topOfFooter + (width <= 760 ? 0.52 : 0.3) * height
    drawSignature(clamp((scrollY - start) / (end - start)), still)
  }
  function follow(a, b, speed) {
    return still || Math.abs(b - a) < 0.0002 || Math.abs(b - a) > 3.4
      ? b
      : a + (b - a) * (1 - Math.exp(-dt / speed))
  }
  where = follow(where, dest, 62)
  x = follow(x, targetX, 180)
  y = follow(y, targetY, 180)
  const p = Math.min(27.82, where)
  if (p !== last) {
    update(p, still)
    last = p
  }
  const moving = where !== dest || x !== targetX || y !== targetY
  const animate = !!renderer && !still && (p < 11.08 || (p > 18.91 && p < 25.25))
  if (renderer && (moving || now >= nextPaint || still || !animate)) {
    const renderAt = still
      ? [0, 0.6, 1.95, 4, 12, 14, 17, 21, 23, 25.5][
          Math.max(
            0,
            panels.findIndex(({ a, d }) => p >= a && p < d)
          )
        ]
      : p
    const elapsed = now - beforeDraw
    // Exclude shader startup and stalled frames from the opening zoom.
    if (beforeDraw) age += Math.min(150, elapsed) * 0.001
    if (p > 0.14 || still) age = 4
    if (animate) clock += Math.min(90, elapsed) * 0.001
    renderer.render(renderAt, still ? 0 : x, still ? 0 : y, still ? 3 : clock, age, still, elapsed)
    beforeDraw = now
    nextPaint = now + (age < 3.5 ? 15 : width < 761 ? 40 : 32)
  }
  if (animate || moving) schedule()
}
function schedule() {
  if (!frame) frame = requestAnimationFrame(tick)
}
function changed() {
  nextPaint = 0
  schedule()
}
window.addEventListener('scroll', changed, { passive: true })
window.addEventListener('resize', measure)
window.addEventListener('pageshow', measure)
document.addEventListener('visibilitychange', changed)
reduced.addEventListener('change', () => {
  targetX = targetY = 0
  measure()
})
window.addEventListener(
  'pointermove',
  (e) => {
    if (e.pointerType !== 'mouse' || reduced.matches || where > 26.6) return
    targetX = e.clientX / width - 0.5
    targetY = 0.5 - e.clientY / height
    changed()
  },
  { passive: true }
)
document.documentElement.addEventListener('pointerleave', () => {
  targetX = targetY = 0
  changed()
})
measure()
update(where, reduced.matches)
document.fonts.ready.then(measure)
new ResizeObserver(measure).observe(one('#details'))
import('./scene.js')
  .then(({ startScene }) => {
    renderer = startScene(one('#scene'), changed)
    if (renderer) measure()
  })
  .catch((err) => console.warn('Using the CSS fallback.', err))
