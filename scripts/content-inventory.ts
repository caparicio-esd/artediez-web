/**
 * Inventory of every public document in the IA v1.5 Information Architecture:
 * canonical URL, Spanish and English title, and whether the English version
 * really exists (read with `fallbackLocale: false`).
 *
 * Writes JSON for `scripts/content-report.py`. Run with:
 *   pnpm payload run scripts/content-inventory.ts [out.json]
 */
import config from '@payload-config'
import { mkdir, writeFile } from 'node:fs/promises'
import { getPayload, type CollectionSlug } from 'payload'
import {
  actualidadUrl,
  avisoUrl,
  familiaUrl,
  historiaUrl,
  programaUrl,
  tramiteUrl,
} from '../src/lib/urls'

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

function enStatus(es: { title: string; body: string }, en: { title: string; body: string }) {
  const [tEs, tEn, bEs, bEn] = [es.title, en.title, es.body, en.body].map(norm)
  if (!tEn && !bEn) return 'missing'
  if (bEs && bEn && bEs === bEn && tEs === tEn) return 'copy-of-es'
  if (bEs && !bEn) return 'title-only'
  return 'translated'
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Doc = Record<string, any>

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
      en: enStatus(
        { title: a.title ?? '', body: textOf(a.body) },
        { title: b.title ?? '', body: textOf(b.body) },
      ),
      updatedAt: d.updatedAt,
      ...extra(d),
    })
  }
}

// Canonical IA v1.5 main routes (7 menu entries + /tablon + /empresas)
for (const [url, es, en] of [
  ['/', 'Portada', 'Home'],
  ['/estudios', 'Estudios', 'Studies'],
  ['/acceso-y-tramites', 'Acceso y trámites', 'Admissions & procedures'],
  ['/estudiantes', 'Estudiantes', 'Students'],
  ['/tablon', 'Tablón', 'Notice board'],
  ['/proyectos', 'Proyectos', 'Student projects'],
  ['/actualidad', 'Actualidad', 'News & events'],
  ['/escuela', 'Escuela', 'About the school'],
  ['/internacional', 'Internacional', 'International & Erasmus+'],
  ['/empresas', 'Empresas', 'Companies & internships'],
]) {
  rows.push({ type: 'route', id: url, url, status: 'published', titleEs: es, titleEn: en, en: 'translated' })
}

await collect(
  'family',
  'familias',
  (d) => ({ title: d.nombre, body: [d.resumen, d.descripcion] }),
  (d) => familiaUrl(d.slug),
)
await collect(
  'programme',
  'programas-reglados',
  (d) => ({ title: d.nombre, body: [d.titulacionOficial, d.resumen, d.descripcion, d.salidasProfesionales] }),
  (d) => programaUrl(d as never),
  () => ({ parent: '/estudios' }),
)
await collect(
  'short-course',
  'cursos-cortos',
  (d) => ({ title: d.titulo, body: [d.resumen, d.contenido] }),
  (d) => `/cursos/${d.slug}`,
)
await collect(
  'procedure',
  'tramites',
  (d) => ({ title: d.titulo, body: [d.resumen, d.paraQuien, d.requisitos, d.comoPresentarlo, d.casuisticas] }),
  (d) => tramiteUrl(d as never),
  () => ({ parent: '/acceso-y-tramites' }),
)
await collect(
  'notice',
  'avisos',
  (d) => ({ title: d.titulo, body: [d.resumen, d.contenido] }),
  (d) => avisoUrl(d as never),
  () => ({ parent: '/tablon' }),
)
await collect(
  'actualidad',
  'actualidad',
  (d) => ({ title: d.titulo, body: [d.extracto, d.contenido] }),
  (d) => actualidadUrl(d as never),
  () => ({ parent: '/actualidad' }),
)
await collect(
  'project',
  'proyectos',
  (d) => ({ title: d.titulo, body: [d.resumen, d.descripcion] }),
  (d) => `/proyectos/${d.slug}`,
  () => ({ parent: '/proyectos' }),
)
await collect(
  'history',
  'capitulos-historia',
  (d) => ({ title: d.titulo, body: [d.periodo, d.contenido] }),
  (d) => historiaUrl(d as never),
  () => ({ parent: '/escuela' }),
)
await collect(
  'page',
  'pages',
  (d) => ({ title: d.titulo, body: d.layout }),
  (d) => d.breadcrumbs?.at(-1)?.url ?? `/${d.slug}`,
  (d) => ({ parent: d.breadcrumbs?.at(-2)?.url ?? '' }),
)

await mkdir(out.split('/').slice(0, -1).join('/') || '.', { recursive: true })
await writeFile(out, JSON.stringify(rows, null, 1))
console.log(`${rows.length} documents → ${out}`)
process.exit(0)
