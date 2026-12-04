import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Banner, Breadcrumbs, PostTile } from '@/components/site/parts'
import { getAreaBySlug, getCiclosByArea, getPostsPage } from '@/lib/queries'
import { cicloUrl } from '@/lib/urls'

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

  return (
    <>
      <Banner image={area.imagen} seed={area.id} />
      <Breadcrumbs items={[{ label: 'Oferta Educativa', href: '/oferta-educativa' }, { label: area.nombre }]} />
      <div className="row two-col">
        <aside className="two-col__side">
          <nav className="sub-nav" aria-label="Ciclos del área">
            <p className="sub-nav__title">Ciclos</p>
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
          <p className="lead">
            Ciclos formativos de grado superior de Artes Plásticas y Diseño. Dos cursos, 2000 horas y 120 ECTS, con
            proyecto integrado y formación práctica en empresas.
          </p>

          <div className="ciclo-cards" style={{ ['--area' as string]: area.color ?? 'var(--link)' }}>
            {ciclos.map((c) => (
              <Link key={c.id} href={cicloUrl(c)} className="ciclo-card">
                <strong>{c.nombre}</strong>
                {c.titulacion && <span>{c.titulacion}</span>}
                <em>Ver ciclo →</em>
              </Link>
            ))}
            {ciclos.length === 0 && <p className="muted">No hay ciclos publicados en esta área.</p>}
          </div>

          {noticias.docs.length > 0 && (
            <>
              <h2>Noticias del área</h2>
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
