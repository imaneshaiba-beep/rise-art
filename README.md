# Rise Art — Japonisme

A Japanese woodblock print gallery revisited in a contemporary way: eight ukiyo-e prints, neon colours, a scrolling panorama and a 3D spiral.

**Live site → [shaiba-imane-rise-art.vercel.app](https://shaiba-imane-rise-art.vercel.app)**

![Gallery: the prints arranged in a 3D spiral](docs/gallery.jpg)

| Home | Artwork detail |
| --- | --- |
| ![Home: horizontal panorama](docs/home.jpg) | ![Detail of one print](docs/detail.jpg) |

## Highlights

- **No framework, no build step, no dependency**: semantic HTML, one stylesheet (BEM), native ES modules.
- **3D spiral** driven by CSS transforms, usable with mouse, touch, wheel and keyboard. The animation loop stops when nothing moves.
- **Artwork sheet** in a native `<dialog>`, with the View Transitions API (and a plain fallback). The URL (`#stamp-03`) drives the view, so deep links and the browser back button work.
- **Panorama**: vertical scroll turned into a horizontal, layered parallax; its animations pause off screen.
- **Accessibility**: skip link, visible focus, keyboard navigation, pause controls, `prefers-reduced-motion` respected, alternative texts.
- **Privacy**: no cookie, no browser storage, no analytics, no third-party request. Fonts are self-hosted.

## Structure

```
index.html · galerie.html · about.html · mentions-legales.html · confidentialite.html
style.css
js/
├─ main.js          entry point
├─ utils.js         shared helpers
├─ curtain.js       page transition
├─ header.js        navigation colour
├─ hero.js          horizontal panorama
├─ reveals.js       scroll reveals, hover preview
└─ gallery/
   ├─ gallery.js    wires the two parts together
   ├─ spiral.js     3D spiral
   └─ detail.js     artwork sheet and history
```

## Run locally

ES modules need a server (opening the file directly will not work):

```bash
npx serve .
```

## Fonts

Space Mono and Noto Sans JP are included (SIL Open Font License 1.1).
Lamoric Rowen, Editorial New and Vigran Maroll are **not included**: their licences do not allow redistribution. A clone of this repository falls back to a serif font for the titles; the live site shows the intended typography.

## Credits

Original prints by Utamaro, Kunisada, Toshikata, Hiroshige, Hiroshige II and Hokusai (public domain).
Design, neon compositions and development: **Shaiba Imane**. All rights reserved.
