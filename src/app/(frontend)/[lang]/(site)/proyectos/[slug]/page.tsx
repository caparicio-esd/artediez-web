import type { Metadata } from 'next'
import { Link } from '@/components/site/Link'
import { notFound } from 'next/navigation'
import { Banner, Breadcrumbs, RichText } from '@/components/site/parts'
import { getProyecto } from '@/lib/queries'
import { cicloUrl, imgSrc, relUrl } from '@/lib/urls'
import { getDict } from '@/lib/request'
import type { Media } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

export const dynamicParams = true
export async function generateStaticParams() {
  return []
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await getProyecto((await params).slug)
  return p ? { title: p.titulo } : {}
}

const embed = (url: string) => {
  const yt = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/)
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`
  const vimeo = url.match(/vimeo\.com\/(\d+)/)
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : null
}

export default async function ProyectoPage({ params }: Props) {
  const p = await getProyecto((await params).slug)
  if (!p) notFound()
  const ciclo = typeof p.ciclo === 'object' ? p.ciclo : null
  const curso = typeof p.curso === 'object' ? p.curso : null
  const galeria = (p.galeria ?? []).filter((m): m is Media => typeof m === 'object')
  const memoria = typeof p.memoria === 'object' ? p.memoria : null
  const video = p.video ? embed(p.video) : null
  const d = await getDict()

  return (
    <>
      <Banner image={p.imagenPrincipal} seed={p.id} />
      <Breadcrumbs
        items={[
          { label: d.projects, href: '/proyectos' },
          ...(ciclo ? [{ label: ciclo.nombre, href: `/proyectos?ciclo=${ciclo.slug}` }] : []),
          { label: p.titulo },
        ]}
      />
      <div className="row two-col">
        <aside className="two-col__side">
          <dl className="ficha">
            {!!p.autores?.length && (
              <>
                <dt>{d.authors}</dt>
                <dd>{p.autores.map((a) => a.nombre).join(', ')}</dd>
              </>
            )}
            {ciclo && (
              <>
                <dt>{d.cycle}</dt>
                <dd>
                  <Link href={cicloUrl(ciclo)}>{ciclo.nombre}</Link>
                </dd>
              </>
            )}
            {curso && (
              <>
                <dt>{d.academicYear}</dt>
                <dd>{curso.nombre}</dd>
              </>
            )}
          </dl>
        </aside>
        <article className="two-col__main">
          <h1 className="entry-title">{p.titulo}</h1>
          <RichText data={p.descripcion} />
          {video && (
            <div className="video">
              <iframe src={video} title={p.titulo} allowFullScreen loading="lazy" />
            </div>
          )}
          {galeria.length > 0 && (
            <div className="gallery">
              {galeria.map((m) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={m.id} src={imgSrc(m, 'card') ?? ''} alt={m.alt} loading="lazy" />
              ))}
            </div>
          )}
          {memoria?.url && (
            <p>
              <a className="button" href={relUrl(memoria.url)} target="_blank" rel="noreferrer">
                {d.downloadReport}
              </a>
            </p>
          )}
        </article>
      </div>
    </>
  )
}
