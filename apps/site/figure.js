/* Honour India — figure detail page renderer.
   Reads the slug from the page URL, fetches the full figure record from the API,
   and renders the detail page. Falls back to a monogram when there's no portrait.
*/
/*! Required Notice: Copyright (c) 2026 Anubhav Anand. Licensed under the PolyForm Noncommercial License 1.0.0 (https://polyformproject.org/licenses/noncommercial/1.0.0/). Commercial use requires a separate license from the copyright holder. */
;(function () {
  'use strict'

  // Work relative to the site root so this works at a domain root (/figures/:slug)
  // and under a subpath (/repo/figures/:slug). Use the last "/figures" segment:
  // slugs never contain a slash, so the final match is always the route, even
  // if an ancestor path or the slug contains the word "figures".
  var pathname = location.pathname || ''
  var figuresIdx = pathname.lastIndexOf('/figures')
  var rootPath = figuresIdx !== -1 ? pathname.slice(0, figuresIdx) + '/' : '.'
  var SITE_ROOT = new URL(rootPath, location.href)
  var API_BASE = new URL('api/v1/', SITE_ROOT)

  var segments = pathname.split('/').filter(Boolean)
  var lastSegment = segments[segments.length - 1] || ''
  var slug = (new URLSearchParams(location.search).get('slug') || lastSegment).replace(
    /\.html$/,
    '',
  )

  // Embedded data (pre-generated at build time) takes priority; otherwise the
  // page falls back to fetching /api/v1/figures/:slug from the live server.
  var embedded = null
  var embeddedEl = document.getElementById('figureData')
  if (embeddedEl) {
    try {
      embedded = JSON.parse(embeddedEl.textContent)
    } catch {
      /* ignore — fall through to the API fetch */
    }
  }

  var portrait = document.getElementById('figurePortrait')
  var monogram = document.getElementById('figureMonogram')
  var nameEl = document.getElementById('figureName')
  var yearsEl = document.getElementById('figureYears')
  var fieldEl = document.getElementById('figureField')
  var eraEl = document.getElementById('figureEra')
  var taglineEl = document.getElementById('figureTagline')
  var summaryEl = document.getElementById('figureSummary')
  var quoteEl = document.getElementById('figureQuote')
  var stillUsedEl = document.getElementById('figureStillUsed')
  var wikiEl = document.getElementById('figureWiki')
  var creditEl = document.getElementById('figureCredit')
  var notFoundEl = document.getElementById('figureNotFound')
  var detailEl = document.querySelector('.figure-detail')
  var loadingEl = document.getElementById('figureLoading')

  function showError(msg, title) {
    if (notFoundEl) {
      notFoundEl.hidden = false
      notFoundEl.textContent = msg
    }
    if (detailEl) detailEl.hidden = true
    if (loadingEl) loadingEl.hidden = true
    document.title = (title || 'Error') + ' · Honour India'
  }

  function showNotFound() {
    showError('Figure not found', 'Figure not found')
  }

  function escapeHtml(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
  }

  function initials(name) {
    return (
      (name || '')
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map(function (w) {
          return w.charAt(0)
        })
        .join('')
        .toUpperCase() || '?'
    )
  }

  function updateJsonLd(f) {
    var schema = {
      '@context': 'https://schema.org',
      '@type': 'Person',
      name: f.name,
      description: f.summary || f.tagline || undefined,
      jobTitle: f.field || undefined,
      sameAs: f.link || f.wikipedia || undefined,
    }

    if (f.born) schema.birthDate = String(f.born)
    if (f.died) schema.deathDate = String(f.died)
    if (f.image && f.image.url) {
      schema.image = new URL(f.image.url, API_BASE).toString()
    }

    var script = document.getElementById('figureJsonLd')
    if (!script) {
      script = document.createElement('script')
      script.id = 'figureJsonLd'
      script.type = 'application/ld+json'
      document.head.appendChild(script)
    }
    script.textContent = JSON.stringify(schema, null, 2)
  }

  function render(f) {
    document.title = (f.name || 'Figure') + ' · Honour India'
    if (notFoundEl) notFoundEl.hidden = true
    if (detailEl) detailEl.hidden = false
    if (loadingEl) loadingEl.hidden = true

    if (f.image) {
      portrait.hidden = false
      monogram.hidden = true
      portrait.alt = 'Portrait of ' + f.name
      // If the portrait fails to load, fall back to the monogram rather than
      // leaving a broken-image icon and a hidden monogram.
      portrait.onerror = function () {
        portrait.hidden = true
        monogram.hidden = false
        monogram.textContent = initials(f.name)
      }
      portrait.src = new URL(f.image.url, API_BASE).toString()
    } else {
      portrait.hidden = true
      monogram.hidden = false
      monogram.textContent = initials(f.name)
    }

    nameEl.textContent = f.name || ''
    yearsEl.textContent = f.years || ''
    fieldEl.textContent = f.field || ''
    eraEl.textContent = f.era ? f.era.charAt(0).toUpperCase() + f.era.slice(1) : ''
    taglineEl.textContent = f.tagline || ''
    summaryEl.textContent = f.summary || ''

    if (f.quote) {
      quoteEl.hidden = false
      quoteEl.innerHTML =
        '<p>' +
        escapeHtml(f.quote.text) +
        '</p><cite>' +
        escapeHtml(f.quote.source || '') +
        '</cite>'
    } else {
      quoteEl.hidden = true
    }

    if (f.enduring && f.stillUsed) {
      stillUsedEl.hidden = false
      stillUsedEl.textContent = 'Still used today: ' + f.stillUsed
    } else {
      stillUsedEl.hidden = true
    }

    var wiki = f.link || f.wikipedia || ''
    wikiEl.href = wiki
    wikiEl.hidden = !wiki

    if (f.image) {
      creditEl.hidden = false
      creditEl.textContent =
        'Photo: ' +
        (f.image.credit || 'Unknown credit') +
        ' · ' +
        (f.image.license || 'All rights reserved')
    } else {
      creditEl.hidden = true
    }

    updateJsonLd(f)
  }

  if (loadingEl) loadingEl.hidden = false
  if (detailEl) detailEl.hidden = true

  if (embedded) {
    render(embedded)
    return
  }

  fetch(new URL('figures/' + encodeURIComponent(slug), API_BASE))
    .then(function (r) {
      if (r.status === 404) {
        var notFoundErr = new Error('not_found')
        notFoundErr.status = 404
        throw notFoundErr
      }
      if (!r.ok) {
        var serverErr = new Error('server_error')
        serverErr.status = r.status
        throw serverErr
      }
      return r.json()
    })
    .then(function (f) {
      if (loadingEl) loadingEl.hidden = true
      render(f)
    })
    .catch(function (err) {
      if (err && err.status === 404) {
        showNotFound()
      } else if (err && err.status) {
        showError(
          'Could not load figure (server error ' + err.status + '). Please try again later.',
          'Error loading figure',
        )
      } else {
        showError(
          'Could not load figure. Please check your connection and try again.',
          'Error loading figure',
        )
      }
    })
})()
