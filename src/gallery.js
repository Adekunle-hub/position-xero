import { projectAt, clamp, smooth } from './timeline.js'
const projects = [
  [
    'Cognexa',
    'AI systems',
    'Automation + custom builds',
    'Meet our AI company. We bring its experience in automation and search to every project.',
    'automation ai-search custom-ai',
  ],
  [
    'Tiny Homes SA',
    'Online quotes',
    'Configurator + paid search',
    'Buyers can choose a modular home, set the specs and request a price from their phone.',
    'lead-gen e-commerce paid-ads',
  ],
  [
    'Otaku Kulture',
    'Online orders',
    'Store + social demand',
    'A fast mobile storefront for fans of anime, cars and streetwear.',
    'e-commerce paid-ads seo',
  ],
  [
    'Cajee Botes',
    'WhatsApp bookings',
    'Local SEO + booking',
    'Local patients can find orthotic and prosthetic services and book an assessment by WhatsApp.',
    'healthcare local-seo booking',
  ],
  [
    'Vital Socks',
    'Online store',
    'Custom Shopify + SEO',
    'A fit finder uses ankle measurements to help runners, nurses and desk workers choose compression socks.',
    'e-commerce web-design seo',
  ],
  [
    'Austek Engineering',
    'Quote requests',
    'Industrial site + local SEO',
    'Gauteng manufacturers can explore fabrication services and request a quote in one step.',
    'industrial web-design local-seo',
  ],
  [
    'Peak Leads',
    'Booked calls',
    '3D site + SEO',
    'A scroll-led site for South African trades with individual service pages and call booking.',
    'lead-gen web-design seo',
  ],
]

// The screens stay as links in the DOM. Perspective, perspective-origin and
// depth make the adjacent screens recede along the same curved path.
function slide(i) {
  if (i === 0)
    return `<div class="system-preview"><div class="stars"></div>
    <small>AI systems for business</small>
    <strong>AI business<br>automation for <em>South<br>African companies</em></strong>
    <p>Connect the tools you already use. Automate the repetitive tasks and put your customer conversations in one place.</p>
    <span>Start your build</span><span>See how it works</span></div>`
  if (i === 2)
    return `<div class="shop">
    <div class="shop-head"><b>OTAKU<br>KULTURE</b>HOME &nbsp; &nbsp; SHOP &nbsp; &nbsp; OTAKU CLOTHING &nbsp; &nbsp; CONTACT US</div>
    <div class="poster"><div><small>✿ &nbsp; WELCOME TO &nbsp; ✿</small><strong>OTΛKU</strong><b>KULTURE</b><small>One of South Africa’s anime stores</small></div></div>
    <strong>Shop Categories</strong><p>Browse by collection or find your next favourite design</p></div>`
  if (i === 6)
    return `<div class="peak">
    <div class="lights"></div><div><b>02</b>SEO and AI SEO that get you found, then quoted.
    <small>Search visibility for South African trades, from Google to the answers your next customer reads.</small>
    <small>+ &nbsp; Google Maps and local search<br>+ &nbsp; Technical SEO<br>+ &nbsp; AI search visibility</small></div></div>`
  return `<img src="/work/work${i}.webp" alt="" width="1080" height="641">`
}

export function mountGallery() {
  const labels = document.getElementById('projects')
  const orbit = document.querySelector('.orbit')
  projects.forEach(([name, goal, service, copy, tags], i) => {
    const href =
      i === 0
        ? 'https://www.cognexa.co.za/'
        : 'https://www.positionxero.com/work#' + name.toLowerCase().replaceAll(' ', '-')
    labels.insertAdjacentHTML(
      'beforeend',
      `<article inert>
        <div class="metric">${goal}<small>${service}</small></div>
        <h2><a href="${href}">${name}</a></h2>
        <p>${copy}</p>
        <div class="tags">${tags
          .split(' ')
          .map((t) => '<span>' + t + '</span>')
          .join('')}</div>
      </article>`
    )
    orbit.insertAdjacentHTML(
      'beforeend',
      `<a href="${href}" tabindex="-1" class="screen preview-${i}" aria-label="Visit ${name}">${slide(i)}</a>`
    )
  })
  const screens = [...orbit.children]
  const cards = [...labels.children]
  let previous = -1
  return (p, mobile, still) => {
    const index = projectAt(p)
    const current = Math.min(6, Math.max(0, Math.round(index)))
    if (previous !== current) {
      previous = current
      cards.forEach((card, i) => {
        const visible = i === current
        card.inert = !visible
        card.style.opacity = visible ? 1 : 0
        card.style.transform = 'translateY(' + (visible || still ? 0 : i < current ? -16 : 16) + 'px)'
      })
    }
    screens.forEach((screen, i) => {
      const delta = still ? i - current : i - index
      const distance = Math.abs(delta)
      const visible = distance < 1.48
      screen.style.visibility = visible ? 'visible' : 'hidden'
      if (!visible) return
      const a = delta * 0.76
      const span = mobile ? 182 : 75
      const offset = (span * Math.sin(a)) / 0.76
      const depth = -(mobile ? 137 : 89) * (1 - Math.cos(a))
      const lean = still ? 0 : -delta * 39
      const retreat = smooth(9.1, 9.84, p)
      const lift = Math.sin(delta * 2.1) * 3.2
      screen.style.opacity = clamp((1.46 - distance) * 2.2) * (1 - retreat)
      screen.style.transform = `translate3d(${offset}vw,${lift}%,${depth - retreat * 70}vw) rotateY(${lean}deg)`
      screen.style.zIndex = Math.round(100 - distance * 40)
    })
  }
}
