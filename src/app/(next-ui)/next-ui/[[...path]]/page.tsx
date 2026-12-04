import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import type { Locale } from '@/lib/i18n'
import { resolve, titleOf, urlOf } from '@/lib/next-ui/data'
import { Shell, u } from '@/components/next-ui/ui'
import { AreasView, BlogView, DocView, HomeView, ListView, RecordView, SearchView } from '@/components/next-ui/views'

/**
 * Every path of the explorer: /next-ui/<public path> and /next-ui/en/<public path>, plus the
 * explorer-only /_/<collection>[/<id>] lists and records. Always rendered on request.
 */
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ path?: string[] }>; searchParams: Promise<Record<string, string | undefined>> }

async function parse(props: Props) {
  const seg = ((await props.params).path ?? []).map(decodeURIComponent)
  const locale: Locale = seg[0] === 'en' ? 'en' : 'es'
  const rest = locale === 'en' ? seg.slice(1) : seg
  return { locale, seg: rest, path: `/${rest.join('/')}`, q: await props.searchParams }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, seg, q } = await parse(props)
  const r = await resolve(seg, locale, q.q)
  if (r?.kind === 'doc') return { title: titleOf(r.doc) }
  if (r?.kind === 'blog') return { title: r.blog.nombre }
  return {}
}

export default async function Page(props: Props) {
  const { locale, seg, path, q } = await parse(props)
  const r = await resolve(seg, locale, q.q)
  if (!r) notFound()
  // /ciclos/<slug> is an alias on the public site too: show the canonical path.
  if (r.kind === 'doc' && r.collection === 'ciclos' && seg[0] === 'ciclos') redirect(u(urlOf('ciclos', r.doc), locale))

  let view: React.ReactNode
  switch (r.kind) {
    case 'home':
      view = <HomeView locale={locale} />
      break
    case 'search':
      view = <SearchView q={r.q} locale={locale} />
      break
    case 'list':
      view = <ListView collection={r.collection} locale={locale} q={q} path={path} />
      break
    case 'record':
      view = <RecordView collection={r.collection} id={r.id} locale={locale} />
      break
    case 'areas':
      view = <AreasView locale={locale} />
      break
    case 'proyectos':
      view = <ListView collection="proyectos" locale={locale} q={q} path={path} />
      break
    case 'blog':
      view = <BlogView blog={r.blog} page={r.page} locale={locale} />
      break
    case 'doc':
      view = <DocView collection={r.collection} doc={r.doc} locale={locale} path={path} />
      break
  }
  return (
    <Shell locale={locale} path={path}>
      {view}
    </Shell>
  )
}
