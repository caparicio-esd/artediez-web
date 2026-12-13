import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { ProyectoSubmitForm } from '@/components/frontend/ClientInteractive'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getProyectosListData,
  localHref,
  TOKEN_VAR,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { imgSrc } from '@/lib/urls'

export const metadata: Metadata = {
  title: 'Proyectos de estudiantes — Trabajos y proyectos finales',
  description:
    'Muestra de proyectos finales, proyectos integrados y trabajos de taller de estudiantes de los catorce ciclos de Artediez.',
}

export default async function ProyectosListPage({
  params,
  searchParams,
}: PageProps<'/[lang]/proyectos'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const sp = await searchParams
  const familia = typeof sp.familia === 'string' ? sp.familia : ''
  const ciclo = typeof sp.ciclo === 'string' ? sp.ciclo : ''
  const page = Math.max(1, Number(sp.page || 1))

  const res = await getProyectosListData(lang, {
    familia: familia || undefined,
    ciclo: ciclo || undefined,
    page,
    limit: 18,
  })

  const makeHref = (nFam: string, nCiclo: string, nPage = 1) => {
    const q = new URLSearchParams()
    if (nFam) q.set('familia', nFam)
    if (nCiclo) q.set('ciclo', nCiclo)
    if (nPage > 1) q.set('page', String(nPage))
    const qs = q.toString()
    return localHref(qs ? `/proyectos?${qs}` : '/proyectos', lang)
  }

  return (
    <>
      <section className="page-top" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <span>{lang === 'en' ? 'Projects' : 'Proyectos'}</span>
        </p>

        <h1 className="page-h1" data-hero-title>
          {lang === 'en' ? 'Projects' : 'Proyectos'}
        </h1>

        <div className="page-intro-grid" data-hero-fade>
          <div className="page-intro-side">
            <span className="mono muted">{res.totalDocs} proyectos</span>
          </div>
          <div className="page-intro-main">
            <p className="page-lead">
              Trabajos de taller, proyectos integrados y proyectos finales realizados por
              estudiantes de las cinco familias de Artediez.
            </p>

            <div style={{ marginTop: 24 }}>
              <ProyectoSubmitForm
                ciclos={res.ciclos.map((c: AnyDoc) => ({ id: c.id, nombre: c.nombre }))}
              />
            </div>

            <div className="filter-stack" role="navigation" aria-label="Filtrar proyectos">
              <div className="filter-row">
                <span className="mono filter-row-label">Familia</span>
                <div className="filter-links">
                  <Link
                    href={makeHref('', '')}
                    aria-current={!familia && !ciclo ? 'true' : undefined}
                  >
                    Todas
                  </Link>
                  {res.familias.map((f: AnyDoc) => (
                    <Link
                      key={f.id}
                      href={makeHref(f.slug, '')}
                      aria-current={familia === f.slug ? 'true' : undefined}
                    >
                      {f.nombre}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {res.docs.length === 0 ? (
        <section className="empty-state">
          <h2>No hay proyectos publicados con este filtro</h2>
          <div className="empty-exits">
            <Link className="btn btn-ink" href={localHref('/proyectos', lang)}>
              Ver todos los proyectos
            </Link>
            <Link className="btn btn-line" href={localHref('/estudios', lang)}>
              Ver los 14 ciclos
            </Link>
          </div>
        </section>
      ) : (
        <section className="blogs" style={{ paddingTop: 24 }}>
          <div className="by" data-stagger>
            {res.docs.map((p: AnyDoc, idx: number) => {
              const src =
                imgSrc(p.imagenPrincipal, 'card') ||
                `/images/gi/${['01', '04', '07', '11', '12', '19', '27', '31'][idx % 8]}.jpg`
              const prog = typeof p.programa === 'object' ? (p.programa as AnyDoc) : null
              const fam = typeof p.familia === 'object' ? (p.familia as AnyDoc) : null
              const autoria =
                p.creditosTexto ||
                (Array.isArray(p.autores)
                  ? p.autores.map((a: AnyDoc) => a.nombre).filter(Boolean).join(', ')
                  : '')
              const isPortrait = p.orientacionImagen === '2:3'
              const cVar = TOKEN_VAR[fam?.tokenColor || 'orange'] || 'var(--tint)'

              return (
                <Link
                  key={p.id}
                  href={localHref(`/proyectos/${p.slug}`, lang)}
                  className={`by-item${isPortrait ? ' is-portrait' : ''}`}
                  data-cursor-label="Ver"
                >
                  <span className="mono by-cat">{prog?.nombre || fam?.nombre || 'Proyecto'}</span>
                  <figure data-pixel>
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="" loading="lazy" />
                    ) : (
                      <div className="by-placeholder" style={{ ['--c' as string]: cVar }}>
                        <span className="mono">Artediez</span>
                        <strong>{p.titulo}</strong>
                      </div>
                    )}
                  </figure>
                  <h2 className="by-title">{p.titulo}</h2>
                  {autoria && <p className="by-author">{autoria}</p>}
                </Link>
              )
            })}
          </div>

          {res.totalPages > 1 && (
            <nav className="pagination mono" aria-label="Paginación de proyectos">
              <div>
                {res.hasPrevPage ? (
                  <Link href={makeHref(familia, ciclo, res.page! - 1)}>← Anterior</Link>
                ) : (
                  <span className="muted">← Anterior</span>
                )}
              </div>
              <div className="pagination-pages">
                {Array.from({ length: Math.min(res.totalPages, 9) }, (_, i) => {
                  const pNum = i + 1
                  return (
                    <Link
                      key={pNum}
                      href={makeHref(familia, ciclo, pNum)}
                      aria-current={pNum === res.page ? 'page' : undefined}
                    >
                      {pNum}
                    </Link>
                  )
                })}
              </div>
              <div>
                {res.hasNextPage ? (
                  <Link href={makeHref(familia, ciclo, res.page! + 1)}>
                    Siguiente <Icon name="i-arr" className="ic" />
                  </Link>
                ) : (
                  <span className="muted">Siguiente →</span>
                )}
              </div>
            </nav>
          )}
        </section>
      )}

      <BloqueCierre variante="acceso" locale={lang} />
    </>
  )
}
