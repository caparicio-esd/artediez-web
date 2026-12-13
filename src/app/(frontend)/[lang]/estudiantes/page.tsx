import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getSiteChromeData,
  localHref,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { avisoUrl, fechaCorta } from '@/lib/urls'

export const metadata: Metadata = {
  title: 'Estudiantes — Horarios, calendario, proyecto final y servicios',
  description:
    'Portal para estudiantes matriculados en Artediez: horarios de los 37 grupos, calendario académico, proyecto final, prácticas en empresa, Roble-Raíces y Aula Virtual.',
}

export default async function EstudiantesPortalPage({
  params,
}: PageProps<'/[lang]/estudiantes'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const { ajustes, homeTablon } = await getSiteChromeData(lang)
  const robleUrl =
    ajustes?.serviciosDigitales?.robleRaicesUrl || 'https://raices.madrid.org/'
  const aulaUrl =
    ajustes?.serviciosDigitales?.aulaVirtualUrl ||
    'https://aulavirtual36.educa.madrid.org/ea.numerodiez.madrid/'

  return (
    <>
      {/* Header (Figma 410:2554) */}
      <section className="page-top" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <span>{lang === 'en' ? 'Students' : 'Estudiantes'}</span>
        </p>

        <h1 className="page-h1" data-hero-title>
          {lang === 'en' ? 'Students' : 'Estudiantes'}
        </h1>

        <div className="page-intro-grid" data-hero-fade>
          <div className="page-intro-side">
            <span className="mono muted">Curso 2026–2027</span>
          </div>
          <div className="page-intro-main">
            <p className="page-lead">
              Todo lo necesario durante el curso para quienes ya estudian en Artediez: horarios por
              grupo, calendario de evaluaciones, proyecto final, prácticas y plataformas digitales.
            </p>
          </div>
        </div>
      </section>

      {/* Active Bulletin Board highlights */}
      {homeTablon.length > 0 && (
        <section className="notices-sec" style={{ paddingTop: 0 }}>
          <div className="ab-grid" data-stagger>
            {homeTablon.slice(0, 2).map((av: AnyDoc, idx: number) => (
              <Link
                key={av.id}
                href={localHref(avisoUrl(av as never), lang)}
                className="ab"
                style={{
                  ['--c' as string]: idx === 0 ? 'var(--c-sky)' : 'var(--c-sand)',
                }}
                data-cursor-label="Leer"
              >
                <span className="mono ab-top">
                  <span>Tablón</span>
                  <span>{fechaCorta(av.publishedAt)}</span>
                </span>
                <span className="ab-title">{av.titulo}</span>
                <span className="ab-arrow" aria-hidden="true">
                  <Icon name="i-arr" className="ic" />
                </span>
              </Link>
            ))}
            <Link
              href={localHref('/tablon', lang)}
              className="ab ab-all"
              data-cursor-label="Ver"
            >
              <span className="ab-title">Ver todos los avisos del Tablón</span>
              <span className="ab-arrow" aria-hidden="true">
                <Icon name="i-arr" className="ic" />
              </span>
            </Link>
          </div>
        </section>
      )}

      {/* 01 — Tu curso */}
      <section className="sec-ruled">
        <div className="sec-ruled-grid">
          <div className="sec-ruled-side">
            <h2 className="eyebrow dark rule">01 — Tu curso</h2>
          </div>
          <div className="sec-ruled-main">
            <div className="ruled-list">
              <Link href={localHref('/estudiantes/horarios', lang)} className="ruled-row">
                <div>
                  <span className="ruled-row-title">Horarios de grupos</span>
                  <span className="ruled-row-sub">
                    Parrilla semanal interactiva (Lunes a Viernes) de los 37 grupos de mañana y tarde
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
              <Link href={localHref('/estudiantes/calendario', lang)} className="ruled-row">
                <div>
                  <span className="ruled-row-title">Calendario académico y evaluaciones</span>
                  <span className="ruled-row-sub">
                    Inicio de clases, días no lectivos y fechas de evaluación ordinaria y extraordinaria (LOE y LOGSE)
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
              <Link href={localHref('/estudios', lang)} className="ruled-row">
                <div>
                  <span className="ruled-row-title">Planes de estudio y guías docentes</span>
                  <span className="ruled-row-sub">
                    Consulta las asignaturas, criterios de calificación y profesorado dentro de tu ciclo
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 02 — Proyecto final y prácticas */}
      <section className="sec-ruled">
        <div className="sec-ruled-grid">
          <div className="sec-ruled-side">
            <h2 className="eyebrow dark rule">02 — Proyecto final y prácticas</h2>
          </div>
          <div className="sec-ruled-main">
            <div className="ruled-list">
              <Link href={localHref('/estudiantes/proyecto-final', lang)} className="ruled-row">
                <div>
                  <span className="ruled-row-title">Proyecto final e integrado</span>
                  <span className="ruled-row-sub">
                    Anteproyecto, tutorías colectivas e individuales, depósito y defensa ante tribunal
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
              <Link href={localHref('/estudiantes/practicas', lang)} className="ruled-row">
                <div>
                  <span className="ruled-row-title">Formación práctica en empresas (FFE / FCT)</span>
                  <span className="ruled-row-sub">
                    Asignación de estudios y empresas colaboradoras, seguimiento y exenciones laborales
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
              <Link href={localHref('/empresas', lang)} className="ruled-row">
                <div>
                  <span className="ruled-row-title">Bolsa de empleo y prácticas</span>
                  <span className="ruled-row-sub">
                    Ofertas activas para estudiantes de segundo curso y recién titulados
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 03 — Servicios digitales (Roble-Raíces movido aquí desde cabecera según Informe v4) */}
      <section className="sec-ruled">
        <div className="sec-ruled-grid">
          <div className="sec-ruled-side">
            <h2 className="eyebrow dark rule">03 — Servicios y plataformas</h2>
          </div>
          <div className="sec-ruled-main">
            <div className="ruled-list">
              <a
                href={aulaUrl}
                target="_blank"
                rel="noreferrer"
                className="ruled-row"
              >
                <div>
                  <span className="ruled-row-title">Aula Virtual (EducaMadrid)</span>
                  <span className="ruled-row-sub">
                    Materiales de asignaturas, entregas y comunicación docente
                  </span>
                </div>
                <Icon name="i-arr-ne" className="ic" />
              </a>
              <a
                href={robleUrl}
                target="_blank"
                rel="noreferrer"
                className="ruled-row"
              >
                <div>
                  <span className="ruled-row-title">Roble / Raíces (Comunidad de Madrid)</span>
                  <span className="ruled-row-sub">
                    Seguimiento académico, boletines de calificaciones y Secretaría Virtual
                  </span>
                </div>
                <Icon name="i-arr-ne" className="ic" />
              </a>
              <Link href={localHref('/estudiantes/servicios', lang)} className="ruled-row">
                <div>
                  <span className="ruled-row-title">Biblioteca, préstamo de equipos y orientación</span>
                  <span className="ruled-row-sub">
                    Horarios de biblioteca especializada, platós y recursos del centro
                  </span>
                </div>
                <Icon name="i-arr" className="ic" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      <BloqueCierre variante="tramites" locale={lang} />
    </>
  )
}
