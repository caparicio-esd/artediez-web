import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getTablonListData,
  localHref,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { avisoUrl, fechaCorta } from '@/lib/urls'

export const metadata: Metadata = {
  title: 'Tablón — Avisos oficiales de Secretaría y Jefatura',
  description:
    'Tablón oficial de avisos vigentes de Secretaría, Jefatura de Estudios y Proyectos finales de la Escuela de Arte nº 10 Artediez.',
}

const TIPOS = [
  { value: '', label: 'Todos' },
  { value: 'secretaria', label: 'Secretaría' },
  { value: 'jefatura', label: 'Jefatura' },
  { value: 'proyecto-final', label: 'Proyecto final' },
]

const CURSOS = [
  { value: '', label: 'Todos los cursos' },
  { value: 'primero', label: 'Primer curso' },
  { value: 'segundo', label: 'Segundo curso' },
  { value: 'proyecto-final', label: 'Proyecto final' },
  { value: 'egresados', label: 'Titulados' },
]

const TIPO_NAME: Record<string, string> = {
  secretaria: 'Secretaría',
  jefatura: 'Jefatura',
  'proyecto-final': 'Proyecto final',
}

export default async function TablonListPage({
  params,
  searchParams,
}: PageProps<'/[lang]/tablon'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const sp = await searchParams
  const tipo = typeof sp.tipo === 'string' ? sp.tipo : ''
  const curso = typeof sp.curso === 'string' ? sp.curso : ''
  const familia = typeof sp.familia === 'string' ? sp.familia : ''
  const page = Math.max(1, Number(sp.page || 1))

  const res = await getTablonListData(lang, {
    tipo: tipo || undefined,
    curso: curso || undefined,
    familia: familia || undefined,
    page,
    limit: 15,
  })

  const makeHref = (nTipo: string, nCurso: string, nFam: string, nPage = 1) => {
    const q = new URLSearchParams()
    if (nTipo) q.set('tipo', nTipo)
    if (nCurso) q.set('curso', nCurso)
    if (nFam) q.set('familia', nFam)
    if (nPage > 1) q.set('page', String(nPage))
    const qs = q.toString()
    return localHref(qs ? `/tablon?${qs}` : '/tablon', lang)
  }

  return (
    <>
      <section className="page-top" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <span>Tablón</span>
        </p>

        <h1 className="page-h1" data-hero-title>
          Tablón
        </h1>

        <div className="page-intro-grid" data-hero-fade>
          <div className="page-intro-side">
            <span className="mono muted">{res.totalDocs} avisos vigentes</span>
          </div>
          <div className="page-intro-main">
            <p className="page-lead">
              Avisos oficiales en vigor de Secretaría, Jefatura de Estudios y convocatorias de
              Proyecto final. Los listados nominales caducan automáticamente al cerrarse su plazo.
            </p>

            {/* Filters (Figma 482:6570): Tipo + Curso + Familia */}
            <div className="filter-stack" role="navigation" aria-label="Filtrar Tablón">
              <div className="filter-row">
                <span className="mono filter-row-label">Origen</span>
                <div className="filter-links">
                  {TIPOS.map((t) => (
                    <Link
                      key={t.value || 'all'}
                      href={makeHref(t.value, curso, familia)}
                      aria-current={tipo === t.value ? 'true' : undefined}
                    >
                      {t.label}
                    </Link>
                  ))}
                </div>
              </div>

              <div className="filter-row">
                <span className="mono filter-row-label">Destinatario</span>
                <div className="filter-links">
                  {CURSOS.map((c) => (
                    <Link
                      key={c.value || 'all'}
                      href={makeHref(tipo, c.value, familia)}
                      aria-current={curso === c.value ? 'true' : undefined}
                    >
                      {c.label}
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
          <h2>No hay avisos vigentes con estos filtros</h2>
          <p className="muted">
            Los avisos con fecha de caducidad vencida se retiran automáticamente del Tablón público.
          </p>
          <div className="empty-exits">
            <Link className="btn btn-ink" href={localHref('/tablon', lang)}>
              Ver todo el Tablón vigente
            </Link>
            <Link className="btn btn-line" href={localHref('/acceso-y-tramites', lang)}>
              Ir a Acceso y trámites
            </Link>
          </div>
        </section>
      ) : (
        <section className="sec-ruled" style={{ paddingTop: 12 }}>
          <div className="ruled-list" data-stagger>
            {res.docs.map((av: AnyDoc) => (
              <Link
                key={av.id}
                href={localHref(avisoUrl(av as never), lang)}
                className="tablon-row"
              >
                <span className="mono muted">{fechaCorta(av.publishedAt)}</span>
                <span className="mono">{TIPO_NAME[av.tipo] || 'Tablón'}</span>
                <div>
                  <span className="ruled-row-title">{av.titulo}</span>
                  {(av.nota || av.resumen) && (
                    <span className="ruled-row-sub">{av.nota || av.resumen}</span>
                  )}
                </div>
                <span className="mono">
                  <Icon name="i-arr" className="ic" />
                </span>
              </Link>
            ))}
          </div>

          {res.totalPages > 1 && (
            <nav className="pagination mono" style={{ marginInline: 0 }} aria-label="Paginación del Tablón">
              <div>
                {res.hasPrevPage ? (
                  <Link href={makeHref(tipo, curso, familia, res.page! - 1)}>← Anterior</Link>
                ) : (
                  <span className="muted">← Anterior</span>
                )}
              </div>
              <div className="pagination-pages">
                {Array.from({ length: res.totalPages }, (_, i) => {
                  const pNum = i + 1
                  return (
                    <Link
                      key={pNum}
                      href={makeHref(tipo, curso, familia, pNum)}
                      aria-current={pNum === res.page ? 'page' : undefined}
                    >
                      {pNum}
                    </Link>
                  )
                })}
              </div>
              <div>
                {res.hasNextPage ? (
                  <Link href={makeHref(tipo, curso, familia, res.page! + 1)}>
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

      <BloqueCierre variante="secretaria" locale={lang} />
    </>
  )
}
