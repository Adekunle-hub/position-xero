import { smooth, clamp } from './timeline.js'

// Keep the glyphs as paths so the construction lines, outlines and fill can
// all share one coordinate system without a separate animation asset.
const letters = [
  'M0 0 H28 L50 32 72 0 H100 L64 50 100 100 H72 L50 68 28 100 H0 L36 50 Z',
  'M105 0 H193 V23 H131 V38 H190 V62 H131 V77 H193 V100 H105Z',
  'M210 0 H296 V61 H267 L296 100 H264 L235 61 V100 H210Z M235 23 V39 H271 V23Z',
  'M312 0 H400 V100 H312Z M337 23 V77 H375 V23Z',
]
export function buildSignature(footer) {
  const target = footer.querySelector('.footer-word')
  const guides =
    [0, 28, 50, 72, 100, 105, 131, 193, 210, 235, 296, 312, 337, 375, 400]
      .map((x) => '<path d="M' + x + ' -360V420"/>')
      .join('') + [0, 23, 38, 50, 62, 77, 100].map((y) => '<path d="M-350 ' + y + ' H580"/>').join('')
  target.innerHTML = `<svg viewBox="0 0 400 100" preserveAspectRatio="none" fill="none">
 <g stroke="currentColor" stroke-width=".7" class="rulers">${guides}
 <circle cx="49" cy="50" r="187" stroke-dasharray="5 4"/></g>
 ${letters.map((path) => `<path d="${path}" class="glyph" pathLength="1" stroke="currentColor" stroke-width=".7" fill="currentColor" fill-rule="evenodd"/>`).join('')}
 </svg>`
  const paths = [...target.querySelectorAll('.glyph')]
  const rulers = target.querySelector('.rulers')
  return (progress, still) => {
    const p = still ? 1 : clamp(progress)
    rulers.style.opacity = 0.42 * smooth(0, 0.23, p) * (1 - smooth(0.58, 0.96, p))
    paths.forEach((path, i) => {
      const stroke = smooth(0.08 + i * 0.12, 0.34 + i * 0.12, p)
      const fill = smooth(0.29 + i * 0.156, 0.46 + i * 0.156, p)
      path.style.strokeDasharray = '1'
      path.style.strokeDashoffset = 1 - stroke
      path.style.fillOpacity = fill
      path.style.opacity = smooth(0, 0.1, stroke)
    })
  }
}

export function buildHeadings() {
  const headings = [...document.querySelectorAll('.paper h2')]
  for (const h of headings) h.dataset.word = h.textContent
  return (p, still) => {
    const phase = [smooth(10.61, 11.44, p), smooth(15.74, 16.78, p)]
    headings.forEach((h, i) => {
      const amount = still ? 1 : phase[i]
      h.style.setProperty('--line', smooth(0, 0.67, amount) * 101 + '%')
      h.style.setProperty('--paint', smooth(0.45, 1, amount) * 101 + '%')
    })
  }
}
