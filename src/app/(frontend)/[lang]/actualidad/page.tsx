import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getActualidadListData,
  localHref,
  TOKEN_VAR,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { actualidadUrl, fechaCorta, imgSrc } from '@/lib/urls'

export const metadata: Metadata = {
  title: 'Actualidad — Noticias, actividades, exposiciones y premios',
  description:
    'Lo que pasa en la Escuela Artediez: noticias, charlas, talleres, exposiciones, convocatorias y premios de las cinco familias profesionales.',
}

const TIPOS = [
  { value: '', es: 'Todas', en: 'All' },
  { value: 'noticias', es: 'Noticias', en: 'News' },
  { value: 'actividades', es: 'Actividades', en: 'Activities' },
  { value: 'exposiciones', es: 'Exposiciones', en: 'Exhibitions' },
  { value: 'convocatorias-y-premios', es: 'Convocatorias y premios', en: 'Calls & awards' },
]

const TIPO_LABEL: Record<string, string> = {
  noticias: 'Noticias',
  actividades: 'Actividades',
  exposiciones: 'Exposiciones',
  'convocatorias-y-premios': 'Premios y convocatorias',
}

export default async function ActualidadListPage({
  params,
  searchParams,
}: PageProps<'/[lang]/actualidad'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const sp = await searchParams
  const tipo = typeof sp.tipo === 'string' ? sp.tipo : ''
  const familia = typeof sp.familia === 'string' ? sp.familia : ''
  const page = Math.max(1, Number(sp.page || 1))

  const res = await getActualidadListData(lang, {
    tipo: tipo || undefined,
    familia: familia || undefined,
    page,
    limit: 12,
  })

  const makeHref = (nextTipo: string, nextFam: string, nextPage = 1) => {
    const q = new URLSearchParams()
    if (nextTipo) q.set('tipo', nextTipo)
    if (nextFam) q.set('familia', nextFam)
    if (nextPage > 1) q.set('page', String(nextPage))
    const qs = q.toString()
    return localHref(qs ? `/actualidad?${qs}` : '/actualidad', lang)
  }

  return (
    <>
      <section className="page-top" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <span>{lang === 'en' ? 'News & Events' : 'Actualidad'}</span>
        </p>

        <h1 className="page-h1" data-hero-title>
          {lang === 'en' ? 'News' : 'Actualidad'}
        </h1>

        <div className="page-intro-grid" data-hero-fade>
          <div className="page-intro-side">
            <span className="mono muted">
              {res.totalDocs} {res.totalDocs === 1 ? 'entrada' : 'entradas'}
            </span>
          </div>
          <div className="page-intro-main">
            <p className="page-lead">
              {lang === 'en'
                ? 'News, talks, workshops, exhibitions, open calls and awards from the workshops and departments of Artediez.'
                : 'Noticias, actividades, exposiciones, convocatorias y premios desde los talleres y departamentos de la escuela.'}
            </p>

            {/* Two-row inline filters (Figma 481:6370): Tipo + Familia */}
            <div className="filter-stack" role="navigation" aria-label="Filtrar actualidad">
              <div className="filter-row">
                <span className="mono filter-row-label">Tipo</span>
                <div className="filter-links">
                  {TIPOS.map((t) => (
                    <Link
                      key={t.value || 'all'}
                      href={makeHref(t.value, familia)}
                      aria-current={tipo === t.value ? 'true' : undefined}
                    >
                      {lang === 'en' ? t.en : t.es}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="filter-row">
                <span className="mono filter-row-label">Familia</span>
                <div className="filter-links">
                  <Link
                    href={makeHref(tipo, '')}
                    aria-current={!familia ? 'true' : undefined}
                  >
                    {lang === 'en' ? 'All' : 'Todas'}
                  </Link>
                  {res.familias.map((f: AnyDoc) => (
                    <Link
                      key={f.id}
                      href={makeHref(tipo, f.slug)}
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
        /* Zero-results state with 3 exits (Figma 482:6767) */
        <section className="empty-state" aria-live="polite">
          <h2>No hay entradas que coincidan con estos filtros</h2>
          <p className="muted">
            Puedes quitar uno de los filtros activos o volver a toda la actualidad de la escuela.
          </p>
          <div className="empty-exits">
            {tipo && familia && (
              <Link className="btn btn-ink" href={makeHref(tipo, '')}>
                Quitar filtro de familia
              </Link>
            )}
            {tipo && (
              <Link className="btn btn-line" href={makeHref('', familia)}>
                Ver todos los tipos
              </Link>
            )}
            <Link className="btn btn-ink" href={localHref('/actualidad', lang)}>
              Ver toda la actualidad
            </Link>
            <Link className="btn btn-line" href={localHref('/tablon', lang)}>
              Consultar avisos del Tablón
            </Link>
          </div>
        </section>
      ) : (
        <section className="blogs" style={{ paddingTop: 24 }}>
          <div className="by" data-stagger>
            {res.docs.map((ac: AnyDoc) => {
              const src = imgSrc(ac.imagen, 'card')
              const famObj =
                Array.isArray(ac.familias) && typeof ac.familias[0] === 'object'
                  ? (ac.familias[0] as AnyDoc)
                  : null
              const tipoText = ac.etiquetaTipo || TIPO_LABEL[ac.tipo] || 'Actualidad'
              const metaParts = [
                tipoText,
                famObj?.nombre,
                fechaCorta(ac.publishedAt),
              ].filter(Boolean)
              const cVar = TOKEN_VAR[famObj?.tokenColor || 'orange'] || 'var(--tint)'

              return (
                <Link
                  key={ac.id}
                  href={localHref(actualidadUrl(ac as never), lang)}
                  className="by-item"
                  data-cursor-label="Leer"
                >
                  <span className="mono by-cat">{metaParts.join(' · ')}</span>
                  <figure data-pixel>
                    {src ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={src} alt="" loading="lazy" />
                    ) : (
                      <div className="by-placeholder" style={{ ['--c' as string]: cVar }}>
                        <span className="mono">{tipoText}</span>
                        <strong>{ac.titulo}</strong>
                      </div>
                    )}
                  </figure>
                  <h2 className="by-title">{ac.titulo}</h2>
                  {ac.extracto && <p className="by-author">{ac.extracto}</p>}
                </Link>
              )
            })}
          </div>

          {res.totalPages > 1 && (
            <nav className="pagination mono" aria-label="Paginación de actualidad">
              <div>
                {res.hasPrevPage ? (
                  <Link href={makeHref(tipo, familia, res.page! - 1)}>← Anterior</Link>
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
                      href={makeHref(tipo, familia, pNum)}
                      aria-current={pNum === res.page ? 'page' : undefined}
                    >
                      {pNum}
                    </Link>
                  )
                })}
              </div>
              <div>
                {res.hasNextPage ? (
                  <Link href={makeHref(tipo, familia, res.page! + 1)}>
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

      <BloqueCierre variante="contacto" locale={lang} />
    </>
  )
}
