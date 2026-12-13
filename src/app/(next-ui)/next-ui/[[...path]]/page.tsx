import type { Metadata } from 'next'
import { notFound, redirect } from 'next/navigation'
import type { Locale } from '@/lib/i18n'
import { resolve, titleOf } from '@/lib/next-ui/data'
import { Shell, u } from '@/components/next-ui/ui'
import {
  DocView,
  EscuelaView,
  FamiliasView,
  HomeView,
  ListView,
  RecordView,
  SearchView,
  TramitesIndexView,
} from '@/components/next-ui/views'

export const dynamic = 'force-dynamic'

type Props = {
  params: Promise<{ path?: string[] }>
  searchParams: Promise<Record<string, string | undefined>>
}

async function parse(props: Props) {
  const seg = ((await props.params).path ?? []).map(decodeURIComponent)
  const locale: Locale = seg[0] === 'en' ? 'en' : 'es'
  const rest = locale === 'en' ? seg.slice(1) : seg
  return { locale, seg: rest, path: `/${rest.join('/')}`, q: await props.searchParams }
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { locale, seg, q } = await parse(props)
  const r = await resolve(seg, locale, q.q)
  if (r?.kind === 'doc') return { title: `${titleOf(r.doc)} · Artediez IA v1.5` }
  return { title: 'Artediez · Explorador IA v1.5' }
}

export default async function Page(props: Props) {
  const { locale, seg, path, q } = await parse(props)
  const r = await resolve(seg, locale, q.q)
  if (!r) notFound()
  if (r.kind === 'redirect') redirect(u(r.to, locale))

  let view: React.ReactNode
  switch (r.kind) {
    case 'home':
      view = <HomeView locale={locale} />
      break
    case 'search':
      view = <SearchView q={r.q} locale={locale} />
      break
    case 'estudios':
      view = <FamiliasView locale={locale} q={q} />
      break
    case 'tramites-index':
      view = <TramitesIndexView locale={locale} />
      break
    case 'escuela':
      view = <EscuelaView locale={locale} />
      break
    case 'list':
      view = <ListView collection={r.collection} locale={locale} q={q} path={path} />
      break
    case 'record':
      view = <RecordView collection={r.collection} id={r.id} locale={locale} />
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
