/**
 * Inventory of every public document: URL, Spanish and English title, and whether the English
 * version really exists (read with fallback off, so an untranslated field comes back empty).
 * Writes JSON for scripts/content-report.py. Run with:
 *
 *   pnpm payload run scripts/content-inventory.ts [out.json]
 */
import config from '@payload-config'
import { writeFile } from 'node:fs/promises'
import { getPayload, type CollectionSlug } from 'payload'
import { cicloUrl, postUrl } from '../src/lib/urls'

const out = process.argv.find((a) => a.endsWith('.json')) ?? 'data/report/inventory.json'
const payload = await getPayload({ config })

type Row = {
  type: string
  id: number | string
  url: string
  status: string
  titleEs: string
  titleEn: string
  /** translated | title-only | copy-of-es | missing | not-localized */
  en: string
  updatedAt?: string
  parent?: string
}

/** Plain text of a value (rich text, blocks, arrays…): used to compare the two languages. */
const textOf = (v: unknown): string => {
  if (v == null) return ''
  if (typeof v === 'string') return v
  if (Array.isArray(v)) return v.map(textOf).join(' ')
  if (typeof v === 'object') {
    const o = v as Record<string, unknown>
    if (typeof o.text === 'string') return o.text
    return Object.entries(o)
      .filter(([k]) => !['id', 'blockType', 'blockName', 'type', 'format', 'version', 'direction'].includes(k))
      .map(([, x]) => textOf(x))
      .join(' ')
  }
  return ''
}
const norm = (s: string) => s.replace(/\s+/g, ' ').trim()

/** Classifies the English version from the fields read in each language (no fallback). */
function enStatus(es: { title: string; body: string }, en: { title: string; body: string }) {
  const [tEs, tEn, bEs, bEn] = [es.title, en.title, es.body, en.body].map(norm)
  if (!tEn && !bEn) return 'missing'
  if (bEs && bEn && bEs === bEn && tEs === tEn) return 'copy-of-es'
  if (bEs && !bEn) return 'title-only'
  return 'translated'
}

async function all(collection: CollectionSlug, locale: 'es' | 'en', depth = 1) {
  const { docs } = await payload.find({
    collection,
    locale,
    fallbackLocale: false as never,
    limit: 0,
    depth,
    draft: true,
    pagination: false,
  })
  return docs as unknown as Doc[]
}

// Documents of any collection, read loosely: only a few known fields are used.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>

const rows: Row[] = []

async function collect(
  type: string,
  collection: CollectionSlug,
  pick: (d: Doc) => { title: string; body: unknown },
  url: (d: Doc) => string,
  extra: (d: Doc) => Partial<Row> = () => ({}),
) {
  const es = await all(collection, 'es')
  const en = new Map((await all(collection, 'en')).map((d) => [d.id, d]))
  for (const d of es) {
    const e = en.get(d.id) ?? {}
    const a = pick(d)
    const b = pick(e)
    rows.push({
      type,
      id: d.id,
      url: url(d),
      status: d._status ?? 'published',
      titleEs: a.title ?? '',
      titleEn: b.title ?? '',
      en: enStatus({ title: a.title ?? '', body: textOf(a.body) }, { title: b.title ?? '', body: textOf(b.body) }),
      updatedAt: d.updatedAt,
      ...extra(d),
    })
  }
}

// Static routes
for (const [url, es, en] of [
  ['/', 'Portada', 'Home'],
  ['/blog', 'Blog', 'Blog'],
  ['/oferta-educativa', 'Oferta educativa', 'Courses'],
  ['/proyectos', 'Proyectos finales', 'Final projects'],
  ['/buscar', 'Buscar', 'Search'],
])
  rows.push({ type: 'route', id: url, url, status: 'published', titleEs: es, titleEn: en, en: 'translated' })

await collect(
  'page',
  'pages',
  (d) => ({ title: d.titulo, body: d.layout }),
  (d) => d.breadcrumbs?.at(-1)?.url ?? `/${d.slug}`,
  (d) => ({ parent: d.breadcrumbs?.at(-2)?.url ?? '' }),
)
await collect(
  'post',
  'posts',
  (d) => ({ title: d.titulo, body: [d.extracto, d.contenido] }),
  (d) => postUrl(d as never),
  (d) => ({ parent: typeof d.blog === 'object' ? (d.blog.ruta ? `/${d.blog.ruta}` : '/blog') : '' }),
)
await collect(
  'cycle',
  'ciclos',
  (d) => ({ title: d.nombre, body: [d.titulacion, d.resumen, d.descripcion, d.salidas, d.modulos] }),
  (d) => cicloUrl(d as never),
  (d) => ({ parent: typeof d.area === 'object' ? `/oferta-educativa/${d.area.slug}` : '' }),
)
await collect(
  'area',
  'areas',
  (d) => ({ title: d.nombre, body: null }),
  (d) => `/oferta-educativa/${d.slug}`,
)
await collect(
  'procedure',
  'tramites',
  (d) => ({ title: d.titulo, body: [d.resumen, d.requisitos, d.procedimiento] }),
  (d) => `/la-escuela-de-arte-numero-diez/secretaria/${d.slug}`,
)
await collect(
  'blog',
  'blogs',
  (d) => ({ title: d.nombre, body: d.descripcion }),
  (d) => (d.ruta ? `/${d.ruta}` : '/blog'),
)
await collect(
  'category',
  'categorias',
  (d) => ({ title: d.nombre, body: null }),
  (d) => `/blog/category/${d.slug}`,
)
// Final projects are not localized: one row, marked as such.
for (const d of await all('proyectos', 'es'))
  rows.push({
    type: 'project',
    id: d.id,
    url: `/proyectos/${d.slug}`,
    status: d._status ?? 'published',
    titleEs: d.titulo,
    titleEn: '',
    en: 'not-localized',
    updatedAt: d.updatedAt,
    parent: typeof d.ciclo === 'object' && d.ciclo ? cicloUrl(d.ciclo) : '',
  })

const { mkdir } = await import('node:fs/promises')
await mkdir(out.split('/').slice(0, -1).join('/') || '.', { recursive: true })
await writeFile(out, JSON.stringify(rows, null, 1))
console.log(`${rows.length} documents → ${out}`)
process.exit(0)
