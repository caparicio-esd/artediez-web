import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getSiteChromeData,
  localHref,
  TOKEN_VAR,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { imgSrc, programaUrl } from '@/lib/urls'

export const metadata: Metadata = {
  title: 'Estudios — 14 ciclos formativos de grado superior',
  description:
    'Catorce ciclos formativos de grado superior de Artes Plásticas y Diseño en Madrid organizados en cinco familias profesionales.',
}

function cicloHasShift(ciclo: AnyDoc, shift: 'manana' | 'tarde'): boolean {
  if (Array.isArray(ciclo.turnos) && ciclo.turnos.length > 0) {
    return ciclo.turnos.includes(shift)
  }
  const t = String(ciclo.turnoTexto || '').toLowerCase()
  if (shift === 'manana') return t.includes('mañana') || t.includes('diurno') || !t.includes('tarde')
  return t.includes('tarde') || t.includes('vespertino')
}

function formatShiftSummary(ciclo: AnyDoc): string {
  const hasM = cicloHasShift(ciclo, 'manana')
  const hasT = cicloHasShift(ciclo, 'tarde')
  const turnoLabel =
    ciclo.turnoEtiqueta || (hasM && hasT ? 'Mañana y tarde' : hasT ? 'Tarde' : 'Mañana')
  const planLabel = String(ciclo.plan || ciclo.regimenNormativo || 'LOE').toUpperCase()
  const hNum = ciclo.duracionHoras || ciclo.horasTotales || 2000
  const horas = `${Number(hNum).toLocaleString('es-ES')} h`
  return `${turnoLabel} · ${planLabel} · ${horas}`
}

export default async function EstudiosPage({
  params,
  searchParams,
}: PageProps<'/[lang]/estudios'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const sp = await searchParams
  const familiaFilter = typeof sp.familia === 'string' ? sp.familia : ''
  const turnoFilter =
    sp.turno === 'manana' || sp.turno === 'tarde' ? sp.turno : ''

  const { familias, ciclos } = await getSiteChromeData(lang)

  const totalAll = ciclos.length
  const totalManana = ciclos.filter((c: AnyDoc) => cicloHasShift(c, 'manana')).length
  const totalTarde = ciclos.filter((c: AnyDoc) => cicloHasShift(c, 'tarde')).length

  const buildFilterHref = (nextFam: string, nextTurno: string) => {
    const q = new URLSearchParams()
    if (nextFam) q.set('familia', nextFam)
    if (nextTurno) q.set('turno', nextTurno)
    const qs = q.toString()
    return localHref(qs ? `/estudios?${qs}` : '/estudios', lang)
  }

  const visibleFamilias = familias
    .filter((f: AnyDoc) => !familiaFilter || f.slug === familiaFilter)
    .map((f: AnyDoc) => ({
      ...f,
      ciclos: ((f.ciclos ?? []) as AnyDoc[]).filter((c) =>
        turnoFilter ? cicloHasShift(c, turnoFilter) : true,
      ),
    }))
    .filter((f: AnyDoc) => f.ciclos.length > 0)

  return (
    <>
      <section className="page-top" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <span>{lang === 'en' ? 'Programmes' : 'Estudios'}</span>
        </p>

        <h1 className="page-h1" data-hero-title>
          {lang === 'en' ? 'Programmes' : 'Estudios'}
        </h1>

        <div className="page-intro-grid" data-hero-fade>
          <div className="page-intro-side">
            <span className="mono muted">
              {totalAll} {lang === 'en' ? 'higher degrees · 120 ECTS' : 'ciclos de grado superior'}
            </span>
          </div>
          <div className="page-intro-main">
            <p className="page-lead">
              {lang === 'en'
                ? 'Fourteen higher vocational degrees in Plastic Arts and Design across five families, taught in a public workshop school in central Madrid.'
                : 'Catorce ciclos formativos de grado superior de Artes Plásticas y Diseño organizados en cinco familias profesionales.'}
            </p>

            {/* Inline filter rows (Figma 452:4023): Familia + Turno */}
            <div className="filter-stack" role="navigation" aria-label="Filtrar estudios">
              <div className="filter-row">
                <span className="mono filter-row-label">Familia</span>
                <div className="filter-links">
                  <Link
                    href={buildFilterHref('', turnoFilter)}
                    aria-current={!familiaFilter ? 'true' : undefined}
                  >
                    Todas ({familias.length})
                  </Link>
                  {familias.map((f: AnyDoc) => (
                    <Link
                      key={f.id}
                      href={buildFilterHref(f.slug, turnoFilter)}
                      aria-current={familiaFilter === f.slug ? 'true' : undefined}
                    >
                      {f.nombre} ({(f.ciclos ?? []).length})
                    </Link>
                  ))}
                </div>
              </div>

              <div className="filter-row">
                <span className="mono filter-row-label">Turno</span>
                <div className="filter-links">
                  <Link
                    href={buildFilterHref(familiaFilter, '')}
                    aria-current={!turnoFilter ? 'true' : undefined}
                  >
                    Todos ({totalAll})
                  </Link>
                  <Link
                    href={buildFilterHref(familiaFilter, 'manana')}
                    aria-current={turnoFilter === 'manana' ? 'true' : undefined}
                  >
                    Mañana ({totalManana})
                  </Link>
                  <Link
                    href={buildFilterHref(familiaFilter, 'tarde')}
                    aria-current={turnoFilter === 'tarde' ? 'true' : undefined}
                  >
                    Tarde ({totalTarde})
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="estudios-list" aria-label="Listado de ciclos por familia">
        {visibleFamilias.map((fam: AnyDoc, fIdx: number) => {
          const cVar = TOKEN_VAR[fam.tokenColor] || 'var(--c-orange)'
          return (
            <div
              key={fam.id}
              id={fam.slug}
              className="estudios-fam"
              style={{ ['--c' as string]: cVar }}
            >
              <div className="estudios-fam-head">
                <span className="estudios-fam-dot" aria-hidden="true" />
                <h2 className="estudios-fam-title" data-split>
                  {fam.nombre}
                </h2>
              </div>

              <div className="estudios-rows-wrap">
                <div className="estudios-rows" data-stagger>
                  {(fam.ciclos as AnyDoc[]).map((c, cIdx) => {
                    const previewSrc =
                      imgSrc(c.imagen, 'card') ||
                      `/images/gi/${['27', '12', '04', '19', '31', '11'][(fIdx + cIdx) % 6]}.jpg`
                    return (
                      <Link
                        key={c.id}
                        href={localHref(programaUrl(c as never), lang)}
                        className="estudios-row"
                        data-cursor-label="Ver ciclo"
                      >
                        <span className="estudios-row-name">{c.nombre}</span>
                        <span className="mono estudios-row-meta">
                          {formatShiftSummary(c)}{' '}
                          <Icon name="i-arr" className="ic" />
                        </span>
                        <span className="estudios-row-preview" aria-hidden="true">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={previewSrc} alt="" loading="lazy" />
                        </span>
                      </Link>
                    )
                  })}
                </div>
              </div>
            </div>
          )
        })}
      </section>

      <BloqueCierre variante="acceso" locale={lang} />
    </>
  )
}
