import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { RichText } from '@/components/frontend/RichText'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  asDocs,
  getProyectoDetailData,
  localHref,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { imgSrc, programaUrl } from '@/lib/urls'

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/proyectos/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params
  const locale = isLocale(lang) ? lang : 'es'
  const data = await getProyectoDetailData(slug, locale)
  if (!data) return { title: 'Proyecto no encontrado' }
  return {
    title: `${data.proyecto.titulo} — Proyectos`,
    description: data.proyecto.resumen || undefined,
  }
}

export default async function ProyectoDetailPage({
  params,
}: PageProps<'/[lang]/proyectos/[slug]'>) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()

  const data = await getProyectoDetailData(slug, lang)
  if (!data) notFound()

  const { proyecto, relacionados } = data
  const prog = typeof proyecto.programa === 'object' ? (proyecto.programa as AnyDoc) : null
  const mainImg = imgSrc(proyecto.imagenPrincipal, 'hero')
  const galeria = asDocs(proyecto.galeria)
  const memoriaDoc =
    proyecto.memoria && typeof proyecto.memoria === 'object'
      ? (proyecto.memoria as AnyDoc)
      : null
  const memoriaHref = memoriaDoc
    ? memoriaDoc.codigoPermanente
      ? `/documentos/vigente/${memoriaDoc.codigoPermanente}`
      : memoriaDoc.url
    : null

  const autoria =
    proyecto.creditosTexto ||
    (Array.isArray(proyecto.autores)
      ? proyecto.autores.map((a: AnyDoc) => a.nombre).filter(Boolean).join(', ')
      : '')

  return (
    <>
      <article>
        <header className="page-top">
          <p className="crumb mono">
            <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
            <span aria-hidden="true">/</span>
            <Link href={localHref('/proyectos', lang)}>Proyectos</Link>
            {prog && (
              <>
                <span aria-hidden="true">/</span>
                <Link href={localHref(programaUrl(prog as never), lang)}>{prog.nombre}</Link>
              </>
            )}
          </p>

          <h1 className="page-h1--entry">{proyecto.titulo}</h1>

          <div className="page-intro-grid" style={{ marginTop: 32 }}>
            <div className="page-intro-side">
              {autoria && <p className="mono">{autoria}</p>}
              {proyecto.fotografo && (
                <p className="mono muted" style={{ marginTop: 6 }}>
                  Foto: {proyecto.fotografo}
                </p>
              )}
            </div>

            <div className="page-intro-main">
              {proyecto.resumen && <p className="page-lead">{proyecto.resumen}</p>}

              <dl className="ficha ficha-inline" style={{ marginTop: 28 }}>
                {prog && (
                  <div>
                    <dt className="mono">Ciclo formativo</dt>
                    <dd>
                      <Link href={localHref(programaUrl(prog as never), lang)}>
                        {prog.nombre} →
                      </Link>
                    </dd>
                  </div>
                )}
                {autoria && (
                  <div>
                    <dt className="mono">Autoría</dt>
                    <dd>{autoria}</dd>
                  </div>
                )}
                {proyecto.salidaProfesionalClave && (
                  <div>
                    <dt className="mono">Ámbito</dt>
                    <dd>{proyecto.salidaProfesionalClave}</dd>
                  </div>
                )}
              </dl>

              {mainImg && (
                <figure
                  style={{
                    marginTop: 32,
                    aspectRatio: proyecto.orientacionImagen === '2:3' ? '2 / 3' : '3 / 2',
                    maxWidth: proyecto.orientacionImagen === '2:3' ? 540 : 920,
                    overflow: 'hidden',
                    background: 'var(--tint)',
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mainImg}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </figure>
              )}
            </div>
          </div>
        </header>

        <section className="sec-ruled" style={{ paddingTop: 12 }}>
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side" />
            <div className="sec-ruled-prose">
              <RichText data={proyecto.descripcion} />

              {memoriaHref && (
                <div style={{ marginTop: 28 }}>
                  <a href={memoriaHref} className="doc-btn">
                    <Icon name="i-doc" className="ic" />
                    <span>Descargar memoria del proyecto (PDF)</span>
                  </a>
                </div>
              )}
            </div>
          </div>
        </section>

        {galeria.length > 0 && (
          <section className="sec-ruled">
            <div className="by" style={{ paddingInline: 0 }}>
              {galeria.map((m, idx) => {
                const gSrc = imgSrc(m, 'card')
                if (!gSrc) return null
                return (
                  <div key={m.id || idx} className="by-item">
                    <figure data-pixel>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={gSrc} alt={m.alt || ''} loading="lazy" />
                    </figure>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </article>

      {relacionados.length > 0 && (
        <section className="blogs" style={{ borderTop: '1px solid var(--ink)' }}>
          <div className="blogs-head grid">
            <p className="eyebrow dark rule col-eyebrow">Del mismo ciclo</p>
            <h2 className="display col-title">Más proyectos</h2>
          </div>
          <div className="by">
            {relacionados.map((rel: AnyDoc, idx: number) => {
              const rSrc =
                imgSrc(rel.imagenPrincipal, 'card') ||
                `/images/gi/${['11', '19', '27'][idx % 3]}.jpg`
              return (
                <Link
                  key={rel.id}
                  href={localHref(`/proyectos/${rel.slug}`, lang)}
                  className="by-item"
                  data-cursor-label="Ver"
                >
                  <figure data-pixel>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={rSrc} alt="" loading="lazy" />
                  </figure>
                  <h3 className="by-title">{rel.titulo}</h3>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <BloqueCierre variante="acceso" locale={lang} />
    </>
  )
}
