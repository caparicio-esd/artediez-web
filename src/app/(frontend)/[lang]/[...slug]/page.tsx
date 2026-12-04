import type { Metadata } from 'next'
import { notFound, permanentRedirect, redirect } from 'next/navigation'
import { BlogIndexView, BlogPostView, PageView, TramiteView } from '@/components/site/views'
import { getBlogByRuta, getBlogPost, getPageByPath, getRedirect, getTramite } from '@/lib/queries'
import { localePath } from '@/lib/i18n'
import { getDict, getLocale } from '@/lib/request'

/**
 * Catch-all route. Resolves, in order:
 *   1. Area blogs         /<ruta>, /<ruta>/page/<n>, /<ruta>/<yyyy>/<mm>/<dd>/<slug>
 *   2. Procedures         /la-escuela-de-arte-numero-diez/secretaria/<slug>
 *   3. CMS pages          any nested path (nested-docs)
 * Static routes (/, /blog, /oferta-educativa, /proyectos, /buscar) take precedence.
 */
export const dynamicParams = true
export async function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ slug: string[] }> }

const SECRETARIA = ['la-escuela-de-arte-numero-diez', 'secretaria']

type Resolved =
  | { kind: 'blog-index'; blog: NonNullable<Awaited<ReturnType<typeof getBlogByRuta>>>; page: number }
  | { kind: 'blog-post'; ruta: string; slug: string }
  | { kind: 'tramite'; tramite: NonNullable<Awaited<ReturnType<typeof getTramite>>> }
  | { kind: 'page'; page: NonNullable<Awaited<ReturnType<typeof getPageByPath>>> }
  | null

async function resolve(seg: string[]): Promise<Resolved> {
  const blog = await getBlogByRuta(seg[0])
  if (blog) {
    if (seg.length === 1) return { kind: 'blog-index', blog, page: 1 }
    if (seg.length === 3 && seg[1] === 'page' && /^\d+$/.test(seg[2])) return { kind: 'blog-index', blog, page: Number(seg[2]) }
    if (seg.length === 5) return { kind: 'blog-post', ruta: seg[0], slug: seg[4] }
    return null
  }
  if (seg.length === 3 && seg[0] === SECRETARIA[0] && seg[1] === SECRETARIA[1]) {
    const tramite = await getTramite(seg[2])
    if (tramite) return { kind: 'tramite', tramite }
  }
  const page = await getPageByPath(seg.join('/'))
  return page ? { kind: 'page', page } : null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const seg = (await params).slug.map(decodeURIComponent)
  const r = await resolve(seg)
  switch (r?.kind) {
    case 'blog-index':
      return { title: { absolute: (await getDict()).blogOf(r.blog.nombre) }, description: r.blog.descripcion ?? undefined }
    case 'blog-post': {
      const post = await getBlogPost(r.ruta, r.slug)
      return post ? { title: post.titulo, description: post.extracto ?? undefined } : {}
    }
    case 'tramite':
      return { title: r.tramite.titulo, description: r.tramite.resumen ?? undefined }
    case 'page':
      return { title: r.page.titulo }
    default:
      return {}
  }
}

export default async function CatchAll({ params }: Props) {
  const seg = (await params).slug.map(decodeURIComponent)
  if (seg.length === 1 && seg[0] === 'home') redirect(localePath('/', await getLocale()))

  const r = await resolve(seg)
  switch (r?.kind) {
    case 'blog-index':
      return <BlogIndexView blog={r.blog} page={r.page} />
    case 'blog-post':
      return <BlogPostView ruta={r.ruta} slug={r.slug} requested={`/${seg.join('/')}`} />
    case 'tramite':
      return <TramiteView tramite={r.tramite} />
    case 'page':
      return <PageView page={r.page} />
    default: {
      // Old URLs (e.g. the previous WordPress English site) kept in the CMS's Redirecciones.
      const locale = await getLocale()
      const from = localePath(`/${seg.join('/')}`, locale)
      const to = await getRedirect(from)
      if (to && to !== from) permanentRedirect(to)
      notFound()
    }
  }
}
