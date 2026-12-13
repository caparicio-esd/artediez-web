import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import {
  TramitesSearchSections,
  type ImpresoListItem,
  type TramiteListItem,
} from '@/components/frontend/ClientInteractive'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getTramitesIndexData,
  localHref,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { tramiteUrl } from '@/lib/urls'

export const metadata: Metadata = {
  title: 'Acceso y trámites — Secretaría',
  description:
    'Guía completa de admisión, matrícula, becas, convalidaciones, certificados, títulos e impresos oficiales de Secretaría en Artediez.',
}

const MOMENT_META = [
  { key: 'antes-de-entrar', code: '01', es: 'Antes de entrar', en: 'Before applying' },
  { key: 'admision', code: '02', es: 'Admisión', en: 'Admission' },
  { key: 'matricula-y-pagos', code: '03', es: 'Matrícula y pagos', en: 'Enrolment & fees' },
  { key: 'durante-el-curso', code: '04', es: 'Durante el curso', en: 'During the year' },
  { key: 'al-terminar', code: '05', es: 'Al terminar', en: 'Graduating & degrees' },
]

function primaryDeadlineText(tr: AnyDoc): string {
  if (Array.isArray(tr.plazos) && tr.plazos[0]?.textoPlazo) {
    return tr.plazos[0].textoPlazo
  }
  const plazoClave = Array.isArray(tr.datosClave)
    ? tr.datosClave.find((d: AnyDoc) => /plazo|fecha|cuando/i.test(String(d.etiqueta || '')))
    : null
  if (plazoClave?.valor) return plazoClave.valor
  return 'Todo el curso'
}

export default async function TramitesIndexPage({
  params,
  searchParams,
}: PageProps<'/[lang]/acceso-y-tramites'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const sp = await searchParams
  const initialQuery = typeof sp.q === 'string' ? sp.q : ''

  const { tramites, abiertos, hayAbiertosReales, impresos } =
    await getTramitesIndexData(lang)

  const groups = MOMENT_META.map((m) => {
    const items: TramiteListItem[] = tramites
      .filter((tr: AnyDoc) => tr.momentoCurso === m.key)
      .map((tr: AnyDoc) => ({
        id: tr.id,
        titulo: tr.titulo,
        resumen: tr.resumen || tr.paraQuien || '',
        momentoCurso: m.key,
        plazoTexto: primaryDeadlineText(tr),
        href: localHref(tramiteUrl(tr as never), lang),
      }))
    return {
      key: m.key,
      code: m.code,
      title: lang === 'en' ? m.en : m.es,
      items,
    }
  }).filter((g) => g.items.length > 0)

  const impresoItems: ImpresoListItem[] = impresos.map((doc: AnyDoc) => ({
    id: doc.id,
    numero: doc.numeroImpreso ? String(doc.numeroImpreso) : '',
    titulo: doc.titulo,
    href: doc.codigoPermanente
      ? `/documentos/vigente/${doc.codigoPermanente}`
      : doc.url || '#',
  }))

  return (
    <>
      <section className="page-top" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <span>{lang === 'en' ? 'Admission & procedures' : 'Acceso y trámites'}</span>
        </p>

        <h1 className="page-h1" data-hero-title>
          {lang === 'en' ? 'Procedures' : 'Acceso y trámites'}
        </h1>

        <div className="page-intro-grid" data-hero-fade>
          <div className="page-intro-side">
            <span className="mono muted">
              {tramites.length} trámites · {impresoItems.length} impresos PDF
            </span>
          </div>
          <div className="page-intro-main">
            <p className="page-lead">
              {lang === 'en'
                ? 'Admission, enrolment, credit recognition, scholarships, certificates and downloadable forms ordered by moment of the academic year.'
                : 'Admisión, matrícula, becas, convalidaciones, certificados y títulos ordenados según el momento del recorrido académico.'}
            </p>
          </div>
        </div>
      </section>

      {/* Open-deadline procedure cards (Figma 407:1977: "En estas fechas · Trámites con plazo abierto") */}
      {abiertos.length > 0 && (
        <section className="sec-ruled" style={{ paddingTop: 0 }} aria-labelledby="h-abiertos">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule" id="h-abiertos">
                {hayAbiertosReales ? 'En estas fechas' : 'Plazos destacados'}
              </h2>
              <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>
                {hayAbiertosReales
                  ? 'Trámites con plazo abierto actualmente'
                  : 'Próximas convocatorias con ventana anual en Secretaría'}
              </p>
            </div>
            <div className="sec-ruled-main">
              <div className="open-cards" data-stagger>
                {abiertos.slice(0, 3).map((tr: AnyDoc) => (
                  <Link
                    key={tr.id}
                    href={localHref(tramiteUrl(tr as never), lang)}
                    className="open-card"
                    data-cursor-label="Abrir"
                  >
                    <div>
                      <p className="mono" style={{ marginBottom: 10 }}>
                        {hayAbiertosReales ? 'Plazo abierto' : primaryDeadlineText(tr)}
                      </p>
                      <h3 className="open-card-title">{tr.titulo}</h3>
                    </div>
                    <p
                      className="open-card-meta"
                      style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                    >
                      <span>{primaryDeadlineText(tr)}</span>
                      <Icon name="i-arr" className="ic" />
                    </p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search + Jump bar + 01..05 groups + 06 Impresos */}
      <TramitesSearchSections
        initialQuery={initialQuery}
        groups={groups}
        impresos={impresoItems}
        locale={lang}
      />

      <BloqueCierre variante="secretaria" locale={lang} />
    </>
  )
}
