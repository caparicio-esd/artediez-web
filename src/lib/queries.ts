import 'server-only'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'
import type { Config } from '@/payload-types'
import { DEFAULT_LOCALE, type Locale } from './i18n'
import { getLocale, isDraft } from './request'

/**
 * Front-end reads through the Local API.
 * - The Local API skips access control by default → ALWAYS filter by published (`live()`),
 *   except in draft mode, where an editor previews the latest draft of every document.
 * - Every read is localized to the request's locale (`/en/…` → English, falling back to Spanish).
 * - Reads are cached per locale with tags that src/hooks/revalidate.ts invalidates. No cache in
 *   development or in draft mode.
 */
const payload = () => getPayload({ config })

type Ctx = { locale: Locale; draft: boolean }

/** Options every read passes to Payload: locale and, in draft mode, the latest draft version. */
const opts = (c: Ctx) => ({ locale: c.locale, draft: c.draft })

const published: Where = { _status: { equals: 'published' } }

/** `and` of the given conditions, plus "published" unless previewing drafts. */
const live = (c: Ctx, ...where: Where[]): Where => {
  const and = c.draft ? where : [published, ...where]
  return and.length ? { and } : {}
}

/**
 * Wraps a read: resolves the request context (locale, draft mode) outside the cache, as Next
 * requires, and caches the result per locale and arguments under the given tags.
 */
function query<A extends unknown[], R>(
  name: string,
  // `never[]` keeps inference of A on `fn`: tags may take the same arguments, or none.
  tags: (...args: never[]) => string[],
  fn: (c: Ctx, ...args: A) => Promise<R>,
) {
  return async (...args: A): Promise<R> => {
    const c: Ctx = { locale: await getLocale(), draft: await isDraft() }
    const run = () => fn(c, ...args)
    if (c.draft || process.env.NODE_ENV === 'development') return run()
    return unstable_cache(run, [name, c.locale, JSON.stringify(args)], { tags: (tags as unknown as (...a: A) => string[])(...args) })()
  }
}

/* ------------------------------------------------------------------ posts and cycles */

export const getLatestPosts = query(
  'posts:latest',
  () => ['posts'],
  async (c, limit: number = 6) =>
    (await (await payload()).find({ collection: 'posts', where: live(c), sort: '-publishedAt', limit, depth: 1, ...opts(c) }))
      .docs,
)

export const getPostBySlug = query(
  'post',
  (slug: string) => [`posts:${slug}`, 'posts'],
  async (c, slug: string) => {
    const { docs } = await (await payload()).find({
      collection: 'posts',
      where: live(c, { slug: { equals: slug } }),
      limit: 1,
      depth: 2,
      ...opts(c),
    })
    return docs[0] ?? null
  },
)

export const getCiclos = query(
  'ciclos:all',
  () => ['ciclos', 'areas'],
  async (c) =>
    (await (await payload()).find({ collection: 'ciclos', where: live(c), sort: 'nombre', limit: 100, depth: 1, ...opts(c) }))
      .docs,
)

export const getCicloBySlug = query(
  'ciclo',
  (slug: string) => [`ciclos:${slug}`, 'ciclos'],
  async (c, slug: string) => {
    const { docs } = await (await payload()).find({
      collection: 'ciclos',
      where: live(c, { slug: { equals: slug } }),
      limit: 1,
      depth: 2,
      ...opts(c),
    })
    return docs[0] ?? null
  },
)

/* ------------------------------------------------------------------ site (artediez.es replica) */

const notInBlogWithRoute: Where = {
  or: [{ 'blog.ruta': { exists: false } }, { 'blog.ruta': { equals: '' } }],
}

type GlobalSlug = 'portada' | 'header' | 'footer' | 'ajustes'

const getGlobalQuery = query(
  'global',
  (slug: GlobalSlug) => [`global:${slug}`],
  async (c, slug: GlobalSlug, depth: number) => (await payload()).findGlobal({ slug, depth, ...opts(c) }),
)
export const getGlobal = <T extends GlobalSlug>(slug: T, depth = 1) =>
  getGlobalQuery(slug, depth) as Promise<Config['globals'][T]>

/** Home page cards: featured posts or, failing that, the latest from the main blog. */
export const getHomeTiles = query(
  'home:tiles',
  () => ['posts', 'global:portada'],
  async (c, limit: number = 6) => {
    const p = await payload()
    const portada = await p.findGlobal({ slug: 'portada', depth: 0, ...opts(c) })
    const ids = (portada.destacadas ?? []).map((d) => (typeof d === 'object' ? d.id : d))
    const where = ids.length ? live(c, { id: { in: ids } }) : live(c, notInBlogWithRoute)
    const { docs } = await p.find({ collection: 'posts', where, sort: '-publishedAt', limit, depth: 1, ...opts(c) })
    return ids.length ? ids.map((id) => docs.find((d) => d.id === id)).filter((d) => !!d) : docs
  },
)

/** Latest post of each blog with its own path (the "blogs" section on the home page). */
export const getLatestPerBlog = query(
  'home:blogs',
  () => ['posts', 'blogs'],
  async (c) => {
    const p = await payload()
    const { docs: blogs } = await p.find({
      collection: 'blogs',
      where: { ruta: { exists: true } },
      limit: 20,
      depth: 0,
      locale: c.locale,
    })
    const latest = await Promise.all(
      blogs
        .filter((b) => b.ruta)
        .map(async (b) => {
          const { docs } = await p.find({
            collection: 'posts',
            where: live(c, { blog: { equals: b.id } }),
            sort: '-publishedAt',
            limit: 1,
            depth: 1,
            ...opts(c),
          })
          return docs[0]
        }),
    )
    return latest.filter((d) => !!d).sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
  },
)

export const getRelatedPosts = query(
  'posts:related',
  () => ['posts'],
  async (c, excludeId: number, limit: number = 6) =>
    (
      await (await payload()).find({
        collection: 'posts',
        where: live(c, notInBlogWithRoute, { id: { not_equals: excludeId } }),
        sort: '-publishedAt',
        limit,
        depth: 1,
        ...opts(c),
      })
    ).docs,
)

export const getBlogPost = query(
  'blog-post',
  (_ruta: string, slug: string) => [`posts:${slug}`, 'posts', 'blogs'],
  async (c, ruta: string, slug: string) => {
    const { docs } = await (await payload()).find({
      collection: 'posts',
      where: live(c, { slug: { equals: slug } }, { 'blog.ruta': { equals: ruta } }),
      limit: 1,
      depth: 2,
      ...opts(c),
    })
    return docs[0] ?? null
  },
)

/** Search is per request (arbitrary input), so it is never cached. */
export const searchPosts = async (q: string) => {
  const c: Ctx = { locale: await getLocale(), draft: await isDraft() }
  const { docs } = await (await payload()).find({
    collection: 'posts',
    where: live(c, { or: [{ titulo: { like: q } }, { extracto: { like: q } }] }),
    sort: '-publishedAt',
    limit: 30,
    depth: 1,
    ...opts(c),
  })
  return docs
}

/* ------------------------------------------------------------------ pages, procedures, blogs, areas */

const PAGE_SIZE = 12

export const getBlogByRuta = query(
  'blog',
  () => ['blogs'],
  async (c, ruta: string) => {
    const { docs } = await (await payload()).find({
      collection: 'blogs',
      where: { ruta: { equals: ruta } },
      limit: 1,
      depth: 0,
      locale: c.locale,
    })
    return docs[0] ?? null
  },
)

export const getPostsPage = query(
  'posts:page',
  () => ['posts'],
  async (c, where: Where, page: number = 1, limit: number = PAGE_SIZE) =>
    (await payload()).find({ collection: 'posts', where: live(c, where), sort: '-publishedAt', limit, page, depth: 1, ...opts(c) }),
)

export const generalBlogWhere = notInBlogWithRoute

/** Page by full path (nested-docs): the last breadcrumb must match the URL. */
export const getPageByPath = query(
  'page',
  () => ['pages'],
  async (c, path: string) => {
    const url = `/${path}`
    const p = await payload()
    // Paths are matched in the default locale: Payload filters localized fields without
    // fallback, so a page with no English breadcrumbs would otherwise be missing under /en.
    const { docs } = await p.find({
      collection: 'pages',
      where: live(c, { 'breadcrumbs.url': { equals: url } }),
      limit: 50,
      depth: 0,
      ...opts(c),
      locale: DEFAULT_LOCALE,
    })
    const hit = docs.find((d) => d.breadcrumbs?.at(-1)?.url === url)
    return hit ? p.findByID({ collection: 'pages', id: hit.id, depth: 2, ...opts(c) }) : null
  },
)

export const getChildPages = query(
  'pages:children',
  () => ['pages'],
  async (c, parentId: number) =>
    (
      await (await payload()).find({
        collection: 'pages',
        where: live(c, { parent: { equals: parentId } }),
        sort: 'createdAt',
        limit: 50,
        depth: 0,
        select: { titulo: true, slug: true, breadcrumbs: true },
        ...opts(c),
      })
    ).docs,
)

export const getTramite = query(
  'tramite',
  (slug: string) => [`tramites:${slug}`, 'tramites'],
  async (c, slug: string) => {
    const { docs } = await (await payload()).find({
      collection: 'tramites',
      where: live(c, { slug: { equals: slug } }),
      limit: 1,
      depth: 1,
      ...opts(c),
    })
    return docs[0] ?? null
  },
)

export const getTramites = query(
  'tramites',
  () => ['tramites'],
  async (c, categoria?: string | null) =>
    (
      await (await payload()).find({
        collection: 'tramites',
        where: categoria ? live(c, { categoria: { equals: categoria } }) : live(c),
        sort: 'orden',
        limit: 100,
        depth: 0,
        ...opts(c),
      })
    ).docs,
)

export const getAreaBySlug = query(
  'area',
  () => ['areas'],
  async (c, slug: string) => {
    const { docs } = await (await payload()).find({
      collection: 'areas',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 1,
      locale: c.locale,
    })
    return docs[0] ?? null
  },
)

export const getCiclosByArea = query(
  'ciclos:area',
  () => ['ciclos'],
  async (c, areaId: number) =>
    (
      await (await payload()).find({
        collection: 'ciclos',
        where: live(c, { area: { equals: areaId } }),
        sort: 'nombre',
        limit: 50,
        depth: 1,
        ...opts(c),
      })
    ).docs,
)

export const getCategoriaBySlug = query(
  'categoria',
  () => ['categorias'],
  async (c, slug: string) => {
    const { docs } = await (await payload()).find({
      collection: 'categorias',
      where: { slug: { equals: slug } },
      limit: 1,
      depth: 0,
      locale: c.locale,
    })
    return docs[0] ?? null
  },
)

export const getDocumentos = query(
  'documentos',
  () => ['documentos'],
  async (c, o: { ids?: number[]; tipo?: string | null; curso?: number | null }) => {
    const and: Where[] = []
    if (o.ids?.length) and.push({ id: { in: o.ids } })
    if (o.tipo) and.push({ tipo: { equals: o.tipo } })
    if (o.curso) and.push({ curso: { equals: o.curso } })
    const { docs } = await (await payload()).find({
      collection: 'documentos',
      where: and.length ? { and } : undefined,
      sort: 'titulo',
      limit: 100,
      depth: 0,
      locale: c.locale,
    })
    return docs
  },
)

export const getPartners = query(
  'partners',
  () => ['partners'],
  async (c) =>
    (await (await payload()).find({ collection: 'partners', sort: 'pais', limit: 200, depth: 0, locale: c.locale })).docs,
)

export const getProyectos = query(
  'proyectos',
  () => ['proyectos'],
  async (c, cicloSlug?: string) =>
    (
      await (await payload()).find({
        collection: 'proyectos',
        where: cicloSlug ? live(c, { 'ciclo.slug': { equals: cicloSlug } }) : live(c),
        sort: '-createdAt',
        limit: 60,
        depth: 1,
        ...opts(c),
      })
    ).docs,
)

export const getProyecto = query(
  'proyecto',
  (slug: string) => [`proyectos:${slug}`, 'proyectos'],
  async (c, slug: string) => {
    const { docs } = await (await payload()).find({
      collection: 'proyectos',
      where: live(c, { slug: { equals: slug } }),
      limit: 1,
      depth: 2,
      ...opts(c),
    })
    return docs[0] ?? null
  },
)

/* ------------------------------------------------------------------ redirects (old URLs) */

/** Target of a redirect stored in the CMS (Redirecciones), e.g. old WordPress URLs. Null if none. */
export const getRedirect = query(
  'redirect',
  () => ['redirects'],
  async (_c, from: string) => {
    const { docs } = await (await payload()).find({
      collection: 'redirects',
      where: { from: { in: [from, `${from}/`] } },
      limit: 1,
      depth: 1,
    })
    const to = docs[0]?.to
    if (!to) return null
    if (to.type === 'custom') return to.url ?? null
    const ref = to.reference?.value
    return ref && typeof ref === 'object' && 'slug' in ref ? `/${ref.slug}` : null
  },
)
