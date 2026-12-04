/**
 * Imports the real artediez.es content into Payload from the cache that
 * `node scripts/wp-export.mjs` leaves in data/wp/. Run with `pnpm seed:wp`.
 *
 * What it does, in order:
 *   1. Categories (every site) → categorias, matched by slug.
 *   2. Home slider / header images → portada global.
 *   3. Pages (nested, same paths as WordPress) → pages, with the HTML converted to Lexical.
 *      The course tree (/oferta-educativa/…) becomes areas + ciclos instead: titles, duration,
 *      schedule, careers, description and the hours table parsed into modules.
 *   4. Posts of the main blog and of each area blog → posts, same slugs and dates.
 *   5. English pages (WPML) → the `en` locale of the matching Spanish page or cycle, plus a
 *      redirect from each old English URL to its new address.
 *   6. Prunes demo content that does not exist on the real site, old versions, unreferenced
 *      files and stray uploads (src/seed/prune.ts; skip with --no-prune).
 *   7. Links: every link to the site stored in rich text (any locale or version) made relative.
 *   8. Dates: every post, page, cycle and file keeps WordPress's creation and modification dates.
 *
 * Posts get their taxonomy from WordPress: blog, categories, and the areas and cycles their
 * categories and tags name (plus the blog's area). Pages have no taxonomy in WordPress.
 *
 * Links to the site itself are stored relative. Own files that could not be imported keep their
 * WordPress path (/wp-content/uploads/…), which next.config.ts redirects to LEGACY_FILES_URL.
 *
 * Images and PDFs referenced by the content are downloaded once (data/wp/files/) and uploaded
 * to media/documentos; data/wp/uploaded.json maps source URLs to Payload ids so reruns reuse them.
 * Idempotent: every document is matched by slug/path and updated in place.
 */
import config from '@payload-config'
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { JSDOM } from 'jsdom'
import { sql } from '@payloadcms/db-postgres'
import { getPayload, type Where } from 'payload'
import { slugify } from '../fields/slug'
import { relUrl } from '../lib/urls'
import { pruneDatabase } from './prune'

const DATA = path.resolve('data/wp')
const SITES = ['main', 'international', 'industrial', 'moda', 'interiores', 'grafico', 'blog-alumnos'] as const
const ORIGIN = /^https?:\/\/(?:www\.)?artediez\.es/i
const UA = 'artediez-web content migration'
const prune = !process.argv.includes('--no-prune')
const ctx = { disableRevalidate: true }

if (!existsSync(path.join(DATA, 'main/pages.json'))) {
  console.error('No export found. Run `node scripts/wp-export.mjs` first.')
  process.exit(1)
}

const payload = await getPayload({ config })
const log = (m: string) => payload.logger.info(`[wp] ${m}`)
const warn = (m: string) => payload.logger.warn(`[wp] ${m}`)
const editorConfig = await editorConfigFactory.default({ config: payload.config })

/* ================================================================== WordPress data */

type Rendered = { rendered: string }
type WPItem = {
  id: number
  slug: string
  link: string
  date_gmt: string
  modified_gmt?: string
  title: Rendered
  content: Rendered
  excerpt: Rendered
  parent?: number
  menu_order?: number
  featured_media: number
  categories?: number[]
  tags?: number[]
}
type WPMedia = {
  id: number
  date_gmt?: string
  modified_gmt?: string
  source_url: string
  alt_text: string
  title: Rendered
  media_details?: { sizes?: Record<string, { source_url: string; width: number }> }
}
type WPTerm = { id: number; name: string; slug: string; parent: number }

const read = async <T,>(site: string, name: string): Promise<T[]> => {
  const file = path.join(DATA, site, `${name}.json`)
  return existsSync(file) ? JSON.parse(await readFile(file, 'utf8')) : []
}

const text = (html: string) => new JSDOM(`<body>${html}</body>`).window.document.body.textContent?.replace(/\s+/g, ' ').trim() ?? ''
const pathOf = (link: string) => {
  const p = link.replace(ORIGIN, '').replace(/\/+$/, '')
  return p || '/'
}

/* ================================================================== files: download + upload */

const FILES = path.join(DATA, 'files')
const MAP_FILE = path.join(DATA, 'uploaded.json')
const uploaded: Record<string, number> = existsSync(MAP_FILE) ? JSON.parse(await readFile(MAP_FILE, 'utf8')) : {}
const saveMap = () => writeFile(MAP_FILE, JSON.stringify(uploaded, null, 1))

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  pdf: 'application/pdf',
}
const extOf = (url: string) => decodeURIComponent(new URL(url).pathname).split('.').pop()?.toLowerCase() ?? ''

/**
 * Local copy of WordPress's wp-content/uploads (e.g. from a hosting backup), used before
 * downloading. Multisite paths map as on the server: …/moda/wp-content/uploads/sites/5/x.jpg
 * → <dir>/sites/5/x.jpg. Set WP_UPLOADS_DIR, default data/wp/uploads.
 */
const UPLOADS_DIR = path.resolve(process.env.WP_UPLOADS_DIR || path.join(DATA, 'uploads'))

/** True when the bytes really are the expected type (not an HTML error or anti-bot page). */
const looksLike = (data: Buffer, mimetype: string) => {
  const h = data.subarray(0, 12)
  switch (mimetype) {
    case 'image/jpeg':
      return h[0] === 0xff && h[1] === 0xd8
    case 'image/png':
      return h.toString('latin1', 1, 4) === 'PNG'
    case 'image/gif':
      return h.toString('latin1', 0, 3) === 'GIF'
    case 'image/webp':
      return h.toString('latin1', 0, 4) === 'RIFF' && h.toString('latin1', 8, 12) === 'WEBP'
    case 'application/pdf':
      return h.toString('latin1', 0, 4) === '%PDF'
    default:
      return false
  }
}

const failed = new Set<string>()
let originBlocked = false // set once artediez.es answers a file request with something else
const missing = { count: 0, sample: [] as string[] }

/**
 * The file at `url`: from the local uploads copy, the download cache, or the network (cached in
 * data/wp/files). Null when it is unavailable or not what it claims to be (the live site answers
 * automated requests for wp-content files with an HTML anti-bot page; that is not worked around).
 */
async function download(url: string): Promise<{ data: Buffer; name: string; mimetype: string } | null> {
  const ext = extOf(url)
  const mimetype = MIME[ext]
  if (!mimetype || failed.has(url)) return null
  const base = decodeURIComponent(new URL(url).pathname.split('/').pop() ?? `file.${ext}`)
  const result = (data: Buffer) => ({ data, name: base.replace(/[^\w.-]+/g, '-'), mimetype })

  const rel = decodeURIComponent(new URL(url).pathname).split('/wp-content/uploads/')[1]
  if (rel && ORIGIN.test(url)) {
    const local = path.join(UPLOADS_DIR, rel)
    if (existsSync(local)) {
      const data = await readFile(local)
      if (looksLike(data, mimetype)) return result(data)
    }
  }

  const cached = path.join(FILES, `${createHash('sha1').update(url).digest('hex')}.${ext}`)
  if (existsSync(cached)) {
    const data = await readFile(cached)
    if (looksLike(data, mimetype)) return result(data)
  }
  const own = ORIGIN.test(url)
  try {
    if (own && originBlocked) throw new Error('artediez.es blocks automated file downloads')
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (!res.ok) throw new Error(String(res.status))
    const data = Buffer.from(await res.arrayBuffer())
    if (!looksLike(data, mimetype)) {
      if (own && !originBlocked) {
        originBlocked = true
        warn(`artediez.es answers file requests with ${res.headers.get('content-type')} (anti-bot page): its files are skipped. Put a copy of wp-content/uploads in ${UPLOADS_DIR} to import them.`)
      }
      throw new Error(`not a ${mimetype}`)
    }
    await mkdir(FILES, { recursive: true })
    await writeFile(cached, data)
    return result(data)
  } catch (err) {
    failed.add(url)
    missing.count++
    if (missing.sample.length < 10) missing.sample.push(`${url} (${(err as Error).message})`)
    return null
  }
}

/** Uploads (once) the file at `url` to media or documentos; returns the Payload id. */
async function upload(collection: 'media' | 'documentos', url: string, label: string): Promise<number | null> {
  const key = `${collection}:${url}`
  if (uploaded[key]) {
    const exists = await payload.findByID({ collection, id: uploaded[key], depth: 0, disableErrors: true })
    if (exists) return uploaded[key]
  }
  const file = await download(url)
  if (!file) return null
  if ((collection === 'media') !== file.mimetype.startsWith('image/')) return null
  try {
    const doc =
      collection === 'media'
        ? await payload.create({ collection, data: { alt: label || file.name }, file: { ...file, size: file.data.length }, context: ctx })
        : await payload.create({
            collection,
            data: { titulo: label || file.name, tipo: guessTipo(label + ' ' + file.name) },
            file: { ...file, size: file.data.length },
            context: ctx,
          })
    uploaded[key] = doc.id as number
    await saveMap()
    return doc.id as number
  } catch (err) {
    warn(`upload failed (${(err as Error).message}): ${url}`)
    return null
  }
}

const guessTipo = (s: string) => {
  const t = s.toLowerCase()
  if (/horario/.test(t)) return 'horario' as const
  if (/calendario/.test(t)) return 'calendario' as const
  if (/plan de estudios|bocm|boe/.test(t)) return 'plan-estudios' as const
  if (/folleto/.test(t)) return 'folleto' as const
  if (/solicitud|impreso|modelo|anexo|formulario/.test(t)) return 'formulario' as const
  if (/orden|decreto|resoluci|ley|normativa|instrucciones/.test(t)) return 'normativa' as const
  if (/protocolo/.test(t)) return 'protocolo' as const
  return 'institucional' as const
}

/** Run up to `n` downloads at a time so the per-document import later finds them cached. */
async function prefetch(urls: string[], n = 8) {
  const todo = [...new Set(urls)].filter((u) => MIME[extOf(u)])
  const probe = todo.find((u) => ORIGIN.test(u) && u.includes('/wp-content/uploads/'))
  if (probe) await download(probe) // detects the anti-bot answer before going parallel
  let i = 0
  let done = 0
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (i < todo.length) {
        await download(todo[i++])
        if (++done % 200 === 0) log(`downloaded ${done}/${todo.length}`)
      }
    }),
  )
}

/* ================================================================== HTML → Lexical */

const mediaById = new Map<number, WPMedia>()

/** Best URL for a WordPress attachment: a ~1500px rendition when there is one, else the original. */
const bestSize = (m: WPMedia) => {
  const sizes = m.media_details?.sizes ?? {}
  return (sizes['1536x1536'] ?? sizes.large ?? sizes.full)?.source_url ?? m.source_url
}

const absolute = (u: string) => (u.startsWith('//') ? `https:${u}` : u.startsWith('/') ? `https://artediez.es${u}` : u)
const isOwnUpload = (u: string) => ORIGIN.test(u) && u.includes('/wp-content/uploads/')

/** Public URL of an uploaded document (relative, as the site serves it). */
async function docUrl(id: number) {
  const d = await payload.findByID({ collection: 'documentos', id, depth: 0 })
  return relUrl(d.url)
}

/** Old English WordPress page → its Spanish counterpart (page path, cycle slug or area slug). */
const EN: Record<string, { page?: string; ciclo?: string; area?: string }> = {
  '/en': { page: '/home' },
  '/en/artediez-art-school': { page: '/la-escuela-de-arte-numero-diez' },
  '/en/artediez-art-school/forms': { page: '/la-escuela-de-arte-numero-diez/secretaria/impresos-y-solicitudes' },
  '/en/final-project': { page: '/proyecto-final' },
  '/en/awards': { page: '/premios' },
  '/en/legislation': { page: '/legislacion' },
  '/en/library': { page: '/biblioteca' },
  '/en/contact': { page: '/contacto' },
  '/en/international9': { page: '/internacional' },
  '/en/international9/incoming-students': { page: '/internacional/incoming-students' },
  '/en/schools-history': { page: '/historia-de-la-escuela' },
  '/en/schools-history/design-as-a-social-phenomenon': { page: '/historia-de-la-escuela/el-diseno-como-fenomeno-social' },
  '/en/schools-history/the-years-of-economic-development': { page: '/historia-de-la-escuela/los-anos-del-desarrollo-economico' },
  '/en/schools-history/the-postwar-years': { page: '/historia-de-la-escuela/los-anos-de-la-posguerra' },
  '/en/schools-history/the-school-at-pacifico-street': { page: '/historia-de-la-escuela/la-escuela-de-la-calle-del-pacifico' },
  '/en/schools-history/teaching-in-the-restoration-period': { page: '/historia-de-la-escuela/la-ensenanza-en-la-restauracion' },
  '/en/home/admission': { page: '/home/acceso' },
  '/en/home/admission/1-admission-conditions': { page: '/home/acceso/1-requisitos-de-acceso' },
  '/en/home/admission/1-admission-conditions/2-admission-test': { page: '/home/acceso/1-requisitos-de-acceso/2-sin-requisitos-de-acceso' },
  '/en/home/admission/1-admission-conditions/2-admission-test/3-specific-test': {
    page: '/home/acceso/1-requisitos-de-acceso/2-sin-requisitos-de-acceso/3b-parte-especifica',
  },
  '/en/home/admission/1-admission-conditions/6-test-exemptions': { page: '/home/acceso/1-requisitos-de-acceso/exencion-prueba-especifica' },
  '/en/courses/industrial-design': { area: 'area-de-diseno-industrial' },
  '/en/courses/graphic-design': { area: 'diseno-grafico' },
  '/en/courses/fashion-design': { area: 'diseno-de-moda' },
  '/en/courses/interior-design': { area: 'diseno-de-interiores' },
  '/en/courses/industrial-design/model-making': { ciclo: 'modelismo-y-maquetismo' },
  '/en/courses/industrial-design/industrial-model-building': { ciclo: 'modelismo-industrial' },
  '/en/courses/industrial-design/furniture-design': { ciclo: 'mobiliario' },
  '/en/courses/graphic-design/printmaking-and-engraving': { ciclo: 'grabado-y-estampacion' },
  '/en/courses/graphic-design/photography': { ciclo: 'fotografia-artistica' },
  '/en/courses/graphic-design/illustration': { ciclo: 'ilustracion' },
  '/en/courses/graphic-design/graphic-print': { ciclo: 'grafica-impresa' },
  '/en/courses/fashion-design/fashion-styling': { ciclo: 'estilismo-de-indumentaria' },
  '/en/courses/fashion-design/clothing-model-making': { ciclo: 'modelismo-de-indumentaria' },
  '/en/courses/interior-design/window-dressing': { ciclo: 'escaparatismo' },
  '/en/courses/interior-design/design-and-project-management-of-decorative-works': {
    ciclo: 'proyectos-y-direccion-de-obras-de-decoracion',
  },
  '/en/courses/interior-design/ephemeral-architecture': { ciclo: 'arquitectura-efimera' },
  '/en/courses': {}, // the /en/oferta-educativa route lists the courses
}

/** Old WordPress URL → path on the new site (same paths, except a few renamed routes). */
function localHref(href: string): string {
  if (!ORIGIN.test(href)) return href // external: kept as is
  let p = href.replace(ORIGIN, '') || '/'
  if (p.includes('/wp-content/')) return p // own file not imported: next.config.ts redirects it
  p = p.replace(/^\/blog\/categoria-proyectos\/([\w-]+)\/?$/, '/proyectos?ciclo=$1')
  p = p.replace(/^\/noticias\/?$/, '/blog')
  p = p.length > 1 ? p.replace(/\/(?=$|[?#])/, '') : p
  // Old English pages: point straight at the new /en path (cycles keep their redirect).
  const en = EN[p]
  if (en?.page) return en.page === '/home' ? '/en' : `/en${en.page}`
  if (en?.area) return `/en/oferta-educativa/${en.area}`
  return p
}

const safeDecode = (u: string) => {
  try {
    return decodeURIComponent(u)
  } catch {
    return u
  }
}
/**
 * A relative URL with its non-ASCII characters percent-encoded. The editor's converter encodes a
 * relative URL with accents as a whole, slashes included (/wp-content/… → %2Fwp-content%2F…).
 */
const encodePath = (u: string) => (u.startsWith('/') || /^%2F/i.test(u) ? encodeURI(safeDecode(u)) : u)

/**
 * Cleans WordPress HTML and converts it to a Lexical editor state:
 * images → uploads in media (hoisted out of paragraphs/figures, the editor keeps them as blocks),
 * own PDFs → documentos, internal links → relative paths, embeds → plain links.
 */
async function richText(html: string) {
  const dom = new JSDOM(`<body>${html}</body>`)
  const doc = dom.window.document
  const body = doc.body
  body.querySelectorAll('script, style, noscript, form, input, button, .screen-reader-text').forEach((n) => n.remove())

  // Embeds (YouTube, Vimeo, Spotify…) have no node in the editor: keep a link to them.
  for (const f of [...body.querySelectorAll('iframe')]) {
    const src = f.getAttribute('src') || f.getAttribute('data-lazy-src') || ''
    const p = doc.createElement('p')
    if (src && !src.startsWith('about:')) {
      const a = doc.createElement('a')
      a.href = src.replace(/youtube(-nocookie)?\.com\/embed\/([\w-]+).*/, 'youtube.com/watch?v=$2')
      a.textContent = /youtu/.test(src) ? '▶ Ver vídeo en YouTube' : /vimeo/.test(src) ? '▶ Ver vídeo en Vimeo' : src
      p.append(a)
    }
    ;(f.closest('figure') ?? f).replaceWith(p)
  }

  // Captions become an italic paragraph under the image.
  for (const cap of [...body.querySelectorAll('figcaption')]) {
    const p = doc.createElement('p')
    const em = doc.createElement('em')
    em.textContent = cap.textContent?.trim() ?? ''
    p.append(em)
    const fig = cap.closest('figure')
    cap.remove()
    if (em.textContent) (fig ?? cap).after(p)
  }

  // Images: upload, then hoist each top-level block's images out of it.
  for (const top of [...body.children]) {
    const imgs = [...(top.tagName === 'IMG' ? [top] : top.querySelectorAll('img'))]
    if (!imgs.length) continue
    const replacements: Element[] = []
    for (const img of imgs) {
      const src = img.getAttribute('data-lazy-src') || img.getAttribute('src') || ''
      if (!src || src.startsWith('data:')) continue
      // A link around the image usually points at the full-size file: use it when it's an image.
      const link = img.closest('a')?.getAttribute('href') ?? ''
      const url = absolute(/\.(jpe?g|png|gif|webp)$/i.test(link) && isOwnUpload(absolute(link)) ? link : src)
      const id = await upload('media', url, img.getAttribute('alt') ?? '')
      if (!id) continue
      const node = doc.createElement('img')
      node.setAttribute('data-lexical-upload-id', String(id))
      node.setAttribute('data-lexical-upload-relation-to', 'media')
      replacements.push(node)
    }
    imgs.forEach((img) => (img.closest('a')?.querySelector('img') === img && !img.closest('a')?.textContent?.trim() ? img.closest('a')! : img).remove())
    if (!top.isConnected) {
      body.append(...replacements)
    } else if (!top.textContent?.trim() && !top.querySelector('table, a[href]')) {
      top.replaceWith(...replacements)
    } else {
      top.after(...replacements)
    }
  }

  // Links. Anchors without href (old named anchors) would become empty links: keep their text.
  for (const a of [...body.querySelectorAll('a:not([href])')]) a.replaceWith(...a.childNodes)
  for (const a of [...body.querySelectorAll('a[href]')]) {
    let href = absolute((a.getAttribute('href') ?? '').trim())
    a.removeAttribute('target')
    a.removeAttribute('rel')
    // The editor only accepts real URLs: fix "www.x.com", drop links it would reject.
    if (/^www\./i.test(href)) href = `https://${href}`
    href = href.replace(/ /g, '%20')
    if (!/^(https?:\/\/[^\s/]+\.[^\s]*|mailto:\S+@\S+|tel:[\d+ ()-]+|\/\S*|#\S*)$/i.test(href)) {
      a.replaceWith(...a.childNodes)
      continue
    }
    a.setAttribute('href', href)
    if (/\.pdf($|\?)/i.test(href)) {
      const id = await upload('documentos', href.split('?')[0], a.textContent?.trim() || '')
      a.setAttribute('href', id ? await docUrl(id) : localHref(href))
    } else if (isOwnUpload(href) && /\.(jpe?g|png|gif|webp)$/i.test(href)) {
      const id = await upload('media', href, a.textContent?.trim() || '')
      const m = id ? await payload.findByID({ collection: 'media', id, depth: 0 }) : null
      a.setAttribute('href', m ? relUrl(m.url) : localHref(href))
    } else if (ORIGIN.test(href)) {
      a.setAttribute('href', localHref(href))
    }
    a.setAttribute('href', encodePath(a.getAttribute('href') ?? ''))
  }

  // Tidy: drop empty paragraphs and WordPress shortcodes.
  body.querySelectorAll('p').forEach((p) => {
    if (!p.textContent?.replace(/ /g, '').trim() && !p.querySelector('img, a')) p.remove()
  })
  body.innerHTML = body.innerHTML.replace(/\[\/?[a-z_]+[^\]]*\]/g, '')

  const state = convertHTMLToLexical({ editorConfig, html: body.innerHTML, JSDOM })
  // Upload nodes read their id from an HTML attribute (a string); Postgres ids are numbers.
  const walk = (node: { type?: string; value?: unknown; children?: unknown[] }) => {
    if (node.type === 'upload' && typeof node.value === 'string') node.value = Number(node.value)
    node.children?.forEach((c) => walk(c as typeof node))
  }
  walk(state.root as never)
  return state
}

/* ================================================================== helpers */

const describe = (e: unknown) => {
  const err = e as { message?: string; data?: { errors?: { path?: string; message?: string }[] } }
  return err.data?.errors?.map((x) => `${x.path}: ${x.message}`).join('; ') || err.message || String(e)
}

/** Text-only version of some HTML: one paragraph per block, links kept. Used when conversion is rejected. */
const plainHtml = (html: string) => {
  const body = new JSDOM(`<body>${html}</body>`).window.document.body
  return [...body.querySelectorAll('p, h1, h2, h3, h4, h5, h6, li, td, figcaption')]
    .map((el) => el.textContent?.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
    .map((t) => `<p>${t!.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</p>`)
    .join('')
}

/**
 * Writes a document whose rich text comes from `html`. If Payload rejects the converted rich text
 * (an edge case the converter produced), retries once with a text-only version and logs it.
 */
async function writeRich<T>(label: string, html: string, write: (rich: unknown) => Promise<T>): Promise<T | null> {
  try {
    return await write(await richText(html))
  } catch (e) {
    warn(`${label}: rich text rejected (${describe(e)}); imported as plain text`)
    try {
      return await write(await richText(plainHtml(html)))
    } catch (e2) {
      warn(`${label}: skipped (${describe(e2)})`)
      return null
    }
  }
}

async function upsert(collection: 'categorias' | 'posts' | 'ciclos', where: Where, data: Record<string, unknown>) {
  const { docs } = await payload.find({ collection, where, limit: 1, depth: 0, draft: true })
  return docs[0]
    ? payload.update({ collection, id: docs[0].id, data: data as never, context: ctx, draft: false })
    : payload.create({ collection, data: data as never, context: ctx })
}

/* WordPress dates (GMT), applied at the end: Payload stamps createdAt/updatedAt itself on every write. */
type Dated = { created: string; updated: string }
const DATED = ['posts', 'pages', 'ciclos', 'media', 'documentos'] as const
const dates = Object.fromEntries(DATED.map((c) => [c, new Map<number, Dated>()])) as Record<(typeof DATED)[number], Map<number, Dated>>
const wpDate = (s?: string) => (s && !s.startsWith('0000') ? new Date(`${s}Z`).toISOString() : null)
const remember = (collection: (typeof DATED)[number], id: unknown, item: { date_gmt?: string; modified_gmt?: string }) => {
  const created = wpDate(item.date_gmt)
  if (created && id) dates[collection].set(Number(id), { created, updated: wpDate(item.modified_gmt) ?? created })
}

const featured = async (m: number) => {
  const media = mediaById.get(m)
  return media ? upload('media', bestSize(media), media.alt_text || text(media.title.rendered)) : null
}

/* ================================================================== 1. categories */

const categoryIds = new Map<string, number>() // `${site}:${wpId}` → payload id
for (const site of SITES) {
  for (const c of await read<WPTerm>(site, 'categories')) {
    if (c.slug === 'uncategorized' || c.slug === 'sin-categoria') continue
    const doc = await upsert('categorias', { slug: { equals: c.slug } }, { nombre: text(c.name), slug: c.slug })
    categoryIds.set(`${site}:${c.id}`, doc.id as number)
  }
}
log(`categorías: ${categoryIds.size}`)

/* ================================================================== media index + prefetch */

for (const site of SITES) for (const m of await read<WPMedia>(site, 'media')) mediaById.set(m.id, m)

const allItems: WPItem[] = []
for (const site of SITES) allItems.push(...(await read<WPItem>(site, 'posts')))
const pagesEs = await read<WPItem>('main', 'pages')
const pagesEn = await read<WPItem>('main', 'pages-en')
allItems.push(...pagesEs, ...pagesEn)

const toFetch: string[] = []
for (const it of allItems) {
  const fm = mediaById.get(it.featured_media)
  if (fm) toFetch.push(bestSize(fm))
  for (const m of it.content.rendered.matchAll(/<img[^>]+?(?:data-lazy-src|src)="([^"]+)"/g)) toFetch.push(absolute(m[1]))
  for (const m of it.content.rendered.matchAll(/href="([^"]+\.pdf)"/gi)) toFetch.push(absolute(m[1]))
}
log(`prefetching ${new Set(toFetch).size} files…`)
await prefetch(toFetch.filter((u) => u.startsWith('http')))

/* ================================================================== 2. home page images */

{
  const home = await readFile(path.join(DATA, 'home.html'), 'utf8').catch(() => '')
  const slider = home.slice(home.indexOf('royalSlider'), home.indexOf('royalSlider') + 5000)
  const strips = [...slider.matchAll(/class="rsImg" href="([^"]+)"/g)].map((m) => m[1])
  const ids = (await Promise.all(strips.map((u) => upload('media', u, 'Escuela de Arte Número Diez')))).filter((x): x is number => !!x)
  if (ids.length) {
    await payload.updateGlobal({ slug: 'portada', data: { slides: ids, cabeceras: ids }, context: ctx })
    log(`portada: ${ids.length} imágenes`)
  } else warn('portada: slider images unavailable (no data/wp/home.html or files missing) — slider left as is')
}

/* ================================================================== 3. pages, areas and cycles */

const AREA_PAGES: Record<number, string> = {} // wp page id → area slug
const redirects: { from: string; to: string }[] = []
const isCourse = (p: WPItem) => pathOf(p.link).startsWith('/oferta-educativa')
const SKIP_PAGES = new Set(['/buscar', '/proyectos', '/noticias', '/']) // served by app routes
const pageIds = new Map<number, number>() // wp id → payload id
const pagePaths = new Map<number, string>() // wp id → path on the new site

const depth = (p: WPItem) => pathOf(p.link).split('/').length
for (const p of [...pagesEs].sort((a, b) => depth(a) - depth(b))) {
  const url = pathOf(p.link)
  if (isCourse(p)) continue
  // The WordPress front page is the "home" container of /home/acceso/…: keep it as an empty page.
  const isHome = p.id === 568
  if (SKIP_PAGES.has(url) && !isHome) continue
  const parent = p.parent ? (pageIds.get(p.parent) ?? null) : null
  if (p.parent && !parent) {
    warn(`page without imported parent, skipped: ${url}`)
    continue
  }
  const titulo = isHome ? 'Inicio' : text(p.title.rendered)
  const slug = slugify(decodeURIComponent(p.slug))
  const target = isHome ? '/home' : `${p.parent ? pagePaths.get(p.parent) : ''}/${slug}`
  const { docs } = await payload.find({
    collection: 'pages',
    where: { 'breadcrumbs.url': { equals: target } },
    pagination: false,
    depth: 0,
    draft: true,
  })
  const existing = docs.find((d) => d.breadcrumbs?.at(-1)?.url === target)
  const doc = await writeRich(target, isHome ? '' : p.content.rendered, async (contenido) => {
    const data = {
      titulo,
      slug,
      parent,
      _status: 'published',
      layout: isHome ? [] : [{ blockType: 'textoRico', contenido }],
    }
    return existing
      ? payload.update({ collection: 'pages', id: existing.id, data: data as never, context: ctx, draft: false })
      : payload.create({ collection: 'pages', data: data as never, context: ctx })
  })
  if (!doc) continue
  pageIds.set(p.id, doc.id as number)
  pagePaths.set(p.id, target)
  remember('pages', doc.id, p)
  if (!isHome && target !== url) redirects.push({ from: url, to: target })

  // A real Secretaría page wins over a demo procedure on the same URL.
  const m = target.match(/^\/la-escuela-de-arte-numero-diez\/secretaria\/([^/]+)$/)
  if (m) await payload.delete({ collection: 'tramites', where: { slug: { equals: m[1] } }, context: ctx })
}
log(`páginas: ${pageIds.size}`)

// Areas: /oferta-educativa/<area>
const { docs: areas } = await payload.find({ collection: 'areas', limit: 50, depth: 0 })
for (const p of pagesEs.filter((x) => isCourse(x) && pathOf(x.link).split('/').length === 3)) {
  const slug = pathOf(p.link).split('/')[2]
  const area = areas.find((a) => a.slug === slug)
  if (!area) {
    warn(`area not found in CMS: ${slug}`)
    continue
  }
  AREA_PAGES[p.id] = slug
  const imagen = await featured(p.featured_media)
  if (imagen) await payload.update({ collection: 'areas', id: area.id, data: { imagen }, context: ctx })
}

/** Parses a cycle page (Spanish or English) into Ciclo fields. */
async function parseCiclo(html: string) {
  const doc = new JSDOM(`<body>${html}</body>`).window.document
  const out: Record<string, unknown> = {}
  const rest: string[] = []
  for (const el of [...doc.body.children]) {
    const t = el.textContent?.replace(/ /g, ' ').trim() ?? ''
    const lines = el.innerHTML
      .split(/<br\s*\/?>/i)
      .map((l) => text(l))
      .filter(Boolean)
    if (el.querySelector('table')) {
      const rows = [...el.querySelectorAll('tr')].map((tr) => [...tr.querySelectorAll('td, th')].map((td) => td.textContent?.trim() ?? ''))
      const modulos: Record<string, unknown>[] = []
      let afterTotal = false
      for (const [nombre, h1, h2] of rows.slice(1)) {
        if (!nombre) continue
        if (/horas totales|total hours/i.test(nombre)) {
          afterTotal = true
          continue
        }
        const n1 = parseInt(h1)
        const n2 = parseInt(h2)
        if (n1) modulos.push({ nombre, curso: '1', horas: n1, tipo: afterTotal ? 'total' : 'semanal' })
        if (n2) modulos.push({ nombre, curso: '2', horas: n2, tipo: afterTotal ? 'total' : 'semanal' })
      }
      out.modulos = modulos
      continue
    }
    if (/^(titulación|qualification|degree)/i.test(t)) {
      out.titulacion = t.replace(/^[^:]+:\s*/, '')
      continue
    }
    if (/^(duración|duration)/i.test(t)) {
      const horas = t.match(/([\d.,]+)\s*(horas|hours)/i)
      const anos = t.match(/(\d+)\s*(años|years)/i)
      const ects = t.match(/(\d+)\s*ECTS/i)
      if (horas) out.duracionHoras = parseInt(horas[1].replace(/[.,]/g, ''))
      if (anos) out.cursos = parseInt(anos[1])
      if (ects) out.ects = parseInt(ects[1])
      const turno = lines.filter((l) => !/^(duración|duration)/i.test(l)).map((l) => l.replace(/^(turnos?|shifts?|schedule)\s*:\s*/i, ''))
      if (turno.length) out.turno = turno.join('\n')
      continue
    }
    if (/^(formación práctica|work placement|internship|work experience)/i.test(t)) {
      out.practicas = t.replace(/^[^:]+:\s*/, '').replace(/\.$/, '')
      continue
    }
    if (/^(salidas profesionales|career|professional opportunities|job opportunities)/i.test(t)) {
      out.salidas = t
        .replace(/^[^:]+:\s*/, '')
        .replace(/[.…]+$/, '')
        .split(/,\s*/)
        .filter(Boolean)
        .map((s) => ({ texto: s }))
      continue
    }
    const a = el.querySelector('a[href]')
    if (a && /plan de estudios|study plan|curriculum/i.test(t)) {
      const href = absolute(a.getAttribute('href') ?? '')
      if (/\.pdf/i.test(href)) out.planEstudios = await upload('documentos', href, `Plan de estudios`)
      continue
    }
    if (a && /proyectos finales|final projects/i.test(t)) continue
    rest.push(el.outerHTML)
    if (!out.resumen && el.tagName === 'P' && t.length > 60) out.resumen = t
  }
  out.descripcion = await richText(rest.join('\n'))
  return out
}

let ciclosCount = 0
for (const p of pagesEs.filter((x) => isCourse(x) && pathOf(x.link).split('/').length === 4)) {
  const areaSlug = AREA_PAGES[p.parent ?? 0]
  const area = areas.find((a) => a.slug === areaSlug)
  if (!area) continue
  const parsed = await parseCiclo(p.content.rendered)
  const saved = await upsert(
    'ciclos',
    { slug: { equals: p.slug } },
    {
      nombre: text(p.title.rendered),
      slug: p.slug,
      area: area.id,
      imagen: (await featured(p.featured_media)) ?? undefined,
      ...parsed,
      _status: 'published',
    },
  ).catch((e) => warn(`ciclo ${p.slug}: ${describe(e)}`))
  if (saved) {
    ciclosCount++
    remember('ciclos', saved.id, p)
  }
}
log(`ciclos: ${ciclosCount}`)

/* ================================================================== 4. posts */

const { docs: blogs } = await payload.find({ collection: 'blogs', limit: 50, depth: 0 })
const mainBlog = blogs.find((b) => !b.ruta)
const importedPosts = new Set<number>()

/**
 * Areas and cycles of a post. WordPress has no such taxonomy: the area blogs file posts under
 * categories named after their cycles, and the main and international blogs use tags for them.
 * A post in an area blog belongs to that area, and only takes cycles of it ("fotografía" in the
 * fashion blog is not the photography cycle).
 */
const CICLO_TERMS: Record<string, string> = {
  animacion: 'animacion',
  'grafica-impresa': 'grafica-impresa',
  'grafica-interactiva': 'grafica-interactiva',
  ilustracion: 'ilustracion',
  grabado: 'grabado-y-estampacion',
  fotografia: 'fotografia-artistica',
  'diseno-de-mobiliario': 'mobiliario',
  'diseno-mobiliario': 'mobiliario',
  'modelismo-y-maquetismo': 'modelismo-y-maquetismo',
  'modelismo-industrial': 'modelismo-industrial',
  'modelismo-industrial-producto': 'modelismo-industrial',
  'arquitectura-efimera': 'arquitectura-efimera',
  escaparatismo: 'escaparatismo',
  'proyectos-y-direccion-de-obras-de-decoracion': 'proyectos-y-direccion-de-obras-de-decoracion',
  estilismo: 'estilismo-de-indumentaria',
  modelismo: 'modelismo-de-indumentaria',
}
const AREA_TERMS: Record<string, string> = {
  'diseno-grafico': 'diseno-grafico',
  grafica: 'diseno-grafico',
  'diseno-industrial': 'area-de-diseno-industrial',
  industrial: 'area-de-diseno-industrial',
  producto: 'area-de-diseno-industrial',
  'diseno-de-interiores': 'diseno-de-interiores',
  interiores: 'diseno-de-interiores',
  moda: 'diseno-de-moda',
  'fashion-design': 'diseno-de-moda',
}
const { docs: allCiclos } = await payload.find({ collection: 'ciclos', limit: 200, depth: 0, draft: true, pagination: false })
const idOf = (v: unknown) => (v && typeof v === 'object' ? (v as { id: number }).id : (v as number | null | undefined))
const termSlugs = new Map<string, string>() // `${site}:c|t${wpId}` → slug
for (const site of SITES) {
  for (const c of await read<WPTerm>(site, 'categories')) termSlugs.set(`${site}:c${c.id}`, c.slug)
  for (const t of await read<WPTerm>(site, 'tags')) termSlugs.set(`${site}:t${t.id}`, t.slug)
}
function taxonomy(site: string, p: WPItem, blogArea: number | null | undefined) {
  const slugs = [...(p.categories ?? []).map((id) => `${site}:c${id}`), ...(p.tags ?? []).map((id) => `${site}:t${id}`)]
    .map((k) => termSlugs.get(k))
    .filter((s): s is string => !!s)
  const areaIds = new Set<number>(blogArea ? [blogArea] : [])
  const cicloIds = new Set<number>()
  for (const s of slugs) {
    const ciclo = allCiclos.find((c) => c.slug === CICLO_TERMS[s])
    const cicloArea = idOf(ciclo?.area)
    if (ciclo && cicloArea && (!blogArea || cicloArea === blogArea)) {
      cicloIds.add(ciclo.id as number)
      areaIds.add(cicloArea)
    }
    const area = areas.find((a) => a.slug === AREA_TERMS[s])
    if (area && !blogArea) areaIds.add(area.id as number)
  }
  return { areas: [...areaIds], ciclos: [...cicloIds] }
}

for (const site of SITES) {
  const blog = site === 'main' ? mainBlog : blogs.find((b) => b.ruta === site)
  if (!blog) {
    warn(`blog not found in CMS for site "${site}" (run pnpm seed:demo first)`)
    continue
  }
  const posts = await read<WPItem>(site, 'posts')
  for (const p of posts) {
    // Slugs are unique across blogs here. A clash with a post imported from another blog gets the
    // blog's route appended (and a redirect); a clash with leftover demo content removes the demo post.
    // The CMS normalizes slugs (26_27 → 26-27, no encoded characters); old URLs get a redirect.
    const base = slugify(decodeURIComponent(p.slug))
    let slug = base
    const clash = await payload.find({
      collection: 'posts',
      where: { and: [{ slug: { equals: base } }, { blog: { not_equals: blog.id } }] },
      limit: 1,
      depth: 0,
      draft: true,
    })
    if (clash.docs[0] && importedPosts.has(clash.docs[0].id as number)) slug = `${base}-${site}`
    else if (clash.docs[0]) await payload.delete({ collection: 'posts', id: clash.docs[0].id, context: ctx })
    const imagenDestacada = (await featured(p.featured_media)) ?? undefined
    const doc = await writeRich(pathOf(p.link), p.content.rendered, (contenido) =>
      upsert(
        'posts',
        { and: [{ slug: { equals: slug } }, { blog: { equals: blog.id } }] },
        {
          titulo: text(p.title.rendered) || base,
          slug,
          extracto: text(p.excerpt.rendered).replace(/\s*\[…\]$|\s*\[&hellip;\]$/, '').slice(0, 600),
          contenido,
          imagenDestacada,
          blog: blog.id,
          categorias: (p.categories ?? []).map((c) => categoryIds.get(`${site}:${c}`)).filter(Boolean),
          ...taxonomy(site, p, idOf(blog.area)),
          publishedAt: new Date(`${p.date_gmt}Z`).toISOString(),
          _status: 'published',
        },
      ),
    )
    if (!doc) continue
    importedPosts.add(doc.id as number)
    remember('posts', doc.id, p)
    if (slug !== p.slug) redirects.push({ from: pathOf(p.link), to: pathOf(p.link).replace(/[^/]+$/, slug) })
  }
  log(`posts ${site}: ${posts.length}`)
}

/* ================================================================== 5. English */


const cicloUrlOf = async (slug: string) => {
  const { docs } = await payload.find({ collection: 'ciclos', where: { slug: { equals: slug } }, limit: 1, depth: 1, draft: true })
  const c = docs[0]
  return c && typeof c.area === 'object' ? { id: c.id, url: `/oferta-educativa/${c.area.slug}/${c.slug}` } : null
}

const untranslated: string[] = []
for (const p of pagesEn) {
  const from = pathOf(p.link)
  const target = EN[from]
  const titulo = text(p.title.rendered)
  if (!target) {
    untranslated.push(from)
    continue
  }
  if (target.page) {
    const { docs } = await payload.find({ collection: 'pages', where: { 'breadcrumbs.url': { equals: target.page } }, pagination: false, depth: 0 })
    const page = docs.find((d) => d.breadcrumbs?.at(-1)?.url === target.page)
    if (!page) {
      untranslated.push(from)
      continue
    }
    const isHome = target.page === '/home'
    await writeRich(from, isHome ? '' : p.content.rendered, (contenido) =>
      payload.update({
        collection: 'pages',
        id: page.id,
        locale: 'en',
        data: { titulo, ...(isHome ? {} : { layout: [{ blockType: 'textoRico', contenido }] }) } as never,
        context: ctx,
      }),
    )
    redirects.push({ from, to: target.page === '/home' ? '/en' : `/en${target.page}` })
  } else if (target.ciclo) {
    const c = await cicloUrlOf(target.ciclo)
    if (!c) {
      untranslated.push(from)
      continue
    }
    const parsed = await parseCiclo(p.content.rendered)
    // modulos/salidas are shared arrays with localized names: every row must be sent (with its id)
    // or it would be deleted. Use the English names when the English table lines up, else Spanish.
    const es = await payload.findByID({ collection: 'ciclos', id: c.id, depth: 0, locale: 'es', draft: true })
    const enMods = (parsed.modulos as { nombre: string }[] | undefined) ?? []
    const enSal = (parsed.salidas as { texto: string }[] | undefined) ?? []
    const modulos = (es.modulos ?? []).map((m, i) => ({
      ...m,
      nombre: enMods.length === es.modulos?.length ? enMods[i].nombre : m.nombre,
    }))
    const salidas = (es.salidas ?? []).map((x, i) => ({ ...x, texto: enSal.length === es.salidas?.length ? enSal[i].texto : x.texto }))
    await payload
      .update({
        collection: 'ciclos',
        id: c.id,
        locale: 'en',
        data: {
          nombre: titulo,
          titulacion: parsed.titulacion,
          turno: parsed.turno,
          practicas: parsed.practicas,
          resumen: parsed.resumen,
          descripcion: parsed.descripcion,
          modulos,
          salidas,
        } as never,
        context: ctx,
      })
      .catch((e) => warn(`ciclo en ${target.ciclo}: ${describe(e)}`))
    redirects.push({ from, to: `/en${c.url}` })
  } else if (target.area) {
    const area = areas.find((a) => a.slug === target.area)
    if (area) {
      await payload.update({ collection: 'areas', id: area.id, locale: 'en', data: { nombre: titulo.replace(/\s+Area$/i, '') }, context: ctx })
      redirects.push({ from, to: `/en/oferta-educativa/${area.slug}` })
    }
  } else {
    redirects.push({ from, to: '/en/oferta-educativa' })
  }
}
log(`inglés: ${pagesEn.length - untranslated.length} páginas; sin equivalente: ${untranslated.join(', ') || '—'}`)

/* ================================================================== redirects */

for (const r0 of redirects) {
  // Stored decoded: the routes compare against decoded path segments.
  const r = { from: decodeURIComponent(r0.from), to: r0.to }
  if (r.from === r.to) continue
  const { docs } = await payload.find({ collection: 'redirects', where: { from: { equals: r.from } }, limit: 1, depth: 0 })
  const data = { from: r.from, to: { type: 'custom' as const, url: r.to } }
  if (docs[0]) await payload.update({ collection: 'redirects', id: docs[0].id, data, context: ctx })
  else await payload.create({ collection: 'redirects', data, context: ctx })
}
log(`redirecciones: ${redirects.length}`)

/* ================================================================== 6. prune */

if (prune) {
  const { docs: allPosts } = await payload.find({ collection: 'posts', limit: 5000, depth: 0, draft: true, select: { slug: true } })
  const stalePosts = allPosts.filter((p) => !importedPosts.has(p.id as number)).map((p) => p.id)
  if (stalePosts.length) await payload.delete({ collection: 'posts', where: { id: { in: stalePosts } }, context: ctx })

  const { docs: allPages } = await payload.find({ collection: 'pages', limit: 5000, depth: 0, draft: true, select: { breadcrumbs: true } })
  // Anything not created/updated by this import goes, demo duplicates of real paths included.
  const keep = new Set(pageIds.values())
  const stalePages = allPages
    .filter((p) => !keep.has(p.id as number))
    .sort((a, b) => (b.breadcrumbs?.length ?? 0) - (a.breadcrumbs?.length ?? 0))
  for (const p of stalePages) await payload.delete({ collection: 'pages', id: p.id, context: ctx })
  log(`demo eliminada: ${stalePosts.length} posts, ${stalePages.length} páginas`)

  await saveMap()
  await pruneDatabase(payload, { log })
}

/* ================================================================== 7. links */

/**
 * Every link stored in rich text, in every locale and version, made relative when it points at the
 * site: rows this run did not rewrite (English copies nested-docs keeps of Spanish blocks) included.
 */
{
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: Record<string, unknown>[] }> } }).drizzle
  const cols = (
    await db.execute(sql`select table_name tbl, column_name col from information_schema.columns
      where table_schema = 'public' and data_type = 'jsonb' and table_name not like 'payload\_%' and table_name not like 'forms%'`)
  ).rows as { tbl: string; col: string }[]
  const fix = (u: string) => encodePath(ORIGIN.test(u) ? localHref(u) : u)
  let changed = 0
  for (const { tbl, col } of cols) {
    const rows = (
      await db.execute(sql`select id, ${sql.identifier(col)}::text t from ${sql.identifier(tbl)}
        where ${sql.identifier(col)}::text ~ '"url": "(%2F|https?://(www\.)?artediez\.es)'`)
    ).rows as { id: string | number; t: string }[]
    for (const r of rows) {
      const t = r.t.replace(/"url": "([^"]*)"/g, (m, u: string) => `"url": ${JSON.stringify(fix(u))}`)
      if (t === r.t) continue
      await db.execute(sql`update ${sql.identifier(tbl)} set ${sql.identifier(col)} = ${t}::jsonb where id = ${r.id}`)
      changed++
    }
  }
  log(`enlaces normalizados en ${changed} textos`)
}

/* ================================================================== 8. original dates */

{
  const fileDates = new Map<string, WPMedia>() // any rendition URL → its attachment
  for (const m of mediaById.values()) {
    fileDates.set(m.source_url, m)
    for (const size of Object.values(m.media_details?.sizes ?? {})) fileDates.set(size.source_url, m)
  }
  const current: Record<string, number> = existsSync(MAP_FILE) ? JSON.parse(await readFile(MAP_FILE, 'utf8')) : uploaded
  for (const [key, id] of Object.entries(current)) {
    const i = key.indexOf(':')
    const m = fileDates.get(key.slice(i + 1))
    if (m) remember(key.slice(0, i) as 'media' | 'documentos', id, m)
  }

  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<unknown> } }).drizzle
  for (const collection of DATED) {
    const rows = [...dates[collection]].map(([id, d]) => sql`(${id}::int, ${d.created}::timestamptz, ${d.updated}::timestamptz)`)
    for (let i = 0; i < rows.length; i += 500) {
      const values = sql.join(rows.slice(i, i + 500), sql`, `)
      await db.execute(
        sql`update ${sql.identifier(collection)} t set created_at = v.c, updated_at = v.u from (values ${values}) v(id, c, u) where t.id = v.id`,
      )
      if (collection === 'posts' || collection === 'pages' || collection === 'ciclos')
        await db.execute(sql`update ${sql.identifier(`_${collection}_v`)} t
          set created_at = v.c, updated_at = v.u, version_created_at = v.c, version_updated_at = v.u
          from (values ${values}) v(id, c, u) where t.parent_id = v.id`)
    }
  }
  log(`fechas originales: ${DATED.map((c) => `${dates[c].size} ${c}`).join(', ')}`)
}

if (missing.count) warn(`${missing.count} files unavailable (images dropped, PDF links kept to the old URL). First ones:\n  ${missing.sample.join('\n  ')}`)
log('importación terminada')
process.exit(0)
