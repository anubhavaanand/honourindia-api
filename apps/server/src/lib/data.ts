/*! Required Notice: Copyright (c) 2026 Anubhav Anand. Licensed under the PolyForm Noncommercial License 1.0.0 (https://polyformproject.org/licenses/noncommercial/1.0.0/). Commercial use requires a separate license from the copyright holder. */
import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
// src/lib and dist/lib sit at the same depth, so this resolves correctly
// whether the server runs from source (tsx) or compiled output (node dist).
const DATA_DIR = path.resolve(__dirname, '../../../../data')
export const ROOT = path.resolve(DATA_DIR, '..')

export interface TextAttribution {
  source: string
  url: string
  license?: string
  revisionDate?: string | null
}

export interface FigureRecord {
  slug: string
  name: string
  born: number
  died: number | null
  field: string
  tagline: string
  summary: string
  quote: { text: string; source?: string } | null
  wiki: string
  attribution?: TextAttribution | null
  era: 'ancient' | 'medieval' | 'colonial' | 'modern' | 'living'
  enduring: boolean
  stillUsed: string | null
  image: { file: string; credit?: string; license?: string } | null
}

interface ImageMeta {
  file: string
  credit?: string
  license?: string
  source?: string
}

interface FiguresFile {
  version: number
  dataVersion?: string
  updatedAt?: string
  figures: Array<Omit<FigureRecord, 'image'>>
}

export interface Billboard {
  slug: string
  name: string
  years: string | null
  field: string
  tagline: string
  era: 'ancient' | 'medieval' | 'colonial' | 'modern' | 'living'
  enduring: boolean
  stillUsed: string | null
  quote: FigureRecord['quote']
  image: { url: string; credit?: string; license?: string } | null
  link: string
  attribution: TextAttribution
}

export interface FigureSummary {
  slug: string
  name: string
  years: string | null
  field: string
  tagline: string
  era: 'ancient' | 'medieval' | 'colonial' | 'modern' | 'living'
  image: { url: string } | null
  link: string
}

function years(born: number, died: number | null): string | null {
  if (died !== null && died !== undefined) return `${born}–${died}`
  if (born) return `b. ${born}`
  return null
}

function wikiLink(wiki: string): string {
  return `https://en.wikipedia.org/wiki/${encodeURIComponent(wiki.replace(/ /g, '_'))}`
}

const VALID_ERAS = new Set(['ancient', 'medieval', 'colonial', 'modern', 'living'])

/** Lightweight runtime schema validation for a single figure record. */
function validateFigure(f: unknown, index: number): void {
  if (typeof f !== 'object' || f === null || Array.isArray(f)) {
    throw new Error(`figures[${index}]: expected object, got ${JSON.stringify(f)}`)
  }
  const fig = f as Record<string, unknown>

  const requiredString = (key: string) => {
    if (typeof fig[key] !== 'string' || (fig[key] as string).trim() === '') {
      throw new Error(
        `figures[${index}] (slug=${fig['slug']}): "${key}" must be a non-empty string`,
      )
    }
  }
  const requiredNumber = (key: string) => {
    if (typeof fig[key] !== 'number') {
      throw new Error(`figures[${index}] (slug=${fig['slug']}): "${key}" must be a number`)
    }
  }

  requiredString('slug')
  requiredString('name')
  requiredNumber('born')

  if (fig['died'] !== null && fig['died'] !== undefined && typeof fig['died'] !== 'number') {
    throw new Error(`figures[${index}] (slug=${fig['slug']}): "died" must be a number or null`)
  }

  requiredString('field')
  requiredString('tagline')
  requiredString('summary')
  requiredString('wiki')

  if (!VALID_ERAS.has(fig['era'] as string)) {
    throw new Error(
      `figures[${index}] (slug=${fig['slug']}): "era" must be one of ${[...VALID_ERAS].join(', ')} — got ${JSON.stringify(fig['era'])}`,
    )
  }

  if (typeof fig['enduring'] !== 'boolean') {
    throw new Error(`figures[${index}] (slug=${fig['slug']}): "enduring" must be a boolean`)
  }

  if (fig['quote'] !== null && fig['quote'] !== undefined) {
    const q = fig['quote'] as Record<string, unknown>
    if (typeof q['text'] !== 'string' || q['text'].trim() === '') {
      throw new Error(
        `figures[${index}] (slug=${fig['slug']}): "quote.text" must be a non-empty string`,
      )
    }
  }

  if (fig['attribution'] !== null && fig['attribution'] !== undefined) {
    const attr = fig['attribution'] as Record<string, unknown>
    if (typeof attr['source'] !== 'string' || (attr['source'] as string).trim() === '') {
      throw new Error(
        `figures[${index}] (slug=${fig['slug']}): "attribution.source" must be a non-empty string`,
      )
    }
    if (typeof attr['url'] !== 'string' || (attr['url'] as string).trim() === '') {
      throw new Error(
        `figures[${index}] (slug=${fig['slug']}): "attribution.url" must be a non-empty string`,
      )
    }
  }
}

export let figuresVersion = '1.0.0'

function loadFigures(): FigureRecord[] {
  const raw = JSON.parse(readFileSync(path.join(DATA_DIR, 'figures.json'), 'utf8')) as FiguresFile
  if (raw.dataVersion) {
    figuresVersion = raw.dataVersion
  }

  if (!Array.isArray(raw.figures)) {
    throw new Error('figures.json: top-level "figures" key must be an array')
  }
  raw.figures.forEach(validateFigure)

  const images = loadImages()
  return (
    raw.figures
      .map((f) => {
        const img = images[f.slug]
        return {
          ...f,
          image: img ? { file: img.file, credit: img.credit, license: img.license } : null,
        }
      })
      // Only figures with a licensed portrait are published. The full catalogue
      // stays in figures.json as the working dataset; entries without an image
      // are held back until a portrait is seeded (npm run seed:images).
      .filter((f) => f.image !== null)
  )
}

function loadImages(): Record<string, ImageMeta> {
  const p = path.join(DATA_DIR, 'images.json')
  if (!existsSync(p)) return {}
  return JSON.parse(readFileSync(p, 'utf8')) as Record<string, ImageMeta>
}

export const figures: FigureRecord[] = loadFigures()
const bySlug = new Map(figures.map((f) => [f.slug, f]))

export function toBillboard(f: FigureRecord): Billboard {
  return {
    slug: f.slug,
    name: f.name,
    years: years(f.born, f.died),
    field: f.field,
    tagline: f.tagline,
    era: f.era,
    enduring: f.enduring,
    stillUsed: f.stillUsed,
    quote: f.quote,
    image: f.image
      ? { url: `../../images/${f.image.file}`, credit: f.image.credit, license: f.image.license }
      : null,
    link: wikiLink(f.wiki),
    attribution: f.attribution ?? {
      source: 'Wikipedia',
      url: wikiLink(f.wiki),
      license: 'CC BY-SA 4.0',
    },
  }
}

export function toSummary(f: FigureRecord): FigureSummary {
  return {
    slug: f.slug,
    name: f.name,
    years: years(f.born, f.died),
    field: f.field,
    tagline: f.tagline,
    era: f.era,
    image: f.image ? { url: `../../images/${f.image.file}` } : null,
    link: wikiLink(f.wiki),
  }
}

export function findBySlug(slug: string): FigureRecord | undefined {
  return bySlug.get(slug)
}

export interface FigureFilter {
  field?: string
  search?: string
  enduring?: boolean
  limit?: number
  offset?: number
}

export function filterFigures(opts: FigureFilter): FigureRecord[] {
  let out = [...figures]
  if (opts.field) {
    const q = opts.field.toLowerCase()
    out = out.filter((f) => f.field.toLowerCase().includes(q))
  }
  if (opts.search) {
    const q = opts.search.toLowerCase()
    out = out.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.tagline.toLowerCase().includes(q) ||
        f.summary.toLowerCase().includes(q),
    )
  }
  if (opts.enduring !== undefined) {
    out = out.filter((f) => f.enduring === opts.enduring)
  }
  if (opts.offset !== undefined) out = out.slice(opts.offset)
  if (opts.limit !== undefined) out = out.slice(0, opts.limit)
  return out
}

/** Random sample without replacement; wraps by reshuffling if count exceeds total. */
export function sampleRandom(count: number): FigureRecord[] {
  const pool = [...figures]
  const out: FigureRecord[] = []
  while (out.length < count && pool.length > 0) {
    if (pool.length === 1) {
      out.push(pool.pop()!)
      break
    }
    const i = Math.floor(Math.random() * pool.length)
    out.push(pool.splice(i, 1)[0]!)
  }
  return out
}
