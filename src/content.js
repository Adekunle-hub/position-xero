const origin = 'https://www.positionxero.com'
const site = (path, title, css = '') =>
  `<a class="${css}" href="${path.startsWith('/') ? origin + path : path}">${title}</a>`
const whatsApp =
  'https://wa.me/27662412155?text=Hi%20Position%20Xero%2C%20I%27d%20like%20a%20website%20for%20my%20business.'
const mainLinks = [
  ['/packages', 'Packages'],
  ['/blog/', 'Blog'],
  ['/work', 'Work'],
  ['/about', 'About'],
  ['/cognexa', 'Cognexa'],
]
const socials = [
  ['/blog/', 'Blog'],
  ['https://www.instagram.com/positionxero', 'Instagram'],
  ['https://www.facebook.com/profile.php?id=61596318826336', 'Facebook'],
  ['https://www.tiktok.com/@positionxero', 'TikTok'],
  ['https://www.linkedin.com/company/position-xero/', 'LinkedIn'],
]
const web = '/web-design-south-africa'
const more = '/packages#more'
const group = (rows) => rows.map((row) => site(...row)).join('')

function section(label, title, body, intro = '', columns = 3, actions = '') {
  return `<section class="info${label === 'From the blog' ? ' editorial' : ''}"><div class="mono">${label}</div><h2>${title}</h2>
    ${intro ? `<p class="desc">${intro}</p>` : ''}
    <div class="cards cols-${columns}">${body
      .map(([heading, text, link, cta, id]) => {
        const tag = link ? 'a' : 'article'
        return `<${tag} ${link ? 'href="' + origin + link + '"' : ''}>
        ${label === 'From the blog' ? '<div class="article-photo" aria-hidden="true"></div>' : ''}
        ${id ? `<small>${id}</small>` : ''}<h3>${heading}</h3><p>${text}</p>
        ${cta ? `<span>${cta}${link ? ' →' : ''}</span>` : ''}</${tag}>`
      })
      .join('')}</div>${actions ? '<div class="actions">' + actions + '</div>' : ''}</section>`
}

export function mountContent() {
  document.querySelectorAll('[data-site]').forEach((a) => (a.href = origin + a.dataset.site))
  document.querySelectorAll('[data-wa]').forEach((a) => (a.href = whatsApp))
  document.querySelector('.nav-links').innerHTML = group(mainLinks)
  document.querySelector('#drawer').innerHTML = `<div>${group([
    ['/', 'Home'],
    mainLinks[0],
    ['/how-we-work', 'How we work'],
    [web, 'Web Development'],
    ['/seo-south-africa', 'SEO'],
    [more, 'Something more?'],
    [more, 'Ads'],
    ...mainLinks.slice(1),
    [whatsApp, 'WhatsApp us'],
  ])}</div><div class="social">${group(socials)}</div>`
  const founders = `
    <section class="info people">
      <div class="mono">Who you’re working with</div>
      <h2>Founder-led, with open-book reporting</h2>
      <dl>
        <div><dt>100%</dt><dd>Visibility into how we spend your budget</dd></div>
        <div><dt>24h</dt><dd>To get back to you</dd></div>
        <div><dt>0</dt><dd>Long-term contracts</dd></div>
        <div><dt>7 days</dt><dd>To launch a package site after we get your details</dd></div>
      </dl>
      <div class="tags"><span>Month-to-month</span><span>No lock-in contracts</span><span>Founder-led</span></div>
      <div class="founders">
        <figure><div><img src="/work/founders.webp" width="560" height="700" alt="Ronnie James Botes and Keegan Shane Haumann" loading="lazy"></div><figcaption>Ronnie James Botes &amp; Keegan Shane Haumann, Co-Founders</figcaption></figure>
        <div>
          <p>Ronnie James Botes and Keegan Shane Haumann founded Position Xero and still work with clients directly. They met at an international lead generation company. Keegan built web applications there. Ronnie designed websites and helped customers find them through search. Today they plan the work with you, build the site and walk you through the results. The same two people who set up your campaigns can tell you which channels brought in calls, how much each enquiry cost and what they want to try next.</p>
          <p>Our other company, ${site('https://www.cognexa.co.za/', 'Cognexa')}, builds AI systems. That gives us a way to test how AI tools read a page, choose a source and describe a business. We use those results to make your services easier to find in Google AI Overviews, ChatGPT and Perplexity.</p>
          <p class="audit">Try a test for yourself. Run positionxero.com through ${site('https://www.seoptimer.com/', 'SEOptimer')} and compare the on-page results with the backlink score. A young site can get the technical details right from day one. It takes longer to earn links from trusted sites. Check again in a few months to see how the score changes.</p>
          <p>We write down each step before you sign. See ${site('/how-we-work', 'what happens in the first 90 days')}.</p>
          <div class="actions">${site('/about', 'Our Full Story →', 'pill outlined')}${site('/contact', 'Work With Us →', 'pill')}</div>
        </div>
      </div>
    </section>`

  document.querySelector('#details').innerHTML =
    founders +
    section('The problem', 'Where the leads go missing', [
      [
        '“People love the site but nobody calls”',
        'A polished website still needs an obvious next step. We put booking, calling or getting a quote within easy reach.',
        null,
        null,
        '01',
      ],
      [
        '“We’re invisible in search”',
        'Your customers are asking Google and AI assistants who to hire. We organise your site around the questions buyers ask and make your business easier to find in both kinds of search.',
        null,
        null,
        '02',
      ],
      [
        '“We pay for clicks and get no leads”',
        'We look at who sees your ads, where they land and how quickly someone follows up.',
        null,
        null,
        '03',
      ],
    ]) +
    section(
      'What we do',
      'The website and the search come first',
      [
        [
          'Web development & landing pages',
          'Fast pages that tell visitors what you offer, make it easy to enquire and measure the response.',
          web,
          'Explore Web Development',
        ],
        [
          'AI & traditional SEO',
          'Reach customers in Google results and in answers from ChatGPT, Perplexity and Gemini.',
          '/seo',
          'Explore SEO',
        ],
        [
          'LLM SEO',
          'Help AI assistants understand your services and recommend them when buyers ask.',
          '/seo',
          'Explore LLM SEO',
        ],
        [
          'Something bigger',
          'Get a tailored quote for an online store, a multi-location site or a 3D experience.',
          more,
          'Tell us what you need',
        ],
        [
          'Google Ads',
          'Use search, display, shopping or video campaigns to find buyers ready to act.',
          more,
          'Priced on your brief',
        ],
        [
          'Meta Ads',
          'Reach potential customers on Facebook and Instagram and make it easy for them to enquire.',
          more,
          'Priced on your brief',
        ],
      ],
      'Start with the page your customers land on and how they find it. Add paid campaigns when you need to reach more people sooner.',
      3,
      site('/packages', 'See the packages →', 'pill outlined') + site(whatsApp, 'WhatsApp us →', 'pill')
    ) +
    section('Why Position Xero', 'Why businesses work with us', [
      [
        'Leads and revenue',
        'Follow the cost of each lead, the return on your advertising budget and the revenue it brings in. Your monthly report connects search and ad spend to enquiries.',
        null,
        'No vanity metrics',
      ],
      [
        'Month-to-month terms',
        'Choose month-to-month service and stay for as long as the results make sense for your business. We go through those results with you.',
        null,
        'No lock-in',
      ],
      [
        'Full transparency',
        'See where your money goes. Our reports explain why we chose each campaign, how much we spent on it and what it brought in.',
        null,
        'Open-book reporting',
      ],
    ]) +
    section(
      'Our process',
      'Up and running in 3 steps',
      [
        [
          'Say hello on WhatsApp',
          'Tell us what you do and what you need. We’ll suggest a package or quote for the project.',
          null,
          'Expect a reply within 24 hours.',
          '01',
        ],
        [
          'Get a written plan',
          'Review the work, total cost and schedule before anything starts.',
          null,
          'You decide when to begin.',
          '02',
        ],
        [
          'Launch and ongoing support',
          'We publish the site and handle the updates and content covered by your plan.',
          null,
          'Package sites launch within seven days of receiving your details.',
          '03',
        ],
      ],
      'Here’s how we get from the first message to a live site.'
    ) +
    section(
      'Industries',
      'Industries we serve',
      [
        ['Service businesses & trades', ''],
        ['Healthcare practices', ''],
        ['Online stores', ''],
        ['Industrial & engineering', ''],
      ],
      'A selection of the businesses in our portfolio.',
      4
    ) +
    section(
      'Markets',
      'Where we work',
      [
        [
          'SEO, South Africa',
          'Compare SEO quotes and understand how Google and AI tools select businesses.',
          '/seo-south-africa',
          'See SA SEO',
        ],
        [
          'Web developers, South Africa',
          'A custom-coded package site with hosting and support from R499 a month.',
          web,
          'See the South Africa page',
        ],
        [
          'Click-to-WhatsApp ads',
          'Let customers start a WhatsApp chat directly from an ad on Facebook or Instagram.',
          more,
          'Priced on your brief',
        ],
        [
          'Pretoria & Centurion',
          'Websites for Pretoria and Centurion businesses with ongoing local support.',
          '/web-design-pretoria',
          'See the Pretoria page',
        ],
        [
          'Johannesburg & East Rand',
          'Website packages for businesses across Johannesburg, Sandton and the East Rand.',
          '/web-design-johannesburg',
          'See the Johannesburg page',
        ],
        [
          'AI SEO, South Africa',
          'Make your business information easy for AI search tools to find and cite.',
          '/ai-seo-south-africa',
          'See AI SEO',
        ],
      ],
      'We’re based in Centurion and work across South Africa. Meetings happen online by video or WhatsApp.'
    ) +
    section(
      'From the blog',
      'Latest posts',
      [
        [
          'Why visitors leave without enquiring',
          'What to check when a site gets visitors but nobody calls. Trace the traffic source, try the contact buttons from a phone and check how you count each lead.',
          '/blog/website-visitors-no-enquiries',
          'Read the guide',
          'Web design',
        ],
        [
          'The cost of a South African website',
          'Compare a single development fee with a monthly plan and add up what each option costs over three years.',
          '/web-design-prices-south-africa',
          'Read the breakdown',
          'Guide',
        ],
        [
          'What is AI SEO?',
          'How do search assistants decide which businesses to mention? Learn how to test your site and track whether those recommendations change.',
          '/blog/what-is-ai-seo',
          'Read the analysis',
          'AI SEO',
        ],
      ],
      'Practical answers to common questions about websites and search.',
      3,
      site('/blog/', 'Read the blog →', 'pill outlined')
    )

  document.querySelector('footer').innerHTML = `
    <div class="signature-stage">
    <section class="closing">
      <div><h2>Your free website,<br> built in code.</h2>
        <p>We build it free. Hosting and upkeep start at R499 a month. No contract. Ask us about larger projects.</p>
        ${site('/packages', 'See the packages', 'pill')}
        <p>Or call ${site('tel:+27662412155', '+27 66 241 2155')}</p>
        <p>Just need a website? ${site('/packages', 'See our packages')}</p>
        <small>Centurion, Gauteng · We reply within 24 hours</small>
      </div>
      <div class="footer-word" aria-hidden="true"></div>
    </section>
    </div>
    <div class="foot-links">
      <div>${group([['/', 'Home'], ...mainLinks.slice(0, 3), ['/seo', 'SEO Packages']])}</div>
      <div>${group([...mainLinks.slice(3), ['/contact', 'Contact'], ['/how-we-work', 'How We Work'], ['/faq', 'FAQ']])}</div>
      <div><strong>Markets</strong>${group([
        [web, 'Web Design South Africa'],
        ['/web-design-pretoria', 'Web Design Pretoria'],
        ['/seo-south-africa', 'SEO South Africa'],
        ['/web-design-johannesburg', 'Web Design Johannesburg'],
        ['tel:+27662412155', '+27 66 241 2155'],
      ])}</div>
      <details open><summary>Links</summary><div class="social">${group([socials[0], ['/web-design-prices-south-africa', 'Web Design Prices'], ...socials.slice(1), ['https://www.sortlist.com/agency/position-xero', 'Sortlist']])}</div></details>
      <div class="contact"><div>${site('/contact', 'Contact <b>↗</b>')}${site('/contact', 'Contact us <b>↗</b>')}</div><div>${site('/privacy', 'Privacy Policy')}${site('/terms', 'Terms')}</div></div>
    </div>
    <div class="copyright">© 2026 Position Xero · Centurion, Gauteng, South Africa</div>`
}
