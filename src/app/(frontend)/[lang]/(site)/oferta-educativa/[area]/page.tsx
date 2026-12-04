import type { Metadata } from 'next'
import { Link } from '@/components/site/Link'
import { notFound } from 'next/navigation'
import { Banner, Breadcrumbs, PostTile } from '@/components/site/parts'
import { getAreaBySlug, getCiclosByArea, getPostsPage } from '@/lib/queries'
import { cicloUrl } from '@/lib/urls'
import { getDict } from '@/lib/request'

type Props = { params: Promise<{ area: string }> }

export const dynamicParams = true
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const area = await getAreaBySlug((await params).area)
  return area ? { title: area.nombre } : {}
}

/** Subject area: its courses and the latest related news. */
export default async function AreaPage({ params }: Props) {
  const area = await getAreaBySlug((await params).area)
  if (!area) notFound()
  const [ciclos, noticias] = await Promise.all([
    getCiclosByArea(area.id),
    getPostsPage({ areas: { in: [area.id] } }, 1, 4),
  ])
  const d = await getDict()

  return (
    <>
      <Banner image={area.imagen} seed={area.id} />
      <Breadcrumbs items={[{ label: d.courses, href: '/oferta-educativa' }, { label: area.nombre }]} />
      <div className="row two-col">
        <aside className="two-col__side">
          <nav className="sub-nav" aria-label={d.areaCycles}>
            <p className="sub-nav__title">{d.cycles}</p>
            <ul>
              {ciclos.map((c) => (
                <li key={c.id}>
                  <Link href={cicloUrl(c)}>{c.nombre}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <article className="two-col__main">
          <h1 className="entry-title">{area.nombre}</h1>
          <p className="lead">{d.areaLead}</p>

          <div className="ciclo-cards" style={{ ['--area' as string]: area.color ?? 'var(--link)' }}>
            {ciclos.map((c) => (
              <Link key={c.id} href={cicloUrl(c)} className="ciclo-card">
                <strong>{c.nombre}</strong>
                {c.titulacion && <span>{c.titulacion}</span>}
                <em>{d.seeCycle}</em>
              </Link>
            ))}
            {ciclos.length === 0 && <p className="muted">{d.noCycles}</p>}
          </div>

          {noticias.docs.length > 0 && (
            <>
              <h2>{d.areaNews}</h2>
              <div className="grid-2">
                {noticias.docs.map((p) => (
                  <PostTile key={p.id} post={p} />
                ))}
              </div>
            </>
          )}
        </article>
      </div>
    </>
  )
}
