# Kevin & Sarah | Betrothal & Reception Invitation

Static site (HTML, CSS, vanilla JS). No build step, no external libraries; fonts are self-hosted.
Deploy the folder as-is (Vercel, Netlify, GitHub Pages, any static host).

## Before sharing
- The social-preview tags in `index.html` (canonical, og:url, og:image, twitter:image) use `https://sarah-kevin.vercel.app`.
  Replace it with your real domain: `sed -i 's#https://sarah-kevin.vercel.app#https://YOUR-DOMAIN#g' index.html`
  (WhatsApp needs an absolute URL; re-share after deploying because WhatsApp caches previews).

## Adding details later
- Date/time: the date (17 January 2027) and betrothal (3 PM) and reception (6 PM) times come from your two invitation videos; edit them in the hero and the two `.chapter` blocks of `index.html`. Betrothal is 3 PM and reception 6 PM.
- Reception directions: add `<a class="btn btn--gold" href="MAP-LINK" target="_blank" rel="noopener noreferrer">Get Directions</a>` inside the Reception `.chapter__text`.

## Assets
`assets/opening.mp4` (door-opening intro, no audio), `betrothal.mp4` and `reception.mp4` (+ posters), shown in Our Celebration,
`poster-opening.jpg`, `couple.webp` / `couple-640.webp`,
`hero-bible.webp` + `common-bg.webp` (decorative backgrounds), `og-image.jpg` (1200x630), `fonts/`.
