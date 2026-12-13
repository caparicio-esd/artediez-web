import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { Icon } from '@/components/frontend/SvgSprite'
import { localHref, searchSiteData } from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'

export const metadata: Metadata = {
  title: 'Buscar en Artediez',
  description:
    'Buscador federado de ciclos formativos, trámites de Secretaría, impresos PDF, avisos del Tablón y actualidad de Artediez.',
}

export default async function BuscarPage({
  params,
  searchParams,
}: PageProps<'/[lang]/buscar'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const sp = await searchParams
  const q = typeof sp.q === 'string' ? sp.q.trim() : ''
  const groups = q ? await searchSiteData(q, lang) : []
  const totalHits = groups.reduce((acc, g) => acc + g.items.length, 0)

  return (
    <>
      <section className="page-top">
        <p className="crumb mono">
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <span>{lang === 'en' ? 'Search' : 'Buscar'}</span>
        </p>

        <h1 className="page-h1">{lang === 'en' ? 'Search' : 'Buscar'}</h1>

        <div className="page-intro-grid">
          <div className="page-intro-side">
            <span className="mono muted">
              {q ? `${totalHits} resultados` : 'Ciclos · Trámites · PDFs · Tablón'}
            </span>
          </div>
          <div className="page-intro-main">
            <form action={localHref('/buscar', lang)} method="get" className="search-box">
              <input
                type="search"
                name="q"
                defaultValue={q}
                placeholder="Ej. Gráfica impresa, matrícula, convalidación, Erasmus…"
                aria-label="Término de búsqueda"
              />
              <button type="submit">{lang === 'en' ? 'Search' : 'Buscar'}</button>
            </form>
          </div>
        </div>
      </section>

      {q && groups.length === 0 && (
        <section className="empty-state">
          <h2>No hemos encontrado resultados para «{q}»</h2>
          <p className="muted">
            Prueba con términos más generales o navega directamente a las secciones principales.
          </p>
          <div className="empty-exits">
            <Link className="btn btn-ink" href={localHref('/estudios', lang)}>
              Estudios (14 ciclos)
            </Link>
            <Link className="btn btn-line" href={localHref('/acceso-y-tramites', lang)}>
              Acceso y trámites
            </Link>
            <Link className="btn btn-line" href={localHref('/tablon', lang)}>
              Tablón
            </Link>
          </div>
        </section>
      )}

      {groups.map((g) => (
        <section key={g.label} className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">
                {g.label} ({g.items.length})
              </h2>
            </div>
            <div className="sec-ruled-main">
              <div className="ruled-list">
                {g.items.map((it) => (
                  <Link key={it.id} href={it.href} className="ruled-row">
                    <div>
                      <span className="ruled-row-title">{it.title}</span>
                      {it.subtitle && <span className="ruled-row-sub">{it.subtitle}</span>}
                    </div>
                    <Icon name="i-arr" className="ic" />
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}

      <BloqueCierre variante="secretaria" locale={lang} />
    </>
  )
}
