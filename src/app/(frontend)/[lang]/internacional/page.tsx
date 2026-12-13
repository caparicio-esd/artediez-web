import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getPartnersInteractiveData,
  localHref,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { actualidadUrl, fechaCorta, imgSrc } from '@/lib/urls'

export const metadata: Metadata = {
  title: 'Internacional — Erasmus+, movilidad y centros asociados',
  description:
    'Movilidad internacional Erasmus+ en la Escuela de Arte nº 10 Artediez (E MADRID142): becas de estudios y prácticas, incoming students y 43 escuelas asociadas en Europa.',
}

export default async function InternacionalPortalPage({
  params,
}: PageProps<'/[lang]/internacional'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const { partners, cronicas } = await getPartnersInteractiveData(lang)
  const paisesCount = new Set(partners.map((p: AnyDoc) => p.pais).filter(Boolean)).size

  return (
    <>
      {/* Header (Figma 410:3314) */}
      <section className="page-top" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <span>{lang === 'en' ? 'International' : 'Internacional'}</span>
        </p>

        <h1 className="page-h1" data-hero-title>
          {lang === 'en' ? 'International' : 'Internacional'}
        </h1>

        <div className="page-intro-grid" data-hero-fade>
          <div className="page-intro-side">
            <p className="mono">E MADRID142</p>
            <p className="mono muted" style={{ marginTop: 6 }}>
              {partners.length} escuelas en {paisesCount} países
            </p>
          </div>
          <div className="page-intro-main">
            <p className="page-lead">
              {lang === 'en'
                ? 'Artediez holds the Erasmus Charter for Higher Education (ECHE), enabling student study exchanges, international traineeships and faculty mobility across Europe.'
                : 'Artediez es titular de la Carta Erasmus de Educación Superior (ECHE), con movilidad de estudios y prácticas en escuelas de arte y estudios de diseño europeos.'}
            </p>
          </div>
        </div>
      </section>

      {/* 01 — Erasmus+ */}
      <section className="sec-ruled">
        <div className="sec-ruled-grid">
          <div className="sec-ruled-side">
            <h2 className="eyebrow dark rule">01 — Erasmus+</h2>
          </div>
          <div className="sec-ruled-main">
            <dl className="ficha ficha-inline">
              <div>
                <dt className="mono">Código Erasmus</dt>
                <dd>E MADRID142 · OID E10066849</dd>
              </div>
              <div>
                <dt className="mono">Carta ECHE</dt>
                <dd>Erasmus Charter for Higher Education 2021–2027</dd>
              </div>
              <div>
                <dt className="mono">Coordinación</dt>
                <dd>
                  <a href="mailto:erasmus@artediez.es">erasmus@artediez.es</a>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* 02 — Movilidad */}
      <section className="sec-ruled">
        <div className="sec-ruled-grid">
          <div className="sec-ruled-side">
            <h2 className="eyebrow dark rule">02 — Movilidad</h2>
          </div>
          <div className="sec-ruled-main">
            <div className="ruled-list">
              <Link
                href={localHref('/internacional/erasmus-estudiantes', lang)}
                className="ruled-row"
              >
                <div>
                  <span className="ruled-row-title">
                    Estudiantes de Artediez (salientes · estudios y prácticas)
                  </span>
                  <span className="ruled-row-sub">
                    Requisitos, baremo, ayudas SEPIE/CAM y solicitud de plaza Erasmus+
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
              <Link
                href={localHref('/internacional/incoming-students', lang)}
                className="ruled-row"
              >
                <div>
                  <span className="ruled-row-title">
                    Incoming Students (Application, Portfolio & Course Catalogue)
                  </span>
                  <span className="ruled-row-sub">
                    Nomination deadlines, portfolio requirements, language guidelines and 120 ECTS syllabi
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
              <Link
                href={localHref('/internacional/movilidad-profesorado', lang)}
                className="ruled-row"
              >
                <div>
                  <span className="ruled-row-title">Movilidad de profesorado y personal (STA / STT)</span>
                  <span className="ruled-row-sub">
                    Estancias docentes, formación en talleres europeos y recepción de profesorado invitado
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
              <Link
                href={localHref('/internacional/centros-asociados', lang)}
                className="ruled-row"
              >
                <div>
                  <span className="ruled-row-title">
                    Red de {partners.length} centros asociados en Europa
                  </span>
                  <span className="ruled-row-sub">
                    Directorio completo de universidades y escuelas de arte con convenio bilateral activo
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 03 — Crónicas y actualidad internacional */}
      {cronicas.length > 0 && (
        <section className="blogs" style={{ paddingTop: 32 }}>
          <div className="blogs-head grid">
            <p className="eyebrow dark rule col-eyebrow" data-fade>
              03 — Experiencias
            </p>
            <h2 className="display col-title" data-split>
              Crónicas Erasmus+
            </h2>
            <Link className="link-arrow col-link" href={localHref('/actualidad', lang)} data-fade>
              Toda la actualidad{' '}
              <span aria-hidden="true">
                <Icon name="i-arr" className="ic" />
              </span>
            </Link>
          </div>

          <div className="by" data-stagger>
            {cronicas.slice(0, 6).map((ac: AnyDoc, idx: number) => {
              const src =
                imgSrc(ac.imagen, 'card') ||
                `/images/gi/${['12', '19', '27', '04', '11', '31'][idx % 6]}.jpg`
              return (
                <Link
                  key={ac.id}
                  href={localHref(actualidadUrl(ac as never), lang)}
                  className="by-item"
                  data-cursor-label="Leer"
                >
                  <span className="mono by-cat">
                    Internacional · {fechaCorta(ac.publishedAt)}
                  </span>
                  <figure data-pixel>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={src} alt="" loading="lazy" />
                  </figure>
                  <h3 className="by-title">{ac.titulo}</h3>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <BloqueCierre
        variante="secretaria"
        config={{
          variante: 'secretaria',
          tituloPersonalizado: 'Erasmus+',
          textoPersonalizado:
            'La oficina de Relaciones Internacionales atiende consultas de estudiantes salientes, incoming students e instituciones socias.',
          enlaces: [
            { label: 'Escribir a erasmus@artediez.es', url: 'mailto:erasmus@artediez.es', tipo: 'externo' },
            { label: 'Ver los 43 centros asociados', url: '/internacional/centros-asociados', tipo: 'externo' },
            { label: 'Incoming Students (EN)', url: '/internacional/incoming-students', tipo: 'externo' },
            { label: 'Trámite de beca y movilidad Erasmus+', url: '/acceso-y-tramites', tipo: 'externo' },
          ],
        }}
        locale={lang}
      />
    </>
  )
}
