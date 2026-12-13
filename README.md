# Position Xero experience study

Codex wrote this JavaScript, Vite and Three.js reconstruction from observations of the [rendered experience](https://www.positionxero.com/experience). No implementation files, 3D models, shaders or stylesheets were taken from the original page.

This study is for review. Position Xero asks applicants to write their own code. Disclose the AI contribution if you share this work with them.

## Run locally

Use Node.js 22.12+ or Node.js 24 and npm.

```sh
npm ci
npm run dev
```

Open the URL printed by Vite. Both `/` and `/experience` serve the page. For a production check run `npm run build`, then `npm run preview`.

## Implementation

- `src/timeline.js` defines distances in screens, the chapter buttons and the stops for touch, wheel and keyboard input. The page uses native scrolling. The gallery and later chapters settle on a view after the gesture ends. A new gesture interrupts a transition.
- `src/main.js` synchronises scene, text, controls, calculator and drawer. It also handles resize, pointer movement, reduced motion and page visibility.
- `src/scene.js` constructs a beveled mesh from a 16-point X outline. A perspective camera frames the solid against a cylindrical room. The renderer adapts resolution to screen size and frame time. Lighting keeps moving when the page is idle, then pauses behind the white sections and after the final scene.
- `src/glass.glsl` draws the opening lens, curved LED grid, reflected light and refraction. `src/art.js` draws local lettering, noise and wall textures. `src/lettering.js` animates the white headings and the closing SVG wordmark.
- `src/gallery.js` arranges seven project previews along an arc. The previews combine HTML and CSS with still images. `src/content.js` generates the rest of the page and the links to the live sites.
- `src/style.css`, `src/panels.css` and `src/details.css` handle desktop, portrait and landscape layouts, the phone menu, the WebGL fallback and reduced motion.

## Review checklist

1. Wait through the opening zoom, move the pointer, then scroll in both directions through the gallery and the diagonal transition.
2. Jump to each chapter. Try the phone menu and dismiss it with Escape or the background.
3. The calculator should start at R135,000 a year. The minimum settings give R150 a year and the maximum give R12,000,000.
4. Scroll past Cognexa to the founder portrait, project information, blog cards and footer. Reverse the scroll to see the closing wordmark draw backwards.
5. Test on the intended phone and GPU. The lighting, motion, wording and imagery are interpretations. Mobile browser emulation cannot reproduce every hardware or browser difference.

## Publishing

From this directory sign in to Vercel and use `npx vercel --prod`. Vercel builds the static site from the project. `index.html` includes a robots noindex directive and `vercel.json` adds the X-Robots-Tag header and a rewrite for `/experience`. The project excludes local checks, dependency folders and environment files from deployment. The noindex directive discourages indexing. Anyone with the public URL can still open it.

## Visual credits

The joint portrait is a rendered view from [Position Xero’s home page](https://www.positionxero.com/). Public client sites supplied the browser views used in previews and reflections for [Cognexa](https://www.cognexa.co.za/), [Tiny Homes SA](https://tinyhomesa.com/), [Cajee Botes](https://cajeebotes.com/), [Vital Socks](https://vitalsocks.co.za/) and [Austek](https://austekengineering.co.za/). Branding and photographic rights remain with their owners. The Otaku Kulture banner and the three editorial images use original generated artwork. [See saved assets and prompts](ARTWORK.md). Fontsource supplies Archivo, Inter and IBM Plex Mono.
