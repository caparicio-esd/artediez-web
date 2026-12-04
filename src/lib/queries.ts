import 'server-only'
import config from '@payload-config'
import { unstable_cache } from 'next/cache'
import { getPayload, type Where } from 'payload'

/**
 * Front-end reads through the Local API.
 * - The Local API skips access control by default → ALWAYS filter by published.
 * - Every read is cached with tags that the hooks in src/hooks/revalidate.ts invalidate.
 */
const payload = () => getPayload({ config })

/** No caching in development: admin and seed changes show up immediately. */
const cached = <R,>(fn: () => Promise<R>, keys: string[], opts: { tags: string[] }) =>
  process.env.NODE_ENV === 'development' ? fn : unstable_cache(fn, keys, opts)
const published = { _status: { equals: 'published' } } as const

export const getLatestPosts = (limit = 6) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'posts',
        where: published,
        sort: '-publishedAt',
        limit,
        depth: 1,
      })
      return docs
    },
    ['posts', 'latest', String(limit)],
    { tags: ['posts'] },
  )()

export const getPostBySlug = (slug: string) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'posts',
        where: { and: [published, { slug: { equals: slug } }] },
        limit: 1,
        depth: 2,
      })
      return docs[0] ?? null
    },
    ['post', slug],
    { tags: [`posts:${slug}`, 'posts'] },
  )()

export const getCiclos = () =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'ciclos',
        where: published,
        sort: 'nombre',
        limit: 100,
        depth: 1,
      })
      return docs
    },
    ['ciclos', 'all'],
    { tags: ['ciclos', 'areas'] },
  )()

export const getCicloBySlug = (slug: string) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'ciclos',
        where: { and: [published, { slug: { equals: slug } }] },
        limit: 1,
        depth: 2,
      })
      return docs[0] ?? null
    },
    ['ciclo', slug],
    { tags: [`ciclos:${slug}`, 'ciclos'] },
  )()

/* ------------------------------------------------------------------ site (artediez.es replica) */

const notInBlogWithRoute: Where = {
  or: [{ 'blog.ruta': { exists: false } }, { 'blog.ruta': { equals: '' } }],
}

export const getGlobal = <T extends 'portada' | 'header' | 'footer' | 'ajustes'>(slug: T, depth = 1) =>
  cached(async () => (await payload()).findGlobal({ slug, depth }), ['global', slug, String(depth)], {
    tags: [`global:${slug}`],
  })()

/** Home page cards: featured posts or, failing that, the latest from the main blog. */
export const getHomeTiles = (limit = 6) =>
  cached(
    async () => {
      const p = await payload()
      const portada = await p.findGlobal({ slug: 'portada', depth: 0 })
      const ids = (portada.destacadas ?? []).map((d) => (typeof d === 'object' ? d.id : d))
      const where = ids.length ? { and: [published, { id: { in: ids } }] } : { and: [published, notInBlogWithRoute] }
      const { docs } = await p.find({ collection: 'posts', where, sort: '-publishedAt', limit, depth: 1 })
      return ids.length ? ids.map((id) => docs.find((d) => d.id === id)).filter((d) => !!d) : docs
    },
    ['home', 'tiles', String(limit)],
    { tags: ['posts', 'global:portada'] },
  )()

/** Latest post of each blog with its own path (the "blogs" section on the home page). */
export const getLatestPerBlog = () =>
  cached(
    async () => {
      const p = await payload()
      const { docs: blogs } = await p.find({
        collection: 'blogs',
        where: { ruta: { exists: true } },
        limit: 20,
        depth: 0,
      })
      const latest = await Promise.all(
        blogs
          .filter((b) => b.ruta)
          .map(async (b) => {
            const { docs } = await p.find({
              collection: 'posts',
              where: { and: [published, { blog: { equals: b.id } }] },
              sort: '-publishedAt',
              limit: 1,
              depth: 1,
            })
            return docs[0]
          }),
      )
      return latest.filter((d) => !!d).sort((a, b) => (b.publishedAt ?? '').localeCompare(a.publishedAt ?? ''))
    },
    ['home', 'blogs'],
    { tags: ['posts', 'blogs'] },
  )()

export const getRelatedPosts = (excludeId: number, limit = 6) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'posts',
        where: { and: [published, notInBlogWithRoute, { id: { not_equals: excludeId } }] },
        sort: '-publishedAt',
        limit,
        depth: 1,
      })
      return docs
    },
    ['posts', 'related', String(excludeId), String(limit)],
    { tags: ['posts'] },
  )()

export const getBlogPost = (ruta: string, slug: string) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'posts',
        where: { and: [published, { slug: { equals: slug } }, { 'blog.ruta': { equals: ruta } }] },
        limit: 1,
        depth: 2,
      })
      return docs[0] ?? null
    },
    ['blog-post', ruta, slug],
    { tags: [`posts:${slug}`, 'posts', 'blogs'] },
  )()

export const searchPosts = async (q: string) => {
  const { docs } = await (await payload()).find({
    collection: 'posts',
    where: { and: [published, { or: [{ titulo: { like: q } }, { extracto: { like: q } }] }] },
    sort: '-publishedAt',
    limit: 30,
    depth: 1,
  })
  return docs
}

/* ------------------------------------------------------------------ pages, procedures, blogs, areas */

const PAGE_SIZE = 12

export const getBlogByRuta = (ruta: string) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({ collection: 'blogs', where: { ruta: { equals: ruta } }, limit: 1, depth: 0 })
      return docs[0] ?? null
    },
    ['blog', ruta],
    { tags: ['blogs'] },
  )()

export const getPostsPage = (where: Where, page = 1, limit = PAGE_SIZE) =>
  cached(
    async () =>
      (await payload()).find({
        collection: 'posts',
        where: { and: [published, where] },
        sort: '-publishedAt',
        limit,
        page,
        depth: 1,
      }),
    ['posts', 'page', JSON.stringify(where), String(page), String(limit)],
    { tags: ['posts'] },
  )()

export const generalBlogWhere = notInBlogWithRoute

/** Page by full path (nested-docs): the last breadcrumb must match the URL. */
export const getPageByPath = (path: string) =>
  cached(
    async () => {
      const url = `/${path}`
      const { docs } = await (await payload()).find({
        collection: 'pages',
        where: { and: [published, { 'breadcrumbs.url': { equals: url } }] },
        limit: 50,
        depth: 2,
      })
      return docs.find((d) => d.breadcrumbs?.at(-1)?.url === url) ?? null
    },
    ['page', path],
    { tags: ['pages'] },
  )()

export const getChildPages = (parentId: number) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'pages',
        where: { and: [published, { parent: { equals: parentId } }] },
        sort: 'createdAt',
        limit: 50,
        depth: 0,
        select: { titulo: true, slug: true, breadcrumbs: true },
      })
      return docs
    },
    ['pages', 'children', String(parentId)],
    { tags: ['pages'] },
  )()

export const getTramite = (slug: string) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'tramites',
        where: { and: [published, { slug: { equals: slug } }] },
        limit: 1,
        depth: 1,
      })
      return docs[0] ?? null
    },
    ['tramite', slug],
    { tags: [`tramites:${slug}`, 'tramites'] },
  )()

export const getTramites = (categoria?: string | null) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'tramites',
        where: categoria ? { and: [published, { categoria: { equals: categoria } }] } : published,
        sort: 'orden',
        limit: 100,
        depth: 0,
      })
      return docs
    },
    ['tramites', categoria ?? 'all'],
    { tags: ['tramites'] },
  )()

export const getAreaBySlug = (slug: string) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({ collection: 'areas', where: { slug: { equals: slug } }, limit: 1, depth: 1 })
      return docs[0] ?? null
    },
    ['area', slug],
    { tags: ['areas'] },
  )()

export const getCiclosByArea = (areaId: number) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'ciclos',
        where: { and: [published, { area: { equals: areaId } }] },
        sort: 'nombre',
        limit: 50,
        depth: 1,
      })
      return docs
    },
    ['ciclos', 'area', String(areaId)],
    { tags: ['ciclos'] },
  )()

export const getCategoriaBySlug = (slug: string) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({ collection: 'categorias', where: { slug: { equals: slug } }, limit: 1, depth: 0 })
      return docs[0] ?? null
    },
    ['categoria', slug],
    { tags: ['categorias'] },
  )()

export const getDocumentos = (opts: { ids?: number[]; tipo?: string | null; curso?: number | null }) =>
  cached(
    async () => {
      const and: Where[] = []
      if (opts.ids?.length) and.push({ id: { in: opts.ids } })
      if (opts.tipo) and.push({ tipo: { equals: opts.tipo } })
      if (opts.curso) and.push({ curso: { equals: opts.curso } })
      const { docs } = await (await payload()).find({
        collection: 'documentos',
        where: and.length ? { and } : undefined,
        sort: 'titulo',
        limit: 100,
        depth: 0,
      })
      return docs
    },
    ['documentos', JSON.stringify(opts)],
    { tags: ['documentos'] },
  )()

export const getPartners = () =>
  cached(
    async () => (await (await payload()).find({ collection: 'partners', sort: 'pais', limit: 200, depth: 0 })).docs,
    ['partners'],
    { tags: ['partners'] },
  )()

export const getProyectos = (cicloSlug?: string) =>
  cached(
    async () => {
      const and: Where[] = [published]
      if (cicloSlug) and.push({ 'ciclo.slug': { equals: cicloSlug } })
      const { docs } = await (await payload()).find({
        collection: 'proyectos',
        where: { and },
        sort: '-createdAt',
        limit: 60,
        depth: 1,
      })
      return docs
    },
    ['proyectos', cicloSlug ?? 'all'],
    { tags: ['proyectos'] },
  )()

export const getProyecto = (slug: string) =>
  cached(
    async () => {
      const { docs } = await (await payload()).find({
        collection: 'proyectos',
        where: { and: [published, { slug: { equals: slug } }] },
        limit: 1,
        depth: 2,
      })
      return docs[0] ?? null
    },
    ['proyecto', slug],
    { tags: [`proyectos:${slug}`, 'proyectos'] },
  )()
