import Link from 'next/link'
import { Banner, Breadcrumbs } from '@/components/site/parts'
import { getCiclos, getProyectos } from '@/lib/queries'
import { imgSrc } from '@/lib/urls'

export const metadata = { title: 'Muestra de proyectos finales' }

export default async function Proyectos({ searchParams }: { searchParams: Promise<{ ciclo?: string }> }) {
  const ciclo = (await searchParams).ciclo
  const [proyectos, ciclos] = await Promise.all([getProyectos(ciclo), getCiclos()])
  const actual = ciclos.find((c) => c.slug === ciclo)

  return (
    <>
      <Banner />
      <Breadcrumbs items={[{ label: 'Muestra de proyectos finales', href: ciclo ? '/proyectos' : undefined }, ...(actual ? [{ label: actual.nombre }] : [])]} />
      <div className="row two-col">
        <aside className="two-col__side">
          <nav className="sub-nav" aria-label="Filtrar por ciclo">
            <p className="sub-nav__title">Ciclos</p>
            <ul>
              <li className={!ciclo ? 'is-active' : undefined}>
                <Link href="/proyectos">Todos</Link>
              </li>
              {ciclos.map((c) => (
                <li key={c.id} className={c.slug === ciclo ? 'is-active' : undefined}>
                  <Link href={`/proyectos?ciclo=${c.slug}`}>{c.nombre}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </aside>
        <article className="two-col__main">
          <h1 className="entry-title">{actual ? `Proyectos de ${actual.nombre}` : 'Muestra de proyectos finales'}</h1>
          {proyectos.length === 0 && <p className="muted">Todavía no hay proyectos publicados{actual ? ' de este ciclo' : ''}.</p>}
          <div className="project-grid">
            {proyectos.map((p) => {
              const img = imgSrc(p.imagenPrincipal, 'card')
              const c = typeof p.ciclo === 'object' ? p.ciclo : null
              return (
                <Link key={p.id} href={`/proyectos/${p.slug}`} className="project-card">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  {img ? <img src={img} alt="" loading="lazy" /> : <span className="project-card__ph" />}
                  <strong>{p.titulo}</strong>
                  <span className="muted">
                    {p.autores?.map((a) => a.nombre).join(', ')}
                    {c ? ` · ${c.nombre}` : ''}
                  </span>
                </Link>
              )
            })}
          </div>
        </article>
      </div>
    </>
  )
}
