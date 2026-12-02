/*! Required Notice: Copyright (c) 2026 Anubhav Anand. Licensed under the PolyForm Noncommercial License 1.0.0 (https://polyformproject.org/licenses/noncommercial/1.0.0/). Commercial use requires a separate license from the copyright holder. */
import { randomBytes } from 'node:crypto'
import type { Context, Next } from 'hono'
import type { Env } from './auth.js'

// API responses are JSON only; deny every fetch directive. HTML pages need
// self-hosted assets, the Google Fonts stylesheet, and inline styles for the
// widget's shadow-root <style> element.
const API_CSP = "default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'"
const SITE_CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com 'unsafe-inline'; " +
  "font-src 'self' https://fonts.gstatic.com; img-src 'self' data:; connect-src 'self'; " +
  "frame-ancestors 'none'; base-uri 'self'; form-action 'self'"

/** Baseline security headers for every response. */
export function securityHeaders() {
  return async (c: Context<Env>, next: Next) => {
    const isApi = c.req.path.startsWith('/api/')
    // Site HTML may contain inline scripts. Give each response a fresh nonce
    // and add it to script-src; the HTML renderer injects the same value.
    const nonce = isApi ? null : randomBytes(16).toString('base64')
    if (nonce) c.set('cspNonce', nonce)

    await next()
    // Set after next(): handlers such as serveFile() return a raw Response,
    // which replaces headers queued with c.header().
    c.res.headers.set('X-Content-Type-Options', 'nosniff')
    c.res.headers.set('X-Frame-Options', 'DENY')
    // Billboards link out to Wikipedia and the site links to third-party
    // resources; send only the origin to those sites, never the full path
    // or query string of the page that linked there.
    c.res.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')
    // The site and the widget never ask for a camera, a microphone, a
    // location or a payment — so no browser should offer them. interest-cohort
    // opts out of the advertising-derived audience segments.
    c.res.headers.set(
      'Permissions-Policy',
      'camera=(), microphone=(), geolocation=(), payment=(), usb=(), midi=(), interest-cohort=()',
    )
    const siteCsp = nonce
      ? SITE_CSP.replace("script-src 'self'", `script-src 'self' 'nonce-${nonce}'`)
      : SITE_CSP
    c.res.headers.set('Content-Security-Policy', isApi ? API_CSP : siteCsp)
  }
}
