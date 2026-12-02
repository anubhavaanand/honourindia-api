import { describe, it, expect } from 'vitest'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { figures, toBillboard } from '../lib/data.js'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../..')

describe('portrait seeding and monogram fallbacks (issue #32)', () => {
  it('fetch-images.mjs contains Fair Use license rejection logic (issue #95)', async () => {
    const script = await readFile(path.join(ROOT, 'scripts/fetch-images.mjs'), 'utf8')
    expect(script).toContain('/fair/i.test(license.license)')
    expect(script).toContain('unlink(dest)')
  })

  it('fetch-images.mjs supports --slug and --limit flags', async () => {
    const script = await readFile(path.join(ROOT, 'scripts/fetch-images.mjs'), 'utf8')
    expect(script).toContain('--slug')
    expect(script).toContain('--limit')
  })

  it('figures without seeded portraits are withheld from the published catalogue', async () => {
    const images = JSON.parse(
      await readFile(path.join(ROOT, 'data/images.json'), 'utf8'),
    ) as Record<string, unknown>
    const raw = JSON.parse(await readFile(path.join(ROOT, 'data/figures.json'), 'utf8')) as {
      figures: Array<{ slug: string }>
    }

    const unseeded = raw.figures.filter((f) => !images[f.slug])
    expect(unseeded.length).toBeGreaterThan(0)

    const publishedSlugs = new Set(figures.map((f) => f.slug))
    for (const f of unseeded) {
      expect(publishedSlugs.has(f.slug)).toBe(false)
    }
    // The dataset itself is untouched — only publication is filtered.
    expect(raw.figures.length).toBe(figures.length + unseeded.length)
  })

  it('figures with seeded portraits carry valid image file and attribution', () => {
    const figuresWithPortraits = figures.filter((f) => f.image !== null)
    expect(figuresWithPortraits.length).toBe(63)

    for (const f of figuresWithPortraits) {
      expect(f.image?.file).toBeTruthy()
      const billboard = toBillboard(f)
      expect(billboard.image?.url).toContain('/images/')
    }
  })
})
