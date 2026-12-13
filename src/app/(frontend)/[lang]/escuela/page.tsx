import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { EscuelaHistoryHud } from '@/components/frontend/ClientInteractive'
import { RichText } from '@/components/frontend/RichText'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getEscuelaData,
  localHref,
  TOKEN_VAR,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { imgSrc } from '@/lib/urls'

export const metadata: Metadata = {
  title: 'Escuela — Historia desde 1871, talleres y organización',
  description:
    'La Escuela Artediez es un centro público de la Comunidad de Madrid donde se enseñan Artes Plásticas y Diseño. Recorrido histórico desde las Escuelas de Artes y Oficios (1871/1907) hasta hoy.',
}

function docHref(doc: AnyDoc): string {
  if (doc.codigoPermanente) return `/documentos/vigente/${doc.codigoPermanente}`
  return doc.url || '#'
}

export default async function EscuelaNarrativePage({
  params,
}: PageProps<'/[lang]/escuela'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const { escuela, capitulos, documentos, subpaginas } = await getEscuelaData(lang)

  const datos: AnyDoc[] =
    Array.isArray(escuela?.datosInstitucionales) && escuela.datosInstitucionales.length > 0
      ? escuela.datosInstitucionales
      : [
          { etiqueta: 'Titularidad', valor: 'Centro público de la Comunidad de Madrid' },
          { etiqueta: 'Espacio europeo', valor: 'Enseñanzas artísticas superiores en el EEES' },
          { etiqueta: 'Erasmus+', valor: 'Titular de la Erasmus Charter for Higher Education' },
        ]

  const fotosApertura: AnyDoc[] = Array.isArray(escuela?.fotosApertura)
    ? escuela.fotosApertura
    : []

  const photo1 = imgSrc(fotosApertura[0]?.imagen, 'card') || '/images/hero-celosia.jpg'
  const photo2 = imgSrc(fotosApertura[1]?.imagen, 'card') || '/images/video-still.jpg'

  const hudChapters = capitulos.map((ch: AnyDoc) => ({
    id: `historia-${ch.slug}`,
    anio: ch.anioEtiqueta,
    placaCalle: ch.placaCalle || 'Calle del Pacífico, 25',
  }))

  return (
    <>
      {/* Narrative Opening (Figma 441:3392) */}
      <section className="escuela-open" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <span>{lang === 'en' ? 'The School' : 'Escuela'}</span>
        </p>

        <h1 className="escuela-phrase" data-hero-title>
          {lang === 'en' ? (
            <>
              Artediez is a public school in Madrid{' '}
              <span className="ht-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo1} alt="" />
              </span>{' '}
              where Plastic Arts and Design are{' '}
              <em className="craft" data-craft>
                taught
              </em>{' '}
              <span className="ht-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo2} alt="" />
              </span>{' '}
              since 1871.
            </>
          ) : (
            <>
              La Escuela Artediez es un centro público en Madrid{' '}
              <span className="ht-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo1} alt="" />
              </span>{' '}
              donde se{' '}
              <em className="craft" data-craft>
                enseñan
              </em>{' '}
              Artes Plásticas y Diseño{' '}
              <span className="ht-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo2} alt="" />
              </span>{' '}
              desde 1871.
            </>
          )}
        </h1>

        <dl className="facts" style={{ paddingInline: 0 }} data-stagger>
          {datos.map((d, idx) => (
            <div key={d.id || idx}>
              <dt className="mono">{d.etiqueta}</dt>
              <dd className="fact-text">{d.valor}</dd>
            </div>
          ))}
        </dl>

        {/* Subpage jump bar */}
        <nav className="jump-bar mono" aria-label="Secciones de Escuela">
          <a href="#historia">Historia (1871 – Hoy)</a>
          <a href="#documentos-centro">Documentos institucionales</a>
          {subpaginas.map((p: AnyDoc) => {
            const u = p.breadcrumbs?.at(-1)?.url ?? `/escuela/${p.slug}`
            return (
              <Link key={p.id} href={localHref(u, lang)}>
                {p.titulo} →
              </Link>
            )
          })}
        </nav>
      </section>

      {/* Continuous 9-Chapter Historical Scroll (#historia) */}
      <div id="historia">
        {capitulos.map((ch: AnyDoc, idx: number) => {
          const epochBg = TOKEN_VAR[ch.tokenColorEpoca || 'paper'] || 'var(--paper)'
          const archiveSrc =
            imgSrc(ch.imagenDestacada, 'hero') ||
            (idx === capitulos.length - 1 ? '/images/hero-celosia.jpg' : null)
          const isHoy = idx === capitulos.length - 1 || /hoy|today/i.test(String(ch.anioEtiqueta))

          return (
            <article
              key={ch.id}
              id={`historia-${ch.slug}`}
              className="historia-chapter"
              style={{ ['--epoch' as string]: epochBg }}
            >
              <div className="historia-grid">
                <div className="historia-left">
                  <p className="historia-year">{ch.anioEtiqueta}</p>
                  {archiveSrc && (
                    <div data-fade>
                      <figure className="historia-fig" data-pixel>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={archiveSrc} alt={ch.pieImagen || ch.titulo} loading="lazy" />
                      </figure>
                      {ch.pieImagen && <p className="mono muted">{ch.pieImagen}</p>}
                    </div>
                  )}
                  {ch.palabraRedaction && (
                    <em className="craft historia-craft" data-craft>
                      {ch.palabraRedaction}
                    </em>
                  )}
                </div>

                <div className="historia-right">
                  <p className="mono muted" data-fade>
                    {ch.capituloEtiqueta ||
                      `Capítulo ${String(ch.orden || idx + 1).padStart(2, '0')}`}
                    {ch.periodo ? ` · ${ch.periodo}` : ''}
                  </p>
                  <h2 className="historia-title" data-split>
                    {ch.titulo}
                  </h2>

                  <div data-fade>
                    <RichText data={ch.contenido} />
                  </div>

                  {isHoy && (
                    <div className="historia-hoy-kpis" data-stagger>
                      <div>
                        <span className="historia-hoy-num" data-num="5">
                          5
                        </span>
                        <span className="mono muted">Familias de oficios</span>
                      </div>
                      <div>
                        <span className="historia-hoy-num" data-num="14">
                          14
                        </span>
                        <span className="mono muted">Ciclos superiores</span>
                      </div>
                      <div>
                        <span className="historia-hoy-num" data-num="43">
                          43
                        </span>
                        <span className="mono muted">Socios Erasmus+</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {/* Fixed Street Plate & Year Index */}
      <EscuelaHistoryHud chapters={hudChapters} />

      {/* 05 — Documentos institucionales */}
      {documentos.length > 0 && (
        <section
          id="documentos-centro"
          className="sec-ruled"
          style={{ borderTop: '1px solid var(--ink)' }}
        >
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">Documentos del centro</h2>
            </div>
            <div className="sec-ruled-main">
              <div className="doc-grid">
                {documentos.map((d: AnyDoc) => (
                  <a key={d.id} href={docHref(d)} className="doc-btn">
                    <Icon name="i-doc" className="ic" />
                    <span>{d.titulo}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Subpages of Escuela (Instalaciones, Equipo y departamentos, Transparencia, Contacto) */}
      {subpaginas.length > 0 && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">Organización y espacios</h2>
            </div>
            <div className="sec-ruled-main">
              <div className="ruled-list">
                {subpaginas.map((sp: AnyDoc) => {
                  const u = sp.breadcrumbs?.at(-1)?.url ?? `/escuela/${sp.slug}`
                  return (
                    <Link key={sp.id} href={localHref(u, lang)} className="ruled-row">
                      <div>
                        <span className="ruled-row-title">{sp.titulo}</span>
                        {sp.entradilla && (
                          <span className="ruled-row-sub">{sp.entradilla}</span>
                        )}
                      </div>
                      <Icon name="i-arr" className="ic" />
                    </Link>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      <BloqueCierre variante="contacto" locale={lang} />
    </>
  )
}
