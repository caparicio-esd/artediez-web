import 'server-only'
import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { getPayload, type CollectionSlug, type Where } from 'payload'
import type { Locale } from '@/lib/i18n'
import { cicloUrl, postUrl } from '@/lib/urls'

/**
 * Data layer of the /next-ui explorer: the same paths as the public site, resolved straight
 * against the Local API (published documents only, no cache) and enriched with every relation
 * the data model knows, so the information architecture can be checked page by page.
 */

// Documents travel as loose records: this UI shows whatever fields each collection has.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Doc = Record<string, any>

export const payload = () => getPayload({ config })
const published: Where = { _status: { equals: 'published' } }
const pub = (...where: Where[]): Where => ({ and: [published, ...where] })

export async function find(collection: CollectionSlug, locale: Locale, where: Where = {}, opts: { limit?: number; page?: number; sort?: string; depth?: number } = {}) {
  const versioned = ['pages', 'posts', 'ciclos', 'proyectos', 'tramites'].includes(collection)
  return (await payload()).find({
    collection,
    locale,
    where: versioned ? pub(where) : where,
    limit: opts.limit ?? 100,
    page: opts.page ?? 1,
    sort: opts.sort,
    depth: opts.depth ?? 1,
  }) as Promise<{ docs: Doc[]; totalDocs: number; totalPages: number; page?: number }>
}
const one = async (c: CollectionSlug, l: Locale, w: Where, depth = 2) => (await find(c, l, w, { limit: 1, depth })).docs[0] ?? null

/** True when the field has its own English value (read without fallback). */
export async function hasEnglish(collection: CollectionSlug, id: number, field: string) {
  const d = (await (await payload()).findByID({ collection, id, locale: 'en', fallbackLocale: false as never, depth: 0, draft: false })) as Doc
  return Boolean(d?.[field])
}

/* ------------------------------------------------------------------ URLs */

export const pageUrl = (p: Doc) => p.breadcrumbs?.at(-1)?.url ?? `/${p.slug}`
export const areaUrl = (a: Doc) => `/oferta-educativa/${a.slug}`
export const blogUrl = (b: Doc) => (b.ruta ? `/${b.ruta}` : '/blog')
export const tramiteUrl = (t: Doc) => `/la-escuela-de-arte-numero-diez/secretaria/${t.slug}`
export const proyectoUrl = (p: Doc) => `/proyectos/${p.slug}`
export const categoriaUrl = (c: Doc) => `/blog/category/${c.slug}`
export { cicloUrl, postUrl }

/** Canonical path of any document, by collection. */
export function urlOf(collection: string, d: Doc): string {
  switch (collection) {
    case 'pages':
      return pageUrl(d)
    case 'posts':
      return postUrl(d as never)
    case 'ciclos':
      return cicloUrl(d as never)
    case 'areas':
      return areaUrl(d)
    case 'blogs':
      return blogUrl(d)
    case 'tramites':
      return tramiteUrl(d)
    case 'proyectos':
      return proyectoUrl(d)
    case 'categorias':
      return categoriaUrl(d)
    default:
      return `/_/${collection}/${d.id}`
  }
}

export const titleOf = (d: Doc | null | undefined): string =>
  !d || typeof d !== 'object' ? '' : (d.titulo ?? d.nombre ?? d.filename ?? d.slug ?? `#${d.id}`)

/* ------------------------------------------------------------------ resolution */

const SECRETARIA = ['la-escuela-de-arte-numero-diez', 'secretaria']

export type Resolved =
  | { kind: 'home' }
  | { kind: 'search'; q: string }
  | { kind: 'list'; collection: CollectionSlug }
  | { kind: 'record'; collection: CollectionSlug; id: number }
  | { kind: 'blog'; blog: Doc; page: number }
  | { kind: 'areas' }
  | { kind: 'proyectos' }
  | { kind: 'doc'; collection: CollectionSlug; doc: Doc }
  | null

export async function resolve(seg: string[], locale: Locale, q = ''): Promise<Resolved> {
  const [a, b, c] = seg
  if (!seg.length) return { kind: 'home' }
  // Explorer-only routes: /_/<collection> lists and /_/<collection>/<id> records.
  if (a === '_' && b) return c ? { kind: 'record', collection: b as CollectionSlug, id: Number(c) } : { kind: 'list', collection: b as CollectionSlug }
  if (a === 'buscar') return { kind: 'search', q }
  if (a === 'oferta-educativa') {
    if (!b) return { kind: 'areas' }
    if (c) {
      const doc = await one('ciclos', locale, { slug: { equals: c } }, 2)
      return doc ? { kind: 'doc', collection: 'ciclos', doc } : null
    }
    const doc = await one('areas', locale, { slug: { equals: b } })
    return doc ? { kind: 'doc', collection: 'areas', doc } : null
  }
  if (a === 'ciclos' && b) {
    const doc = await one('ciclos', locale, { slug: { equals: b } }, 2)
    return doc ? { kind: 'doc', collection: 'ciclos', doc } : null
  }
  if (a === 'proyectos') {
    if (!b) return { kind: 'proyectos' }
    const doc = await one('proyectos', locale, { slug: { equals: b } })
    return doc ? { kind: 'doc', collection: 'proyectos', doc } : null
  }
  if (a === 'blog') {
    if (b === 'category' && c) {
      const doc = await one('categorias', locale, { slug: { equals: c } })
      return doc ? { kind: 'doc', collection: 'categorias', doc } : null
    }
    const main = await one('blogs', locale, { or: [{ ruta: { exists: false } }, { ruta: { equals: '' } }] })
    if (!b || (b === 'page' && c)) return main ? { kind: 'blog', blog: main, page: Number(c) || 1 } : null
    const doc = await one('posts', locale, { slug: { equals: b } }, 2)
    return doc ? { kind: 'doc', collection: 'posts', doc } : null
  }
  const blog = await one('blogs', locale, { ruta: { equals: a } })
  if (blog) {
    if (seg.length === 1) return { kind: 'blog', blog, page: 1 }
    if (b === 'page' && c) return { kind: 'blog', blog, page: Number(c) || 1 }
    if (seg.length === 5) {
      const doc = await one('posts', locale, { slug: { equals: seg[4] } }, 2)
      return doc ? { kind: 'doc', collection: 'posts', doc } : null
    }
    return null
  }
  if (seg.length === 3 && a === SECRETARIA[0] && b === SECRETARIA[1]) {
    const doc = await one('tramites', locale, { slug: { equals: c } })
    if (doc) return { kind: 'doc', collection: 'tramites', doc }
  }
  // CMS pages: the path is matched in Spanish (breadcrumbs are localized, without fallback).
  const url = `/${seg.join('/')}`
  const { docs } = await find('pages', 'es', { 'breadcrumbs.url': { equals: url } }, { limit: 20, depth: 0 })
  const hit = docs.find((d) => d.breadcrumbs?.at(-1)?.url === url)
  if (!hit) return null
  const doc = await one('pages', locale, { id: { equals: hit.id } }, 2)
  return doc ? { kind: 'doc', collection: 'pages', doc } : null
}

/* ------------------------------------------------------------------ relations */

export type RelItem = { title: string; href: string; meta?: string; type?: string }
export type RelGroup = { label: string; items: RelItem[]; total?: number; more?: string }

const item = (collection: string, d: Doc, meta?: string): RelItem => ({ title: titleOf(d), href: urlOf(collection, d), meta, type: collection })
const fecha = (iso?: string) => (iso ? new Date(iso).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' }) : undefined)
const ids = (v: unknown): number[] => (Array.isArray(v) ? v : v ? [v] : []).map((x) => (typeof x === 'object' && x ? (x as Doc).id : x)).filter(Boolean)

/** Internal paths linked from a Lexical value (any depth). */
export function linksIn(value: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((v) => linksIn(v, out))
  else if (value && typeof value === 'object') {
    const o = value as Doc
    if ((o.type === 'link' || o.type === 'autolink') && typeof o.fields?.url === 'string' && o.fields.url.startsWith('/')) out.add(o.fields.url.split('#')[0])
    Object.values(o).forEach((v) => linksIn(v, out))
  }
  return out
}

/**
 * Documents whose rich text links to `url` (Spanish content), straight from the JSON columns.
 * Lexical stores links as `"url": "/path"`.
 */
export async function backlinks(url: string): Promise<RelItem[]> {
  const p = await payload()
  const needle = `%"url": "${url.replace(/[%_\\]/g, '\\$&')}"%`
  const db = (p.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: Doc[] }> } }).drizzle
  const { rows } = await db.execute(sql`
    select 'pages' as c, b._parent_id as id from pages_blocks_texto_rico b where b._locale = 'es' and b.contenido::text like ${needle}
    union select 'posts', l._parent_id from posts_locales l where l._locale = 'es' and l.contenido::text like ${needle}
    union select 'ciclos', l._parent_id from ciclos_locales l where l._locale = 'es' and l.descripcion::text like ${needle}
    union select 'tramites', l._parent_id from tramites_locales l where l._locale = 'es' and (l.requisitos::text like ${needle} or l.procedimiento::text like ${needle})
    limit 60`)
  const out: RelItem[] = []
  for (const c of ['pages', 'posts', 'ciclos', 'tramites'] as const) {
    const list = rows.filter((r) => r.c === c).map((r) => Number(r.id))
    if (!list.length) continue
    const { docs } = await find(c, 'es', { id: { in: list } }, { limit: 60, depth: 1 })
    out.push(...docs.map((d) => item(c, d)))
  }
  return out
}

/** Menu entries (header and footer) that point at the URL. */
async function menuRefs(url: string, locale: Locale): Promise<RelItem[]> {
  const p = await payload()
  const [header, footer] = await Promise.all([
    p.findGlobal({ slug: 'header', locale, depth: 1 }) as Promise<Doc>,
    p.findGlobal({ slug: 'footer', locale, depth: 1 }) as Promise<Doc>,
  ])
  const out: RelItem[] = []
  for (const top of header.nav ?? []) {
    if (top.url === url) out.push({ title: top.label, href: '/', meta: 'Menú principal', type: 'menu' })
    for (const ch of top.children ?? []) if (ch.url === url) out.push({ title: `${top.label} › ${ch.label}`, href: '/', meta: 'Menú principal', type: 'menu' })
  }
  for (const col of footer.columnas ?? [])
    for (const l of col.enlaces ?? []) if (l.url === url) out.push({ title: `${col.titulo ?? ''} › ${l.label}`, href: '/', meta: 'Pie de página', type: 'menu' })
  return out
}

/** Every relation of a document, grouped for the side panel. */
export async function relationsOf(collection: CollectionSlug, d: Doc, locale: Locale): Promise<RelGroup[]> {
  const groups: RelGroup[] = []
  const add = (label: string, items: RelItem[], extra: Partial<RelGroup> = {}) => {
    if (items.length) groups.push({ label, items, ...extra })
  }
  const url = urlOf(collection, d)

  switch (collection) {
    case 'pages': {
      const crumbs = (d.breadcrumbs ?? []).slice(0, -1)
      add('Ruta', crumbs.map((c: Doc) => ({ title: c.label, href: c.url, type: 'pages' })))
      const parentId = typeof d.parent === 'object' ? d.parent?.id : d.parent
      const children = await find('pages', locale, { parent: { equals: d.id } }, { limit: 100, sort: 'titulo', depth: 0 })
      add('Subpáginas', children.docs.map((c) => item('pages', c)), { total: children.totalDocs })
      if (parentId) {
        const sib = await find('pages', locale, { and: [{ parent: { equals: parentId } }, { id: { not_equals: d.id } }] }, { limit: 50, sort: 'titulo', depth: 0 })
        add('Páginas hermanas', sib.docs.map((c) => item('pages', c)), { total: sib.totalDocs })
      }
      // Lists configured in the page blocks
      for (const b of d.layout ?? []) {
        if (b.blockType === 'listaDocumentos' && b.documentos?.length)
          add(`Bloque: ${b.titulo || 'Documentos'}`, b.documentos.map((x: Doc) => ({ title: titleOf(x), href: `/_/documentos/${x.id}`, meta: x.tipo, type: 'documentos' })))
        if (b.blockType === 'listaPosts') {
          const w: Where[] = []
          if (b.blog) w.push({ blog: { equals: ids(b.blog)[0] } })
          if (b.categoria) w.push({ categorias: { in: ids(b.categoria) } })
          if (b.area) w.push({ areas: { in: ids(b.area) } })
          const r = await find('posts', locale, { and: w }, { limit: b.limite ?? 6, sort: '-publishedAt', depth: 1 })
          add(`Bloque: ${b.titulo || 'Noticias'}`, r.docs.map((x) => item('posts', x, fecha(x.publishedAt))), { total: r.totalDocs })
        }
        if (b.blockType === 'listaCiclos') {
          const r = await find('ciclos', locale, b.area ? { area: { equals: ids(b.area)[0] } } : {}, { limit: 50, depth: 1 })
          add(`Bloque: ${b.titulo || 'Ciclos'}`, r.docs.map((x) => item('ciclos', x)))
        }
        if (b.blockType === 'listaTramites') {
          const r = await find('tramites', locale, b.categoria ? { categoria: { equals: b.categoria } } : {}, { limit: 50, sort: 'orden', depth: 0 })
          add(`Bloque: ${b.titulo || 'Trámites'}`, r.docs.map((x) => item('tramites', x)))
        }
        if (b.blockType === 'listaPartners') {
          const r = await find('partners', locale, {}, { limit: 100, sort: 'pais', depth: 0 })
          add('Bloque: Partners', r.docs.map((x) => ({ title: x.nombre, href: `/_/partners/${x.id}`, meta: x.pais, type: 'partners' })))
        }
      }
      break
    }
    case 'posts': {
      const blog = typeof d.blog === 'object' ? d.blog : null
      if (blog) add('Blog', [item('blogs', blog)])
      add('Categorías', (d.categorias ?? []).filter((x: unknown) => typeof x === 'object').map((x: Doc) => item('categorias', x)))
      add('Áreas', (d.areas ?? []).filter((x: unknown) => typeof x === 'object').map((x: Doc) => item('areas', x)))
      add('Ciclos', (d.ciclos ?? []).filter((x: unknown) => typeof x === 'object').map((x: Doc) => item('ciclos', x)))
      add('Adjuntos', (d.adjuntos ?? []).filter((x: unknown) => typeof x === 'object').map((x: Doc) => ({ title: titleOf(x), href: `/_/documentos/${x.id}`, type: 'documentos' })))
      const cats = ids(d.categorias)
      if (cats.length) {
        const r = await find('posts', locale, { and: [{ categorias: { in: cats } }, { id: { not_equals: d.id } }] }, { limit: 6, sort: '-publishedAt' })
        add('Misma categoría', r.docs.map((x) => item('posts', x, fecha(x.publishedAt))), { total: r.totalDocs })
      }
      if (blog && d.publishedAt) {
        const [prev, next] = await Promise.all([
          find('posts', locale, { and: [{ blog: { equals: blog.id } }, { publishedAt: { less_than: d.publishedAt } }] }, { limit: 1, sort: '-publishedAt' }),
          find('posts', locale, { and: [{ blog: { equals: blog.id } }, { publishedAt: { greater_than: d.publishedAt } }] }, { limit: 1, sort: 'publishedAt' }),
        ])
        add('Secuencia en el blog', [
          ...prev.docs.map((x) => item('posts', x, `← anterior · ${fecha(x.publishedAt)}`)),
          ...next.docs.map((x) => item('posts', x, `siguiente → · ${fecha(x.publishedAt)}`)),
        ])
      }
      break
    }
    case 'ciclos': {
      const area = typeof d.area === 'object' ? d.area : null
      if (area) {
        add('Área', [item('areas', area)])
        const sib = await find('ciclos', locale, { and: [{ area: { equals: area.id } }, { id: { not_equals: d.id } }] }, { limit: 50 })
        add('Otros ciclos del área', sib.docs.map((x) => item('ciclos', x, x.nivel)))
      }
      const docs = [d.planEstudios && ['Plan de estudios', d.planEstudios], d.folleto && ['Folleto', d.folleto], ...(d.horarios ?? []).map((h: Doc) => [`Horario ${titleOf(h.curso)} ${h.grupo ?? ''}`, h.documento])]
        .filter((x): x is [string, Doc] => Boolean(x && typeof x[1] === 'object' && x[1]))
      add('Documentos', docs.map(([m, x]) => ({ title: titleOf(x), href: `/_/documentos/${x.id}`, meta: m, type: 'documentos' })))
      const [proy, posts] = await Promise.all([
        find('proyectos', locale, { ciclo: { equals: d.id } }, { limit: 20 }),
        find('posts', locale, { ciclos: { in: [d.id] } }, { limit: 10, sort: '-publishedAt' }),
      ])
      add('Proyectos finales', proy.docs.map((x) => item('proyectos', x)), { total: proy.totalDocs })
      add('Noticias del ciclo', posts.docs.map((x) => item('posts', x, fecha(x.publishedAt))), { total: posts.totalDocs })
      break
    }
    case 'areas': {
      const [ciclos, blogs, posts, partners, proy] = await Promise.all([
        find('ciclos', locale, { area: { equals: d.id } }, { limit: 50 }),
        find('blogs', locale, { area: { equals: d.id } }),
        find('posts', locale, { areas: { in: [d.id] } }, { limit: 10, sort: '-publishedAt' }),
        find('partners', locale, { areas: { in: [d.id] } }, { limit: 50 }),
        find('proyectos', locale, { area: { equals: d.id } }, { limit: 20 }),
      ])
      add('Ciclos', ciclos.docs.map((x) => item('ciclos', x, x.nivel)))
      add('Blogs del área', blogs.docs.map((x) => item('blogs', x)))
      add('Noticias etiquetadas', posts.docs.map((x) => item('posts', x, fecha(x.publishedAt))), { total: posts.totalDocs })
      add('Proyectos', proy.docs.map((x) => item('proyectos', x)), { total: proy.totalDocs })
      add('Partners', partners.docs.map((x) => ({ title: x.nombre, href: `/_/partners/${x.id}`, meta: x.pais, type: 'partners' })))
      break
    }
    case 'categorias': {
      const r = await find('posts', locale, { categorias: { in: [d.id] } }, { limit: 0, depth: 1 })
      const byBlog = new Map<string, number>()
      for (const p of r.docs) byBlog.set(titleOf(p.blog), (byBlog.get(titleOf(p.blog)) ?? 0) + 1)
      add('Usada en blogs', [...byBlog].map(([t, n]) => ({ title: t, href: '#', meta: `${n} entradas`, type: 'blogs' })))
      break
    }
    case 'blogs': {
      if (typeof d.area === 'object' && d.area) add('Área', [item('areas', d.area)])
      add('Menú del blog', (d.menu ?? []).map((m: Doc) => ({ title: m.label, href: m.url, type: 'menu' })))
      break
    }
    case 'tramites': {
      add('Formularios', (d.formularios ?? []).filter((x: unknown) => typeof x === 'object').map((x: Doc) => ({ title: titleOf(x), href: `/_/documentos/${x.id}`, type: 'documentos' })))
      const r = await find('tramites', locale, { and: [{ categoria: { equals: d.categoria } }, { id: { not_equals: d.id } }] }, { limit: 50, sort: 'orden', depth: 0 })
      add('Misma categoría', r.docs.map((x) => item('tramites', x)))
      break
    }
    case 'proyectos': {
      if (typeof d.ciclo === 'object' && d.ciclo) {
        add('Ciclo', [item('ciclos', d.ciclo)])
        const r = await find('proyectos', locale, { and: [{ ciclo: { equals: d.ciclo.id } }, { id: { not_equals: d.id } }] }, { limit: 20 })
        add('Otros proyectos del ciclo', r.docs.map((x) => item('proyectos', x)))
      }
      if (typeof d.area === 'object' && d.area) add('Área', [item('areas', d.area)])
      if (typeof d.memoria === 'object' && d.memoria) add('Memoria', [{ title: titleOf(d.memoria), href: `/_/documentos/${d.memoria.id}`, type: 'documentos' }])
      break
    }
  }

  // Outgoing links from the content and incoming ones from other documents and menus
  const out = [...linksIn([d.layout, d.contenido, d.descripcion, d.requisitos, d.procedimiento])].filter((u) => u !== url)
  add('Enlaza a', out.slice(0, 40).map((u) => ({ title: u, href: u, type: 'link' })), { total: out.length })
  if (!['categorias', 'blogs'].includes(collection)) {
    const [inc, menus] = await Promise.all([backlinks(url), menuRefs(url, locale)])
    add('Enlazado desde', inc.filter((x) => x.href !== url))
    add('En menús', menus)
  }
  return groups
}
