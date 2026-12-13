import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import React from 'react'
import { Blocks } from '@/components/frontend/Blocks'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import {
  CalendarioExplorer,
  EmpresaOfertaForm,
  ScheduleExplorer,
  type CalendarMilestoneItem,
  type PublicScheduleGroup,
} from '@/components/frontend/ClientInteractive'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getCalendarioInteractiveData,
  getCMS,
  getHorariosInteractiveData,
  getInstitutionalPageByPath,
  getPartnersInteractiveData,
  localHref,
  lookupLegacyRedirect,
  type AnyDoc,
} from '@/lib/frontend-data'
import { DEFAULT_TRAMOS_MANANA, DEFAULT_TRAMOS_TARDE } from '@/lib/horarios'
import { isLocale, type Locale } from '@/lib/i18n'
import { avisoUrl, fechaCorta, programaUrl } from '@/lib/urls'

type Props = {
  params: Promise<{ lang: string; slug: string[] }>
}

function docHref(doc: AnyDoc | null | undefined): string | null {
  if (!doc || typeof doc !== 'object') return null
  if (doc.codigoPermanente) return `/documentos/vigente/${doc.codigoPermanente}`
  return doc.url || null
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params
  const locale: Locale = isLocale(lang) ? lang : 'es'
  const canonicalPath = `/${slug.map(decodeURIComponent).join('/')}`
  const page = await getInstitutionalPageByPath(canonicalPath, locale)
  if (!page) return {}
  return {
    title: page.titulo,
    description: page.entradilla || undefined,
  }
}

export default async function InstitutionalCatchAllPage({ params }: Props) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()

  const canonicalPath = `/${slug.map(decodeURIComponent).join('/')}`

  // 1. Honour deterministic 308 redirects from legacy WordPress URLs (`redirects` collection)
  const redirectTarget = await lookupLegacyRedirect(canonicalPath, lang)
  if (
    redirectTarget &&
    redirectTarget !== canonicalPath &&
    redirectTarget !== `/en${canonicalPath}`
  ) {
    permanentRedirect(redirectTarget)
  }

  // 2. Resolve CMS Institutional Page (`pages` collection)
  const page = await getInstitutionalPageByPath(canonicalPath, lang)
  if (!page) notFound()

  const crumbs = Array.isArray(page.breadcrumbs) ? page.breadcrumbs : []
  const payload = await getCMS()

  // 3. Load route-specific live relational enhancements (Proposals #1, #2, #4, #5)
  const isHorarios = canonicalPath === '/estudiantes/horarios'
  const isCalendario = canonicalPath === '/estudiantes/calendario'
  const isPartners = canonicalPath === '/internacional/centros-asociados'
  const isIncoming = canonicalPath === '/internacional/incoming-students'
  const isEspacios = canonicalPath === '/escuela/instalaciones-y-talleres'
  const isEquipo = canonicalPath === '/escuela/equipo-y-departamentos'
  const isEmpresas = canonicalPath === '/empresas'

  let horariosData: Awaited<ReturnType<typeof getHorariosInteractiveData>> | null = null
  let calendarioData: Awaited<ReturnType<typeof getCalendarioInteractiveData>> | null = null
  let partnersByCountry: [string, AnyDoc[]][] = []
  let incomingGuides: AnyDoc[] = []
  let espaciosDocs: AnyDoc[] = []
  let departamentosDocs: AnyDoc[] = []
  let personalDocs: AnyDoc[] = []
  let empresasData: { familias: AnyDoc[]; ofertas: AnyDoc[] } | null = null

  if (isHorarios) {
    horariosData = await getHorariosInteractiveData(lang)
  } else if (isCalendario) {
    calendarioData = await getCalendarioInteractiveData(lang)
  } else if (isPartners) {
    const pData = await getPartnersInteractiveData(lang)
    const map = new Map<string, AnyDoc[]>()
    for (const p of pData.partners) {
      const country = p.pais || 'Europa'
      const list = map.get(country) ?? []
      list.push(p)
      map.set(country, list)
    }
    partnersByCountry = Array.from(map.entries())
  } else if (isIncoming) {
    const guiasRes = await payload.find({
      collection: 'guias-docentes',
      locale: lang,
      where: { estadoFlujo: { equals: 'validada-jefatura-publicada' } },
      limit: 30,
      depth: 2,
    })
    incomingGuides = guiasRes.docs
  } else if (isEspacios) {
    const espRes = await payload.find({
      collection: 'espacios',
      locale: lang,
      sort: 'nombre',
      limit: 60,
      depth: 0,
    })
    espaciosDocs = espRes.docs
  } else if (isEquipo) {
    const [depRes, perRes] = await Promise.all([
      payload.find({ collection: 'departamentos', locale: lang, sort: 'nombre', limit: 30, depth: 0 }),
      payload.find({
        collection: 'personal',
        locale: lang,
        where: { activo: { equals: true } },
        sort: 'nombreCompleto',
        limit: 80,
        depth: 1,
      }),
    ])
    departamentosDocs = depRes.docs
    personalDocs = perRes.docs
  } else if (isEmpresas) {
    const [famRes, ofRes] = await Promise.all([
      payload.find({ collection: 'familias', locale: lang, sort: 'orden', limit: 10, depth: 0 }),
      payload.find({
        collection: 'ofertas-bolsa',
        locale: lang,
        where: { estadoModeracion: { equals: 'difundida' } },
        sort: '-createdAt',
        limit: 20,
        depth: 1,
      }),
    ])
    empresasData = { familias: famRes.docs, ofertas: ofRes.docs }
  }

  // Transform schedule groups for client explorer
  const scheduleGroups: PublicScheduleGroup[] = horariosData
    ? horariosData.grupos.map((g: AnyDoc) => {
        const prog = typeof g.programa === 'object' ? (g.programa as AnyDoc) : null
        const fam = prog && typeof prog.familia === 'object' ? (prog.familia as AnyDoc) : null
        const showProf =
          g.mostrarProfesorPublico === 'mostrar' ||
          (g.mostrarProfesorPublico !== 'ocultar' &&
            Boolean(horariosData?.estructura?.mostrarProfesorPorDefecto))

        return {
          id: g.id,
          etiquetaGrupo:
            g.etiquetaGrupo ||
            `${prog?.nombre || 'Grupo'} ${g.curso || '1'}º${g.letraGrupo && g.letraGrupo !== 'Unico' ? g.letraGrupo : ''}`,
          cicloNombre: prog?.nombre || 'Ciclo formativo',
          familiaSlug: fam?.slug || '',
          familiaNombre: fam?.nombre || 'Artediez',
          cursoNumero: String(g.curso || '1'),
          turno: g.turno === 'tarde' ? 'tarde' : 'manana',
          aulaBase: g.aulaReferencia || null,
          pdfUrl: docHref(g.pdfRespaldo) || g.enlaceExternoLegacy || null,
          sesiones: Array.isArray(g.celdas)
            ? g.celdas.map((cel: AnyDoc) => {
                const modObj = typeof cel.modulo === 'object' ? (cel.modulo as AnyDoc) : null
                const profObj = typeof cel.profesor === 'object' ? (cel.profesor as AnyDoc) : null
                return {
                  dia: cel.dia,
                  tramoCodigo: cel.codigoTramo,
                  subgrupo: cel.subgrupo || 'completo',
                  moduloNombre: cel.moduloNombre || modObj?.nombre || 'Sesión lectiva',
                  espacioCodigo: cel.aula || null,
                  docenteNombre: showProf ? profObj?.nombreCompleto || null : null,
                  nota: null,
                }
              })
            : [],
        }
      })
    : []

  const calendarItems: CalendarMilestoneItem[] = calendarioData
    ? calendarioData.hitos.map((h: AnyDoc) => ({
        id: h.id,
        titulo: h.titulo,
        tipo: h.categoriaHito || 'hito',
        regimenAplicable: h.alcanceRegimen || 'todos',
        fechaTexto: h.fechaFin
          ? `${fechaCorta(h.fechaInicio)} — ${fechaCorta(h.fechaFin)}`
          : fechaCorta(h.fechaInicio),
        descripcion: h.descripcion || null,
      }))
    : []

  const defaultCierreVariant =
    page.seccionMenu === 'estudiantes'
      ? 'tramites'
      : page.seccionMenu === 'escuela'
        ? 'contacto'
        : page.seccionMenu === 'legal'
          ? 'oculto'
          : 'secretaria'

  return (
    <>
      <header className="page-top" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          {crumbs.slice(0, -1).map((c: AnyDoc, idx: number) => (
            <React.Fragment key={c.id || idx}>
              <span aria-hidden="true">/</span>
              <Link href={localHref(c.url || '/', lang)}>{c.label}</Link>
            </React.Fragment>
          ))}
          <span aria-hidden="true">/</span>
          <span>{page.titulo}</span>
        </p>

        <h1 className="page-h1--entry" data-split>
          {page.titulo}
        </h1>

        {page.entradilla && (
          <div className="page-intro-grid" data-hero-fade style={{ marginTop: 32 }}>
            <div className="page-intro-side">
              <span className="mono muted">Artediez</span>
            </div>
            <div className="page-intro-main">
              <p className="page-lead">{page.entradilla}</p>
            </div>
          </div>
        )}
      </header>

      {/* Proposal #1: Interactive L–V Schedule Explorer on /estudiantes/horarios */}
      {isHorarios && horariosData && (
        <section className="sec-ruled" style={{ paddingTop: 0 }}>
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">Parrilla por grupo</h2>
              <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>
                {scheduleGroups.length} grupos activos (mañana y tarde)
              </p>
            </div>
            <div className="sec-ruled-main">
              <ScheduleExplorer
                grupos={scheduleGroups}
                tramosManana={
                  (horariosData.estructura?.tramosManana as typeof DEFAULT_TRAMOS_MANANA) ||
                  DEFAULT_TRAMOS_MANANA
                }
                tramosTarde={
                  (horariosData.estructura?.tramosTarde as typeof DEFAULT_TRAMOS_TARDE) ||
                  DEFAULT_TRAMOS_TARDE
                }
              />

              {horariosData.avisosHorarios.length > 0 && (
                <div style={{ marginTop: 36 }}>
                  <p className="mono muted" style={{ marginBottom: 12 }}>
                    Avisos oficiales de horarios en el Tablón
                  </p>
                  <div className="ruled-list">
                    {horariosData.avisosHorarios.map((av: AnyDoc) => (
                      <Link
                        key={av.id}
                        href={localHref(avisoUrl(av as never), lang)}
                        className="ruled-row"
                      >
                        <span className="ruled-row-title">{av.titulo}</span>
                        <span className="mono muted">
                          {fechaCorta(av.publishedAt)} <Icon name="i-arr" className="ic" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Proposal #4: Live Filterable LOE/LOGSE Milestones on /estudiantes/calendario */}
      {isCalendario && calendarioData && (
        <section className="sec-ruled" style={{ paddingTop: 0 }}>
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">Fechas del curso</h2>
            </div>
            <div className="sec-ruled-main">
              {calendarioData.documentosCalendario.length > 0 && (
                <div className="doc-grid" style={{ marginBottom: 28 }}>
                  {calendarioData.documentosCalendario.map((d: AnyDoc) => (
                    <a key={d.id} href={docHref(d) || '#'} className="doc-btn">
                      <Icon name="i-doc" className="ic" />
                      <span>{d.titulo}</span>
                    </a>
                  ))}
                </div>
              )}
              <CalendarioExplorer hitos={calendarItems} />
            </div>
          </div>
        </section>
      )}

      {/* 43 Erasmus+ Partner Institutions grouped by Country on /internacional/centros-asociados */}
      {isPartners && partnersByCountry.length > 0 && (
        <>
          {partnersByCountry.map(([country, list], idx) => (
            <section key={country} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">
                    {String(idx + 1).padStart(2, '0')} — {country} ({list.length})
                  </h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {list.map((p: AnyDoc) => (
                      <div key={p.id} className="ruled-row">
                        <div>
                          <span className="ruled-row-title">{p.institucion}</span>
                          <span className="ruled-row-sub">
                            {[p.ciudad, p.codigoErasmus].filter(Boolean).join(' · ')}
                          </span>
                        </div>
                        {p.web && (
                          <a
                            href={p.web}
                            target="_blank"
                            rel="noreferrer"
                            className="mono"
                            style={{ whiteSpace: 'nowrap' }}
                          >
                            Web <Icon name="i-arr-ne" className="ic" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          ))}
        </>
      )}

      {/* Proposal #2: English Course Overviews for Erasmus Incoming Students */}
      {isIncoming && incomingGuides.length > 0 && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">Sample Syllabi (EN)</h2>
            </div>
            <div className="sec-ruled-main">
              <div className="ruled-list">
                {incomingGuides.map((g: AnyDoc) => {
                  const mod = typeof g.modulo === 'object' ? (g.modulo as AnyDoc) : null
                  const prog = typeof g.programa === 'object' ? (g.programa as AnyDoc) : null
                  return (
                    <div key={g.id} className="ruled-row">
                      <div>
                        <span className="ruled-row-title">
                          {mod?.nombre || g.tituloGuia}
                          {mod?.ects ? ` (${mod.ects} ECTS)` : ''}
                        </span>
                        {g.resumenInglesErasmus && (
                          <span className="ruled-row-sub">{g.resumenInglesErasmus}</span>
                        )}
                      </div>
                      {prog && (
                        <Link
                          href={localHref(programaUrl(prog as never), lang)}
                          className="mono"
                          style={{ whiteSpace: 'nowrap' }}
                        >
                          {prog.nombre} <Icon name="i-arr" className="ic" />
                        </Link>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Workshops & Facilities on /escuela/instalaciones-y-talleres */}
      {isEspacios && espaciosDocs.length > 0 && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">Talleres y aulas</h2>
            </div>
            <div className="sec-ruled-main">
              <div className="ruled-list">
                {espaciosDocs.map((esp: AnyDoc) => (
                  <div key={esp.id} className="ruled-row">
                    <div>
                      <span className="ruled-row-title">{esp.nombre}</span>
                      {esp.equipamiento && (
                        <span className="ruled-row-sub">{esp.equipamiento}</span>
                      )}
                    </div>
                    <span className="mono muted">
                      {[esp.codigo, esp.planta].filter(Boolean).join(' · ')}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Departments & Academic Team on /escuela/equipo-y-departamentos */}
      {isEquipo && (departamentosDocs.length > 0 || personalDocs.length > 0) && (
        <>
          {departamentosDocs.length > 0 && (
            <section className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">Departamentos didácticos</h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {departamentosDocs.map((dep: AnyDoc) => (
                      <div key={dep.id} className="ruled-row">
                        <div>
                          <span className="ruled-row-title">{dep.nombre}</span>
                          {dep.ubicacionDespacho && (
                            <span className="ruled-row-sub">{dep.ubicacionDespacho}</span>
                          )}
                        </div>
                        {dep.emailDepartamento && (
                          <a href={`mailto:${dep.emailDepartamento}`} className="mono">
                            {dep.emailDepartamento}
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}
          {personalDocs.length > 0 && (
            <section className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">Equipo directivo y docente</h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {personalDocs.map((per: AnyDoc) => {
                      const dep =
                        typeof per.departamento === 'object'
                          ? (per.departamento as AnyDoc)
                          : null
                      return (
                        <div key={per.id} className="ruled-row">
                          <div>
                            <span className="ruled-row-title">{per.nombreCompleto}</span>
                            <span className="ruled-row-sub">
                              {[per.cargoDirectivo, per.especialidadDocente, dep?.nombre]
                                .filter(Boolean)
                                .join(' · ')}
                            </span>
                          </div>
                          {per.emailInstitucional && (
                            <a href={`mailto:${per.emailInstitucional}`} className="mono">
                              {per.emailInstitucional}
                            </a>
                          )}
                        </div>
                      )
                    })}
                  </div>
                </div>
              </div>
            </section>
          )}
        </>
      )}

      {/* Standard CMS Blocks */}
      <Blocks blocks={page.layout as AnyDoc[]} locale={lang} />

      {/* Proposal #5: Moderated Company Internship & Job Board Form on /empresas */}
      {isEmpresas && empresasData && (
        <>
          {empresasData.ofertas.length > 0 && (
            <section className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">Ofertas activas</h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {empresasData.ofertas.map((of: AnyDoc) => (
                      <div key={of.id} className="ruled-row">
                        <div>
                          <span className="ruled-row-title">{of.tituloPuesto}</span>
                          <span className="ruled-row-sub">
                            {of.empresa}
                            {of.descripcion ? ` — ${of.descripcion}` : ''}
                          </span>
                        </div>
                        <span className="mono muted">{of.tipoOferta}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          <section className="sec-ruled">
            <div className="sec-ruled-grid">
              <div className="sec-ruled-side">
                <h2 className="eyebrow dark rule">Proponer colaboración</h2>
                <p className="muted" style={{ marginTop: 8, fontSize: 14 }}>
                  Convenios de prácticas (FFE / FCT) y bolsa de empleo
                </p>
              </div>
              <div className="sec-ruled-main">
                <EmpresaOfertaForm
                  familias={empresasData.familias.map((f: AnyDoc) => ({
                    id: f.id,
                    nombre: f.nombre,
                  }))}
                />
              </div>
            </div>
          </section>
        </>
      )}

      <BloqueCierre
        variante={defaultCierreVariant}
        config={page.bloqueCierre as AnyDoc}
        locale={lang}
      />
    </>
  )
}
