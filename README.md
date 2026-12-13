# Position Xero Experience

[Live site](https://position-xero-study.vercel.app/experience) · [Reference page](https://www.positionxero.com/experience)

A scroll-driven reconstruction built with JavaScript, Vite and Three.js. The opening scene uses a beveled glass X, a cylindrical grid of lights and a custom shader. Seven project previews follow the scroll position before the scene gives way to the calculator and service sections.

## Run locally

Use Node.js 22.12+ or Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open `/experience` at the address printed by Vite. The root route serves the same page. To check the production build, run `npm run build` followed by `npm run preview`.

## How it works

- [Scene](src/scene.js) and [glass shader](src/glass.glsl) handle the geometry, lighting, refraction and pointer movement. Rendering pauses while the scene is hidden.
- [Scroll timeline](src/timeline.js) defines the chapter positions and how the gallery settles after wheel, keyboard or touch input. [Page controls](src/main.js) synchronise the visible sections, calculator and mobile menu.
- [Project gallery](src/gallery.js) arranges the previews along an arc. [Lettering](src/lettering.js) draws the closing wordmark as the footer enters view.

The page supports reduced motion and falls back to CSS when WebGL is unavailable. Vercel deploys the main branch. Both the HTML and the HTTP response headers specify `noindex`.

## Implementation and credits

Mujeeb Ishola directed the rebuild, reviewed the first version and requested a second pass. OpenAI Codex wrote the implementation based on the rendered reference page. No source files were copied from that page. The lighting, motion, text and imagery are approximations.

The [founder portrait](public/work/founders.webp) comes from [Position Xero’s home page](https://www.positionxero.com/). The previews and reflections use browser captures of [Cognexa](https://www.cognexa.co.za/), [Tiny Homes SA](https://tinyhomesa.com/), [Cajee Botes](https://cajeebotes.com/), [Vital Socks](https://vitalsocks.co.za/) and [Austek](https://austekengineering.co.za/).

The [Otaku Kulture banner](public/work/otaku.webp) and [article illustrations](public/work/editorial.webp) were generated using OpenAI’s image generation tool. Fontsource supplies Archivo, Inter and IBM Plex Mono.
