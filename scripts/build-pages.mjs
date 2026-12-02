#!/usr/bin/env node
/**
 * Builds the GitHub Pages edition into dist-pages/ — a fully static mirror:
 * the demo site, embed.js, portraits, and the API endpoints as pre-generated
 * JSON files at their documented paths.
 *
 * Why this works without a server: the dataset is static, so the catalogue and
 * billboard payloads can be pre-generated. The random endpoint is served as one
 * static batch of all figures — the embed widget shuffles client-side, so each
 * visitor still sees a random rotation. What a static host cannot provide is
 * per-request randomness or per-slug detail files (a file and a directory
 * cannot share the `api/v1/figures` path); those need the Node server.
 */
/*! Required Notice: Copyright (c) 2026 Anubhav Anand. Licensed under the PolyForm Noncommercial License 1.0.0 (https://polyformproject.org/licenses/noncommercial/1.0.0/). Commercial use requires a separate license from the copyright holder. */
import { cp, mkdir, readFile, writeFile, rm } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const OUT = path.join(ROOT, 'dist-pages')

const { figures: allFigures } = JSON.parse(
  await readFile(path.join(ROOT, 'data/figures.json'), 'utf8'),
)
const images = JSON.parse(await readFile(path.join(ROOT, 'data/images.json'), 'utf8'))
const embedJs = await readFile(path.join(ROOT, 'packages/embed/dist/embed.js'))

// Only figures with a licensed portrait are published — same rule the Node
// server applies. figures.json keeps the full dataset as the working store.
const figures = allFigures.filter((f) => images[f.slug])

// Image URLs resolve against the API base (the same contract the Node API
// keeps), so "../../images/…" lands on the bundle root on a Pages subpath.
const img = (slug) => {
  const m = images[slug]
  return m ? { url: `../../images/${m.file}`, credit: m.credit, license: m.license } : null
}
const years = (f) =>
  f.died !== null && f.died !== undefined ? `${f.born}–${f.died}` : `b. ${f.born}`
const wikiLink = (w) => `https://en.wikipedia.org/wiki/${encodeURIComponent(w.replace(/ /g, '_'))}`

// Escape text so it's safe inside a <script type="application/json"> block and
// inside HTML attribute/element content. JSON.stringify already quotes strings
// and escapes <, >, &, but this also defangs a literal </script> just in case.
const escapeHtml = (s) =>
  String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/<\/script>/gi, '&lt;/script&gt;')

const billboards = figures.map((f) => ({
  slug: f.slug,
  name: f.name,
  years: years(f),
  field: f.field,
  tagline: f.tagline,
  era: f.era,
  enduring: f.enduring,
  stillUsed: f.stillUsed,
  quote: f.quote,
  image: img(f.slug),
  link: wikiLink(f.wiki),
  attribution: f.attribution ?? {
    source: 'Wikipedia',
    url: wikiLink(f.wiki),
    license: 'CC BY-SA 4.0',
  },
}))

const summaries = figures.map((f) => ({
  slug: f.slug,
  name: f.name,
  years: years(f),
  field: f.field,
  tagline: f.tagline,
  era: f.era,
  image: images[f.slug] ? { url: `../../images/${images[f.slug].file}` } : null,
  link: wikiLink(f.wiki),
}))

await rm(OUT, { recursive: true, force: true })
await mkdir(path.join(OUT, 'api/v1/billboards'), { recursive: true })
await cp(path.join(ROOT, 'public/images'), path.join(OUT, 'images'), { recursive: true })
await cp(path.join(ROOT, 'apps/site'), OUT, { recursive: true }) // index.html, styles.css, app.js
await writeFile(path.join(OUT, 'embed.js'), embedJs)
await writeFile(path.join(OUT, '.nojekyll'), '') // skip Jekyll; serve files as-is
await cp(path.join(OUT, 'index.html'), path.join(OUT, '404.html')) // deep links land on the site

await writeFile(
  path.join(OUT, 'api/v1/billboards/random'),
  JSON.stringify({ count: billboards.length, billboards }),
)
await writeFile(
  path.join(OUT, 'api/v1/figures'),
  JSON.stringify({ count: summaries.length, figures: summaries }),
)
await writeFile(
  path.join(OUT, 'api/v1/meta'),
  JSON.stringify({
    name: 'Honour India',
    version: 'v1 (static edition — GitHub Pages)',
    figures: figures.length,
    note: 'Served as pre-generated JSON; see the Node server edition for per-request randomness and detail endpoints.',
  }),
)

// One static detail page per figure with the full record embedded as JSON.
// GitHub Pages serves files, not server routes, so /figures/:slug becomes
// /figures/:slug.html — a plain HTML file the browser fetches directly.
// Pre-generating keeps the page fast (no API round trip) and works on a host
// that serves only static files.
for (const f of figures) {
  const dataJson = JSON.stringify({
    slug: f.slug,
    name: f.name,
    born: f.born,
    died: f.died,
    field: f.field,
    tagline: f.tagline,
    summary: f.summary,
    quote: f.quote,
    wiki: f.wiki,
    era: f.era,
    enduring: f.enduring,
    stillUsed: f.stillUsed,
    image: img(f.slug),
    link: wikiLink(f.wiki),
    attribution: f.attribution ?? {
      source: 'Wikipedia',
      url: wikiLink(f.wiki),
      license: 'CC BY-SA 4.0',
    },
  })
  const dataJsonSafe = dataJson.replace(/<\/script>/gi, '<\\/script>')
  const html = `<!doctype html>
<!-- Required Notice: Copyright (c) 2026 Anubhav Anand. Licensed under the PolyForm Noncommercial License 1.0.0 (https://polyformproject.org/licenses/noncommercial/1.0.0/). Commercial use requires a separate license from the copyright holder. -->
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(f.name)} · सम्मान · Honour India</title>
  <meta name="description" content="${escapeHtml(f.summary || f.tagline)} — Honour India billboard" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link
    href="https://fonts.googleapis.com/css2?family=Fraunces:ital,opsz,wght@0,9..144,400..700;1,9..144,400..600&family=Space+Grotesk:wght@400;500;600;700&display=swap"
    rel="stylesheet"
  />
  <link rel="stylesheet" href="../../styles.css" />
  <script id="figureData" type="application/json">${dataJsonSafe}</script>
</head>
<body>
  <a class="skip-link" href="#main">Skip to content</a>
  <header class="site-head">
    <div class="wrap head-row">
      <a class="wordmark" href="../../">सम्मान · Honour&nbsp;India</a>
      <nav>
        <a href="../../#embed">Embed</a>
        <a href="../../#api">API</a>
        <a href="../../#figures">The figures</a>
        <a href="../../#mission">Why</a>
      </nav>
    </div>
  </header>

  <main id="main">
    <section class="wrap section">
      <div id="figureLoading" class="figure-loading" role="status">Loading figure…</div>
      <article class="figure-detail" hidden>
        <div class="figure-media">
          <img id="figurePortrait" class="figure-portrait" alt="" />
          <div id="figureMonogram" class="figure-monogram">${escapeHtml(
            initialsFromName(f.name),
          )}</div>
        </div>
        <div class="figure-copy">
          <h1 id="figureName" class="figure-name">${escapeHtml(f.name)}</h1>
          <div class="figure-meta">
            <span id="figureYears" class="figure-years"></span>
            <span id="figureField" class="figure-field"></span>
            <span id="figureEra" class="figure-era-badge"></span>
          </div>
          <p id="figureTagline" class="figure-tagline"></p>
          <div id="figureSummary" class="figure-summary"></div>
          <blockquote id="figureQuote" class="figure-quote"></blockquote>
          <p id="figureStillUsed" class="figure-still-used"></p>
          <div class="figure-actions">
            <a id="figureWiki" class="btn primary" href="${escapeHtml(
              f.link || wikiLink(f.wiki),
            )}" target="_blank" rel="noopener noreferrer">Read on Wikipedia</a>
            <p id="figureCredit" class="figure-credit"></p>
          </div>
          <a id="backLink" href="../../#figures" class="back-link">&#8592; Back to the figures</a>
        </div>
      </article>
      <div id="figureNotFound" class="figure-not-found" hidden>Figure not found</div>
    </section>
  </main>

  <footer class="site-foot">
    <div class="wrap foot-row">
      <p>सम्मान · Honour India — a billboard network for the minds that built India.</p>
      <p class="fineprint">
        Portraits from Wikipedia/Wikimedia Commons under their respective free licenses;
        credit shown on every billboard. Code: PolyForm Noncommercial 1.0.0. Facts belong to everyone.
      </p>
    </div>
  </footer>

  <script src="../../figure.js" defer></script>
</body>
</html>
`
  await mkdir(path.join(OUT, 'figures'), { recursive: true })
  await writeFile(path.join(OUT, 'figures', `${f.slug}.html`), html)
}

function initialsFromName(name) {
  return (
    String(name || '')
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w.charAt(0))
      .join('')
      .toUpperCase() || '?'
  )
}

// Regenerate the sitemap so it only lists published figures — a stale copy
// would advertise figure pages this build deliberately withheld.
const SITEMAP_ORIGIN = 'https://anubhavaanand.github.io'
const sitemapEntries = [
  { loc: SITEMAP_ORIGIN + '/', changefreq: 'daily', priority: '1.0' },
  ...figures.map((f) => ({
    loc: `${SITEMAP_ORIGIN}/figures/${f.slug}.html`,
    changefreq: 'weekly',
    priority: '0.8',
  })),
]
const sitemapXml =
  '<?xml version="1.0" encoding="UTF-8"?>\n' +
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
  sitemapEntries
    .map(
      (e) =>
        `  <url>\n    <loc>${e.loc}</loc>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`,
    )
    .join('\n') +
  '\n</urlset>\n'
await writeFile(path.join(OUT, 'sitemap.xml'), sitemapXml)

console.log(`dist-pages built: ${figures.length} figures, site + embed.js + images + static API.`)
