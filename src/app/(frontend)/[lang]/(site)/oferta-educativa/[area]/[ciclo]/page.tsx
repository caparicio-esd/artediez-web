import type { Metadata } from 'next'
import { Link } from '@/components/site/Link'
import { notFound, permanentRedirect } from 'next/navigation'
import { Banner, Breadcrumbs, RichText } from '@/components/site/parts'
import { getCicloBySlug } from '@/lib/queries'
import { cicloUrl, relUrl } from '@/lib/urls'
import { localePath } from '@/lib/i18n'
import { getDict, getLocale } from '@/lib/request'
import type { Ciclo } from '@/payload-types'

export const dynamicParams = true
export async function generateStaticParams() {
  return []
}

type Props = { params: Promise<{ area: string; ciclo: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ciclo = await getCicloBySlug((await params).ciclo)
  return ciclo ? { title: ciclo.nombre, description: ciclo.resumen ?? undefined } : {}
}

/** Pivots modules into "subject | 1st | 2nd" rows + weekly total + modules counted in total hours. */
function planDeHoras(modulos: NonNullable<Ciclo['modulos']>) {
  const semanales = new Map<string, Record<string, number>>()
  const totales = new Map<string, Record<string, number>>()
  for (const m of modulos) {
    const target = m.tipo === 'total' ? totales : semanales
    const row = target.get(m.nombre) ?? {}
    if (m.curso) row[m.curso] = (row[m.curso] ?? 0) + (m.horas ?? 0)
    target.set(m.nombre, row)
  }
  const suma = (curso: string) => [...semanales.values()].reduce((acc, r) => acc + (r[curso] ?? 0), 0)
  return { semanales: [...semanales], totales: [...totales], total: { '1': suma('1'), '2': suma('2') } }
}

const cell = (v?: number) => (v ? v : '–')

export default async function CicloPage({ params }: Props) {
  const { area: areaSlug, ciclo: slug } = await params
  const ciclo = await getCicloBySlug(slug)
  if (!ciclo) notFound()

  const area = typeof ciclo.area === 'object' ? ciclo.area : null
  if (area && area.slug !== areaSlug) permanentRedirect(localePath(cicloUrl(ciclo), await getLocale()))
  const d = await getDict()

  const plan = ciclo.modulos?.length ? planDeHoras(ciclo.modulos) : null
  const [turno, ...turnoDetalle] = (ciclo.turno ?? '').split('\n').filter(Boolean)
  const planEstudios = typeof ciclo.planEstudios === 'object' ? ciclo.planEstudios : null
  const duracion = [
    ciclo.duracionHoras && d.hours(ciclo.duracionHoras),
    ciclo.cursos && d.years(ciclo.cursos),
  ]
    .filter(Boolean)
    .join(' // ')

  return (
    <>
      <Banner image={ciclo.imagen} seed={ciclo.id} />
      <Breadcrumbs
        items={[
          { label: d.courses, href: '/oferta-educativa' },
          ...(area ? [{ label: area.nombre }] : []),
          { label: ciclo.nombre },
        ]}
      />

      <div className="row two-col">
        <aside className="two-col__side" />
        <article className="two-col__main ciclo">
          <h1 className="entry-title">{ciclo.nombre}</h1>

          {ciclo.titulacion && (
            <p>
              <strong>{d.qualification}</strong> {ciclo.titulacion}
            </p>
          )}

          <div className="ciclo__datos">
            {duracion && (
              <p>
                <strong>
                  {d.duration} {duracion}
                  {ciclo.ects ? ` (${ciclo.ects} ECTS)` : ''}
                </strong>
              </p>
            )}
            {turno && (
              <p>
                <strong>
                  {d.shift} {turno}
                </strong>
              </p>
            )}
            {turnoDetalle.map((t, i) => (
              <p key={i}>
                <em>{t}</em>
              </p>
            ))}
          </div>
          {ciclo.practicas && <p>
              {d.placements} {ciclo.practicas}
            </p>}

          <RichText data={ciclo.descripcion} />

          {!!ciclo.salidas?.length && (
            <p>
              <strong>{d.careers}</strong> {ciclo.salidas.map((s) => s.texto).join(', ')}…
            </p>
          )}

          <p>
            <Link href={`/proyectos?ciclo=${ciclo.slug}`}>{d.cycleProjects}</Link>
          </p>
          {planEstudios?.url && (
            <p>
              <a href={relUrl(planEstudios.url)} target="_blank" rel="noreferrer">
                {d.studyPlan}
              </a>
            </p>
          )}

          {plan && (
            <table className="horas">
              <thead>
                <tr>
                  <th>{d.hoursBySubject}</th>
                  <th>{d.year1}</th>
                  <th>{d.year2}</th>
                </tr>
              </thead>
              <tbody>
                {plan.semanales.map(([nombre, h]) => (
                  <tr key={nombre}>
                    <td>{nombre}</td>
                    <td>{cell(h['1'])}</td>
                    <td>{cell(h['2'])}</td>
                  </tr>
                ))}
                <tr className="horas__total">
                  <td>{d.totalHours}</td>
                  <td>{plan.total['1']}</td>
                  <td>{plan.total['2']}</td>
                </tr>
                {plan.totales.map(([nombre, h]) => (
                  <tr key={nombre}>
                    <td>{nombre}</td>
                    <td>{cell(h['1'])}</td>
                    <td>{cell(h['2'])}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </article>
      </div>
    </>
  )
}
