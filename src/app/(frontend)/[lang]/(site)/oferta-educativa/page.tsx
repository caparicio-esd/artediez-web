import { Link } from '@/components/site/Link'
import { Banner, Breadcrumbs } from '@/components/site/parts'
import { getCiclos } from '@/lib/queries'
import { cicloUrl } from '@/lib/urls'
import { getDict } from '@/lib/request'

export async function generateMetadata() {
  return { title: (await getDict()).courses }
}

export default async function OfertaEducativa() {
  const ciclos = await getCiclos()
  const d = await getDict()
  const porArea = new Map<string, typeof ciclos>()
  for (const c of ciclos) {
    const nombre = typeof c.area === 'object' ? c.area.nombre : d.other
    porArea.set(nombre, [...(porArea.get(nombre) ?? []), c])
  }

  return (
    <>
      <Banner />
      <Breadcrumbs items={[{ label: d.courses }]} />
      <div className="row two-col">
        <aside className="two-col__side" />
        <article className="two-col__main">
          <h1 className="entry-title">{d.courses}</h1>
          <div className="entry-content">
            {[...porArea].map(([area, lista]) => (
              <section key={area}>
                <h2>{area}</h2>
                <ul>
                  {lista.map((c) => (
                    <li key={c.id}>
                      <Link href={cicloUrl(c)}>{c.nombre}</Link>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        </article>
      </div>
    </>
  )
}
