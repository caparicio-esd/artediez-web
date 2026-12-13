import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import {
  CycleMosaicYear,
  CycleNavDock,
  CycleProjectsFilterGrid,
  type MosaicSubjectTile,
  type ProjectCardItem,
} from '@/components/frontend/ClientInteractive'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getCycleDetailData,
  localHref,
  TOKEN_VAR,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { familiaUrl, imgSrc, programaUrl } from '@/lib/urls'

function docHref(doc: unknown): string | null {
  if (!doc || typeof doc !== 'object') return null
  const d = doc as AnyDoc
  if (d.codigoPermanente) return `/documentos/vigente/${d.codigoPermanente}`
  return d.url || null
}

function splitCycleHeroName(ciclo: AnyDoc): { main: string; craft: string } {
  const hd = ciclo.heroDisplay
  if (hd?.lineaPrincipal) {
    return { main: hd.lineaPrincipal, craft: hd.palabraCraft || '' }
  }
  const words = String(ciclo.nombre || '').trim().split(/\s+/)
  if (words.length <= 1) return { main: words[0] || '', craft: '' }
  return {
    main: words.slice(0, -1).join(' '),
    craft: words[words.length - 1],
  }
}

function mapMosaicTiles(packed: AnyDoc[]): MosaicSubjectTile[] {
  return packed.map((t) => {
    const g = t.guiaDocente as AnyDoc | null
    const docentes: string[] = Array.isArray(g?.docentesAsignados)
      ? g.docentesAsignados
          .map((d: AnyDoc) => {
            const p = d?.docente
            const name = typeof p === 'object' ? p?.nombreCompleto || p?.nombre : null
            return name ? (d.gruposTexto ? `${name} (${d.gruposTexto})` : name) : null
          })
          .filter(Boolean)
      : []

    const unidades = Array.isArray(g?.unidadesDidacticas)
      ? g.unidadesDidacticas.map((u: AnyDoc) => ({
          numero: u.numero,
          titulo: u.temporalizacion ? `${u.titulo} · ${u.temporalizacion}` : u.titulo,
        }))
      : []

    const evaluacion = Array.isArray(g?.instrumentosOrdinaria)
      ? g.instrumentosOrdinaria.map((ev: AnyDoc) => ({
          instrumento: ev.instrumento,
          ponderacion: Number(ev.porcentaje || 0),
        }))
      : []

    return {
      id: t.id,
      nombre: t.nombre,
      horas: t.horas,
      horasTotales: t.horasTotales ?? null,
      ects: t.ects ?? null,
      resumenIngles: t.descripcionErasmus ?? null,
      isLead: Boolean(t.isLead),
      col: `${t.colStart} / span ${t.colSpan}`,
      row: `${t.rowStart} / span ${t.rowSpan}`,
      s: t.startHour,
      n: t.horas,
      isNarrow: Boolean(t.isNarrow),
      guiaDocente: g
        ? {
            id: g.id,
            resumenIngles: g.resumenInglesErasmus || t.descripcionErasmus || null,
            docentes,
            unidades,
            evaluacion,
            pdfUrl: docHref(g.documentoPdf),
          }
        : null,
    }
  })
}

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/estudios/[ciclo]'>): Promise<Metadata> {
  const { lang, ciclo } = await params
  const locale = isLocale(lang) ? lang : 'es'
  const data = await getCycleDetailData(ciclo, locale)
  if (!data) return { title: 'Ciclo no encontrado' }
  return {
    title: `${data.ciclo.nombre} — Ciclo formativo de grado superior`,
    description:
      data.ciclo.queSeAprende ||
      data.ciclo.resumen ||
      data.ciclo.titulacionOficial ||
      `Plan de estudios, salidas profesionales y proyectos de estudiantes de ${data.ciclo.nombre} en Artediez.`,
  }
}

export default async function CycleDetailPage({
  params,
}: PageProps<'/[lang]/estudios/[ciclo]'>) {
  const { lang, ciclo: slug } = await params
  if (!isLocale(lang)) notFound()

  const data = await getCycleDetailData(slug, lang)
  if (!data) notFound()

  const { ciclo, mosaic1, mosaic2, fueraMosaico, proyectos, otrosCiclosFamilia } = data
  const fam = typeof ciclo.familia === 'object' ? (ciclo.familia as AnyDoc) : null
  const familyVar = TOKEN_VAR[fam?.tokenColor || 'orange'] || 'var(--c-orange)'
  const isLogse = String(ciclo.plan || '').toUpperCase() === 'LOGSE'

  const { main: heroMain, craft: heroCraft } = splitCycleHeroName(ciclo)
  const heroInlineSrc =
    imgSrc(ciclo.heroDisplay?.imagenInline, 'card') ||
    imgSrc(ciclo.imagen, 'card') ||
    '/images/gi/27.jpg'

  const bocmHref = docHref(ciclo.decretoBocm)
  const folletoHref = docHref(ciclo.folleto)

  const tiles1 = mapMosaicTiles(mosaic1 as AnyDoc[])
  const tiles2 = mapMosaicTiles(mosaic2 as AnyDoc[])
  const totalHours1 = tiles1.reduce((acc, t) => acc + t.horas, 0)
  const totalHours2 = tiles2.reduce((acc, t) => acc + t.horas, 0)

  const salidasRows: AnyDoc[] = Array.isArray(ciclo.salidasProfesionales)
    ? ciclo.salidasProfesionales
    : []
  const salidasList: string[] = salidasRows.map((s) => s.nombre).filter(Boolean)

  const projectCards: ProjectCardItem[] = proyectos.map((p: AnyDoc, idx: number) => {
    const imgUrl =
      imgSrc(p.imagenPrincipal, 'card') ||
      (Array.isArray(p.galeria) && imgSrc(p.galeria[0], 'card')) ||
      `/images/gi/${['01', '04', '07', '11', '12', '19', '27', '31'][idx % 8]}.jpg`

    const matchedSalida = p.salidaProfesionalClave
      ? salidasRows.find(
          (sr) =>
            String(sr.clave || '').toLowerCase() ===
              String(p.salidaProfesionalClave).toLowerCase() ||
            String(sr.nombre || '')
              .toLowerCase()
              .includes(String(p.salidaProfesionalClave).toLowerCase()),
        )?.nombre
      : null

    const salidasTags: string[] = matchedSalida
      ? [matchedSalida]
      : salidasList.length > 0
        ? [salidasList[idx % salidasList.length]]
        : []

    const autoria =
      p.creditosTexto ||
      (Array.isArray(p.autores)
        ? p.autores.map((a: AnyDoc) => a.nombre).filter(Boolean).join(', ')
        : '')

    return {
      id: p.id,
      titulo: p.titulo,
      href: localHref(`/proyectos/${p.slug}`, lang),
      categoria: salidasTags[0] || ciclo.nombre,
      autoria,
      salidas: salidasTags,
      imgUrl,
      isPortrait: p.orientacionImagen ? p.orientacionImagen === '2:3' : idx % 5 === 1,
      tokenColor: fam?.tokenColor || 'orange',
    }
  })

  const duracionDisplay =
    ciclo.duracionTexto ||
    (isLogse
      ? `2 cursos y proyecto final, ${Number(ciclo.duracionHoras || 1950).toLocaleString('es-ES')} horas`
      : `2 cursos, ${Number(ciclo.duracionHoras || 2000).toLocaleString('es-ES')} horas`)

  const turnoLines = String(
    ciclo.turnoTexto || ciclo.turnoEtiqueta || 'Mañana, de 08:15 a 15:15',
  )
    .split('\n')
    .filter(Boolean)

  const practicasDisplay =
    ciclo.culminacion?.textoPracticas ||
    `${ciclo.culminacion?.horasFct || (isLogse ? 75 : 200)} horas en empresas`

  const proyectoDisplay =
    ciclo.culminacion?.textoProyecto ||
    (isLogse
      ? 'Proyecto final de ciclo al concluir los módulos en el centro'
      : `${ciclo.culminacion?.horasProyecto || 50} horas · Módulo de Proyecto Integrado en segundo curso`)

  const navSections = [
    { id: 'ciclo', label: lang === 'en' ? 'Overview' : 'Qué se aprende' },
    { id: 'plan', label: lang === 'en' ? 'Curriculum' : 'Plan' },
    ...(salidasList.length > 0
      ? [{ id: 'salidas', label: lang === 'en' ? 'Careers' : 'Salidas' }]
      : []),
    ...(projectCards.length > 0
      ? [{ id: 'proyectos', label: lang === 'en' ? 'Projects' : 'Proyectos' }]
      : []),
    ...(otrosCiclosFamilia.length > 0
      ? [{ id: 'familia', label: lang === 'en' ? 'Family' : 'Familia' }]
      : []),
    { id: 'acceso', label: lang === 'en' ? 'Access' : 'Acceso' },
  ]

  return (
    <div className="page-cycle" style={{ ['--family' as string]: familyVar }}>
      {/* Hero (Informe v4 Dec 11 revision: no top hairline, "Ciclo formativo de grado superior" directly above title, family chip without arrow) */}
      <section className="hero cy-hero" id="top" data-hero aria-labelledby="t-hero">
        <div className="hero-type">
          <p className="mono" data-hero-fade style={{ marginBottom: 16 }}>
            {lang === 'en'
              ? 'Higher vocational degree in Art and Design'
              : 'Ciclo formativo de grado superior'}
          </p>

          <h1 className="hero-title" id="t-hero" data-hero-title>
            <span className="ht-line">
              {heroMain}{' '}
              <span className="ht-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroInlineSrc} alt="" width={720} height={481} />
              </span>
            </span>
            {heroCraft && (
              <span className="ht-line">
                <em className="craft" data-craft>
                  {heroCraft}
                </em>
              </span>
            )}
          </h1>

          {fam && (
            <div className="hero-actions" data-hero-fade>
              <p className="hero-roll">
                <span className="mono hero-roll-label">
                  {lang === 'en' ? 'Family' : 'Familia'}
                </span>
                <Link
                  className="fam-chip"
                  href={localHref(familiaUrl(fam.slug), lang)}
                  data-cursor-label={lang === 'en' ? 'View' : 'Ver'}
                >
                  <span>{fam.nombre}</span>
                </Link>
              </p>
            </div>
          )}
        </div>
      </section>

      {/* 01 — Qué se aprende + Ficha LOE/LOGSE */}
      <section className="statement cy-learn" id="ciclo" aria-labelledby="t-ciclo">
        <div className="statement-inner">
          <h2 className="eyebrow dark rule" id="t-ciclo" data-fade>
            01 — {lang === 'en' ? 'What you learn' : 'Qué se aprende'}
          </h2>
          <p className="statement-text" data-statement>
            {ciclo.queSeAprende ||
              ciclo.resumen ||
              `Formación proyectual y de taller de principio a fin en ${ciclo.nombre.toLowerCase()}, combinando oficio técnico, cultura visual y práctica profesional.`}
          </p>
        </div>

        <dl className="ficha">
          <div data-fade>
            <dt className="mono">{lang === 'en' ? 'Degree' : 'Titulación'}</dt>
            <dd>
              {ciclo.titulacionOficial ||
                `Técnico Superior de Artes Plásticas y Diseño en ${ciclo.nombre} (${isLogse ? 'LOGSE' : 'LOE'})`}
            </dd>
          </div>
          <div data-fade>
            <dt className="mono">{lang === 'en' ? 'Duration' : 'Duración'}</dt>
            <dd>{duracionDisplay}</dd>
          </div>
          {!isLogse && ciclo.ectsTotales && (
            <div data-fade>
              <dt className="mono">{lang === 'en' ? 'Credits' : 'Créditos'}</dt>
              <dd>{ciclo.ectsTotales} ECTS</dd>
            </div>
          )}
          <div data-fade>
            <dt className="mono">{lang === 'en' ? 'Schedule' : 'Turnos'}</dt>
            <dd>
              {turnoLines.map((ln, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && <br />}
                  {ln}
                </React.Fragment>
              ))}
            </dd>
          </div>
          <div data-fade>
            <dt className="mono">
              {lang === 'en' ? 'Company placement' : 'Formación práctica'}
            </dt>
            <dd>{practicasDisplay}</dd>
          </div>
          {isLogse && (
            <div data-fade>
              <dt className="mono">{lang === 'en' ? 'Final project' : 'Proyecto final'}</dt>
              <dd>{proyectoDisplay}</dd>
            </div>
          )}
        </dl>
      </section>

      {/* 02 — Plan de estudios (10×3 mosaic + expandable Guía docente) */}
      <section className="plan" id="plan" aria-labelledby="t-plan">
        <div className="grid plan-head">
          <p className="eyebrow dark rule col-eyebrow" data-fade>
            02 — {lang === 'en' ? 'What you study' : 'Qué se estudia'}
          </p>
          <h2 className="display col-title" id="t-plan" data-split>
            {lang === 'en' ? 'Curriculum' : 'Plan de estudios'}
          </h2>
          <div className="col-aside" data-fade>
            <p>
              {ciclo.introPlanEstudios ||
                'Cada asignatura ocupa lo que pesa en horas semanales: treinta por curso. Pulsa cualquier módulo para consultar su ficha y su guía docente.'}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }}>
              {bocmHref && (
                <a className="btn btn-line plan-doc" href={bocmHref}>
                  <Icon name="i-doc" className="ic" /> Plan en el BOCM
                </a>
              )}
              {folletoHref && (
                <a className="btn btn-line plan-doc" href={folletoHref}>
                  <Icon name="i-doc" className="ic" /> Folleto PDF
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="plan-years">
          {tiles1.length > 0 && (
            <CycleMosaicYear
              title={lang === 'en' ? 'First year' : 'Primer curso'}
              hoursLabel={`${totalHours1} horas`}
              tiles={tiles1}
              locale={lang}
            />
          )}

          {tiles2.length > 0 && (
            <CycleMosaicYear
              title={lang === 'en' ? 'Second year' : 'Segundo curso'}
              hoursLabel={`${totalHours2} horas`}
              tiles={tiles2}
              locale={lang}
            />
          )}

          {fueraMosaico.length > 0 && (
            <div className="plan-year">
              <div className="extra-wrap" style={{ marginTop: 0 }}>
                <p className="mono extra-label">
                  {isLogse
                    ? 'Al terminar los módulos en el centro'
                    : 'Además, en segundo curso'}
                </p>
                <ul className="extra-list" data-stair>
                  {fueraMosaico.map((m: AnyDoc) => {
                    const h = m.horasTotales || (m.caracter === 'fct' ? 200 : 50)
                    const isLarge = h >= 120
                    return (
                      <li
                        key={m.id}
                        className={`extra${isLarge ? ' extra-200' : ' extra-50'}`}
                      >
                        <span className="extra-name">{m.nombre}</span>
                        <span className="mono extra-h">{h} h</span>
                        <span className="extra-bar" aria-hidden="true" />
                      </li>
                    )
                  })}
                </ul>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 03 — Salidas profesionales */}
      {salidasList.length > 0 && (
        <section className="salidas" id="salidas" aria-labelledby="t-salidas">
          <div className="grid salidas-head">
            <p className="eyebrow dark rule col-eyebrow" data-fade>
              03 — {lang === 'en' ? 'After graduating' : 'Después del ciclo'}
            </p>
            <h2 className="display col-title" id="t-salidas" data-split>
              {lang === 'en' ? 'Career paths' : 'Salidas profesionales'}
            </h2>
            <div className="col-aside" data-fade>
              <p>
                {lang === 'en'
                  ? 'Graduates work independently, co-found studios or join design agencies, workshops, companies and public institutions.'
                  : 'Puedes trabajar por tu cuenta, asociarte con otros profesionales o entrar en empresas, estudios de diseño, talleres e instituciones.'}
              </p>
            </div>
          </div>

          <ul className="salidas-list">
            {salidasList.map((s) => (
              <li key={s} data-fade>
                {s}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 04 — Proyectos de estudiantes */}
      {projectCards.length > 0 && (
        <section className="blogs cy-work" id="proyectos" aria-labelledby="t-proyectos">
          <div className="grid work-head">
            <p className="eyebrow dark rule col-eyebrow" data-fade>
              04 — {lang === 'en' ? 'From the workshops' : 'Desde los talleres'}
            </p>
            <h2 className="display col-title" id="t-proyectos" data-split>
              {lang === 'en' ? 'Student projects' : 'Proyectos de estudiantes'}
            </h2>
          </div>

          <CycleProjectsFilterGrid
            projects={projectCards}
            salidas={salidasList}
            allProjectsHref={localHref(`/proyectos?ciclo=${ciclo.slug}`, lang)}
            locale={lang}
          />
        </section>
      )}

      {/* 05 — Otros ciclos de la familia */}
      {fam && otrosCiclosFamilia.length > 0 && (
        <section className="cy-family" id="familia" aria-labelledby="t-familia">
          <div className="grid cy-family-head">
            <p className="eyebrow dark rule col-eyebrow" data-fade>
              05 — {lang === 'en' ? 'Same family' : 'La misma familia'}
            </p>
            <h2 className="display col-title" id="t-familia" data-split>
              {fam.nombre}
            </h2>
          </div>

          <ul className="access-links cy-family-links" data-stagger>
            {otrosCiclosFamilia.map((h: AnyDoc) => (
              <li key={h.id}>
                <Link href={localHref(programaUrl(h as never), lang)}>
                  <span>{h.nombre}</span>
                  <i aria-hidden="true">
                    <Icon name="i-arr" className="ic" />
                  </i>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* 06 — Acceso */}
      <BloqueCierre
        id="acceso"
        variante="acceso"
        eyebrowOverride={lang === 'en' ? '06 — Admission' : '06 — Acceso'}
        locale={lang}
      />

      {/* Sliding Page Index */}
      <CycleNavDock
        sections={navSections}
        label={lang === 'en' ? 'Page sections' : 'Índice de la ficha'}
      />
    </div>
  )
}
