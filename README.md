# Rashi — collage works portfolio (third site)

Static site, no build step. Open `index.html` directly, or serve the folder:
`python -m http.server 5173` then visit http://localhost:5173

## Pages
- `index.html` — hero (photo polaroid), the 3 taped "sheets" (one per work type), contact block
- `work/claude-web.html` — 01 Webpages built with Claude: a browser window per live site with a homepage screenshot, short description and link
- `work/social-media.html` — 02 Social media creatives: one taped sheet per brand, client work and personal projects, with category tabs
- `work/graphics.html` — 03 Graphics & more: Product & app design (SOMA Breath banner), Web design (Photoshop homepages: Elvara, UrbanMuse, Riwaayat), Freelance work and Personal projects, with category tabs and a lightbox

## Editing
Text lives directly in the HTML files. Images are WebP: `<name>.webp` for display and `<name>-full.webp` for the lightbox (`data-full`).

Shared styles: `assets/css/style.css`. Shared behaviour: `assets/js/main.js`.
Fonts (self-hosted): Playfair Display, Caveat, JetBrains Mono, Inter, Oswald.

## Deploying
Upload the folder that has `index.html`, `assets/` and `work/` directly inside it (the zip extracts that way).
- Vercel: put these files at the root of a GitHub repo, import it in Vercel, Framework Preset "Other", leave Build Command and Output Directory empty.
- Netlify: drag this folder onto app.netlify.com/drop.
If the site sits in a sub-folder of a repo, set that sub-folder as the project's Root Directory.
