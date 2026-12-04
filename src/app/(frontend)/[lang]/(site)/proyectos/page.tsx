import { Link } from '@/components/site/Link'
import { Banner, Breadcrumbs } from '@/components/site/parts'
import { getCiclos, getProyectos } from '@/lib/queries'
import { imgSrc } from '@/lib/urls'
import { getDict } from '@/lib/request'

// Reads searchParams (pagination, filters, query): rendered per request, also when the build skips prerendering.
export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  return { title: (await getDict()).projects }
}

export default async function Proyectos({ searchParams }: { searchParams: Promise<{ ciclo?: string }> }) {
  const ciclo = (await searchParams).ciclo
  const [proyectos, ciclos] = await Promise.all([getProyectos(ciclo), getCiclos()])
  const actual = ciclos.find((c) => c.slug === ciclo)
  const d = await getDict()

  return (
    <>
      <Banner />
      <Breadcrumbs items={[{ label: d.projects, href: ciclo ? '/proyectos' : undefined }, ...(actual ? [{ label: actual.nombre }] : [])]} />
      <div className="row two-col">
        <aside className="two-col__side">
          <nav className="sub-nav" aria-label={d.filterByCycle}>
            <p className="sub-nav__title">{d.cycles}</p>
            <ul>
              <li className={!ciclo ? 'is-active' : undefined}>
                <Link href="/proyectos">{d.all}</Link>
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
          <h1 className="entry-title">{actual ? d.projectsOf(actual.nombre) : d.projects}</h1>
          {proyectos.length === 0 && <p className="muted">{d.noProjects(!!actual)}</p>}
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
