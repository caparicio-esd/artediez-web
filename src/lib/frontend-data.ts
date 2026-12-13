import 'server-only'
import config from '@payload-config'
import { getPayload, type CollectionSlug, type Where } from 'payload'
import type { Locale } from '@/lib/i18n'
import { isDraft } from '@/lib/request'
import { packCourseMosaic } from '@/lib/mosaic'
import {
  OFFICIAL_IMPRESOS_CATALOG,
  OFFICIAL_INSTITUCIONAL_DOCS_CATALOG,
} from '@/lib/official-docs-catalog'
import {
  actualidadUrl,
  avisoUrl,
  programaUrl,
  tramiteUrl,
} from '@/lib/urls'

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyDoc = Record<string, any>

export const asDocs = (v: unknown): AnyDoc[] =>
  Array.isArray(v) ? v.filter((x): x is AnyDoc => Boolean(x && typeof x === 'object')) : []

export const getCMS = () => getPayload({ config })

const DAY_MS = 24 * 60 * 60 * 1000

export const TOKEN_VAR: Record<string, string> = {
  orange: 'var(--c-orange)',
  sky: 'var(--c-sky)',
  sand: 'var(--c-sand)',
  garnet: 'var(--c-garnet)',
  mauve: 'var(--c-mauve)',
  paper: 'var(--paper)',
  tint: 'var(--tint)',
}

export const localHref = (href: string, locale: Locale): string => {
  if (!href || /^(https?:|mailto:|tel:|#)/.test(href)) return href || '#'
  if (href.startsWith('/api/') || href.startsWith('/documentos/') || href.startsWith('/admin')) {
    return href
  }
  if (locale === 'en') {
    if (href === '/') return '/en'
    return href.startsWith('/en/') || href === '/en' ? href : `/en${href}`
  }
  return href
}

export function resolveLinkField(link: AnyDoc | null | undefined, locale: Locale): string {
  if (!link) return '#'
  if (link.tipo === 'externo' || (!link.referencia && link.url)) {
    return localHref(link.url || '#', locale)
  }
  const ref = link.referencia
  if (ref && typeof ref === 'object') {
    const relTo = ref.relationTo as string | undefined
    const val = ref.value as AnyDoc | undefined
    if (val && typeof val === 'object') {
      if (relTo === 'programas-reglados') return localHref(programaUrl(val as never), locale)
      if (relTo === 'tramites') return localHref(tramiteUrl(val as never), locale)
      if (relTo === 'avisos') return localHref(avisoUrl(val as never), locale)
      if (relTo === 'actualidad') return localHref(actualidadUrl(val as never), locale)
      if (relTo === 'proyectos') return localHref(`/proyectos/${val.slug}`, locale)
      if (relTo === 'pages') {
        const u = val.breadcrumbs?.at(-1)?.url ?? `/${val.slug}`
        return localHref(u, locale)
      }
    }
  }
  return localHref(link.url || '#', locale)
}

export async function lookupLegacyRedirect(pathname: string, locale: Locale): Promise<string | null> {
  const payload = await getCMS()
  const candidates = Array.from(
    new Set([
      pathname,
      pathname.replace(/\/+$/, '') || '/',
      ...(locale === 'en' ? [`/en${pathname === '/' ? '' : pathname}`] : []),
    ]),
  )

  const { docs } = await payload.find({
    collection: 'redirects',
    where: { from: { in: candidates } },
    limit: 1,
    depth: 1,
  })
  const hit = docs[0]
  if (!hit?.to) return null
  if (hit.to.type === 'custom' && hit.to.url) return hit.to.url
  const ref = hit.to.reference
  if (ref && typeof ref === 'object' && 'value' in ref && typeof ref.value === 'object' && ref.value) {
    const slug = (ref.value as { slug?: string }).slug
    if (slug) return `/${slug}`
  }
  return null
}

/**
 * Shared site chrome data (Header 7 entries, 5 families + 14 cycles for Menu col 3,
 * 2 latest Tablón items for Menu col 1, 3 dock news items, Footer 6 columns + legal row, Ajustes).
 */
export async function getSiteChromeData(locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()
  const nowIso = new Date().toISOString()

  const [header, footer, ajustes, portada, familiasRes, ciclosRes, tablonRes, actRes] =
    await Promise.all([
      payload.findGlobal({ slug: 'header', locale, depth: 1, draft }),
      payload.findGlobal({ slug: 'footer', locale, depth: 1, draft }),
      payload.findGlobal({ slug: 'ajustes', locale, depth: 1, draft }),
      payload.findGlobal({ slug: 'portada', locale, depth: 2, draft }),
      payload.find({
        collection: 'familias',
        locale,
        sort: 'orden',
        limit: 10,
        depth: 1,
      }),
      payload.find({
        collection: 'programas-reglados',
        locale,
        draft,
        where: draft ? {} : { _status: { equals: 'published' } },
        sort: 'nombre',
        limit: 30,
        depth: 1,
      }),
      payload.find({
        collection: 'avisos',
        locale,
        draft,
        where: {
          and: [
            ...(draft ? [] : [{ _status: { equals: 'published' } }]),
            {
              or: [{ caducaAt: { greater_than_equal: nowIso } }, { caducaAt: { exists: false } }],
            },
          ],
        },
        sort: '-destacado,-publishedAt',
        limit: 6,
        depth: 1,
      }),
      payload.find({
        collection: 'actualidad',
        locale,
        draft,
        where: draft ? {} : { _status: { equals: 'published' } },
        sort: '-publishedAt',
        limit: 6,
        depth: 1,
      }),
    ])

  // Build dock items (up to 3 items from portada.dockUltimasNoticias or fallback to latest Tablón + Actualidad)
  const dockRaw = (portada?.dockUltimasNoticias ?? []) as AnyDoc[]
  const dockItems: { id: string; tag: string; title: string; href: string }[] = []

  for (const rel of dockRaw) {
    if (!rel || typeof rel !== 'object' || typeof rel.value !== 'object' || !rel.value) continue
    const v = rel.value as AnyDoc
    if (rel.relationTo === 'avisos') {
      const labelMap: Record<string, string> = {
        secretaria: 'Tablón · Secretaría',
        jefatura: 'Tablón · Jefatura',
        'proyecto-final': 'Tablón · Proyecto final',
      }
      dockItems.push({
        id: `av-${v.id}`,
        tag: labelMap[v.tipo] || 'Tablón',
        title: v.titulo,
        href: localHref(avisoUrl(v as never), locale),
      })
    } else if (rel.relationTo === 'actualidad') {
      dockItems.push({
        id: `ac-${v.id}`,
        tag: v.etiquetaTipo || v.tipo || 'Actualidad',
        title: v.titulo,
        href: localHref(actualidadUrl(v as never), locale),
      })
    }
  }

  if (dockItems.length < 3) {
    for (const av of tablonRes.docs) {
      if (dockItems.length >= 2) break
      if (!dockItems.some((x) => x.id === `av-${av.id}`)) {
        dockItems.push({
          id: `av-${av.id}`,
          tag: `Tablón · ${av.tipo === 'proyecto-final' ? 'Proyectos' : av.tipo === 'jefatura' ? 'Jefatura' : 'Secretaría'}`,
          title: av.titulo,
          href: localHref(avisoUrl(av as never), locale),
        })
      }
    }
    for (const ac of actRes.docs) {
      if (dockItems.length >= 3) break
      if (!dockItems.some((x) => x.id === `ac-${ac.id}`)) {
        dockItems.push({
          id: `ac-${ac.id}`,
          tag: ac.etiquetaTipo || ac.tipo || 'Actualidad',
          title: ac.titulo,
          href: localHref(actualidadUrl(ac as never), locale),
        })
      }
    }
  }

  const familias = familiasRes.docs.map((f) => ({
    ...f,
    ciclos: ciclosRes.docs.filter((c) => {
      const fId = typeof c.familia === 'object' ? c.familia?.id : c.familia
      return fId === f.id
    }),
  }))

  return {
    header,
    footer,
    ajustes,
    portada,
    familias,
    ciclos: ciclosRes.docs,
    menuTablon: tablonRes.docs.slice(0, 2),
    homeTablon: tablonRes.docs.slice(0, 6),
    dockItems: dockItems.slice(0, 3),
  }
}

export async function getHomeData(locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()
  const chrome = await getSiteChromeData(locale)

  // Highlighted Actualidad cards (with image preferred, 6 items)
  let actualidadCards: AnyDoc[] = ((chrome.portada?.actualidadDestacada ?? []) as AnyDoc[])
    .map((r) => (r && typeof r === 'object' ? r.value : null))
    .filter((v): v is AnyDoc => Boolean(v && typeof v === 'object'))

  if (actualidadCards.length < 6) {
    const { docs } = await payload.find({
      collection: 'actualidad',
      locale,
      draft,
      where: {
        and: [
          ...(draft ? [] : [{ _status: { equals: 'published' } }]),
          { imagen: { exists: true } },
        ],
      },
      sort: '-destacadoPortada,-publishedAt',
      limit: 6,
      depth: 2,
    })
    if (docs.length >= 4) {
      actualidadCards = docs
    } else {
      const fallback = await payload.find({
        collection: 'actualidad',
        locale,
        draft,
        where: draft ? {} : { _status: { equals: 'published' } },
        sort: '-publishedAt',
        limit: 6,
        depth: 2,
      })
      actualidadCards = fallback.docs
    }
  }

  return {
    ...chrome,
    actualidadCards: actualidadCards.slice(0, 6),
  }
}

export async function getCycleDetailData(slug: string, locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()

  const { docs } = await payload.find({
    collection: 'programas-reglados',
    locale,
    draft,
    where: {
      and: [
        { slug: { equals: slug } },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    limit: 1,
    depth: 2,
  })
  const ciclo = docs[0]
  if (!ciclo) return null

  const familiaId = typeof ciclo.familia === 'object' ? ciclo.familia?.id : ciclo.familia

  const [modulosRes, guiasRes, proyectosRes, hermanosRes] = await Promise.all([
    payload.find({
      collection: 'modulos',
      locale,
      where: { programa: { equals: ciclo.id } },
      sort: 'orden',
      limit: 50,
      depth: 1,
    }),
    payload.find({
      collection: 'guias-docentes',
      locale,
      draft,
      where: {
        and: [
          { programa: { equals: ciclo.id } },
          ...(draft ? [] : [{ estadoFlujo: { equals: 'validada-jefatura-publicada' } }]),
        ],
      },
      limit: 50,
      depth: 2,
    }),
    payload.find({
      collection: 'proyectos',
      locale,
      draft,
      where: {
        and: [
          { programa: { equals: ciclo.id } },
          ...(draft ? [] : [{ _status: { equals: 'published' } }]),
        ],
      },
      sort: '-destacado,-publishedAt',
      limit: 60,
      depth: 2,
    }),
    familiaId
      ? payload.find({
          collection: 'programas-reglados',
          locale,
          draft,
          where: {
            and: [
              { familia: { equals: familiaId } },
              { id: { not_equals: ciclo.id } },
              ...(draft ? [] : [{ _status: { equals: 'published' } }]),
            ],
          },
          sort: 'nombre',
          limit: 10,
          depth: 1,
        })
      : Promise.resolve({ docs: [] }),
  ])

  const guiaByModuloId = new Map<number, AnyDoc>()
  for (const g of guiasRes.docs) {
    const mId = typeof g.modulo === 'object' ? g.modulo?.id : g.modulo
    if (mId) guiaByModuloId.set(Number(mId), g)
  }

  const withGuia = modulosRes.docs.map((m) => ({
    ...m,
    guiaDocente: guiaByModuloId.get(Number(m.id)) ?? null,
  }))

  const curso1Weekly = withGuia.filter((m) => m.curso === '1' && !m.fueraDeMosaicoSemanal)
  const curso2Weekly = withGuia.filter((m) => m.curso === '2' && !m.fueraDeMosaicoSemanal)
  const fueraMosaico = withGuia.filter((m) => Boolean(m.fueraDeMosaicoSemanal) || m.curso === 'pfc')

  const mosaic1 = packCourseMosaic(
    curso1Weekly.map((m) => ({
      ...m,
      horas: m.horasSemanales || Math.max(2, Math.round((m.horasTotales || 60) / 32)),
      isLead: Boolean(m.esModuloPrincipalLead),
    })),
  )
  const mosaic2 = packCourseMosaic(
    curso2Weekly.map((m) => ({
      ...m,
      horas: m.horasSemanales || Math.max(2, Math.round((m.horasTotales || 60) / 32)),
      isLead: Boolean(m.esModuloPrincipalLead),
    })),
  )

  return {
    ciclo,
    mosaic1,
    mosaic2,
    fueraMosaico,
    proyectos: proyectosRes.docs,
    otrosCiclosFamilia: hermanosRes.docs,
  }
}

export function isTramiteOpenNow(tramite: AnyDoc, nowMs = Date.now()): boolean {
  return (tramite.plazos ?? []).some((p: AnyDoc) => {
    const ini = p.inicio ? new Date(p.inicio).getTime() : null
    const fin = p.fin ? new Date(p.fin).getTime() + DAY_MS - 1 : null
    return Boolean(ini && fin && ini <= nowMs && nowMs <= fin)
  })
}

export async function getTramitesIndexData(locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()

  const [tramitesRes, impresosRes] = await Promise.all([
    payload.find({
      collection: 'tramites',
      locale,
      draft,
      where: draft ? {} : { _status: { equals: 'published' } },
      sort: 'orden',
      limit: 100,
      depth: 2,
    }),
    payload.find({
      collection: 'documentos',
      locale,
      where: {
        and: [
          { tipo: { equals: 'impreso-secretaria' } },
          { esVigente: { equals: true } },
        ],
      },
      sort: 'numeroImpreso',
      limit: 100,
      depth: 0,
    }),
  ])

  const nowMs = Date.now()
  const abiertos = tramitesRes.docs.filter((tr) => isTramiteOpenNow(tr, nowMs))
  // If no calendar date window happens to span today, highlight procedures with explicit annual deadlines so the block stays verifiable
  const destacadosPlazo =
    abiertos.length > 0
      ? abiertos
      : tramitesRes.docs.filter((tr) => (tr.plazos ?? []).length > 0).slice(0, 3)

  const impresos: AnyDoc[] =
    impresosRes.docs.length > 0 ? impresosRes.docs : OFFICIAL_IMPRESOS_CATALOG

  return {
    tramites: tramitesRes.docs,
    abiertos: destacadosPlazo.slice(0, 6),
    hayAbiertosReales: abiertos.length > 0,
    impresos,
  }
}

export async function getTramiteDetailData(slug: string, locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()
  const nowIso = new Date().toISOString()

  const { docs } = await payload.find({
    collection: 'tramites',
    locale,
    draft,
    where: {
      and: [
        { slug: { equals: slug } },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    limit: 1,
    depth: 2,
  })
  const tramite = docs[0]
  if (!tramite) return null

  const avisosRes = await payload.find({
    collection: 'avisos',
    locale,
    draft,
    where: {
      and: [
        { tramiteRelacionado: { equals: tramite.id } },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
        {
          or: [{ caducaAt: { greater_than_equal: nowIso } }, { caducaAt: { exists: false } }],
        },
      ],
    },
    sort: '-publishedAt',
    limit: 6,
    depth: 1,
  })

  return {
    tramite,
    avisosVinculados: avisosRes.docs,
  }
}

export async function getActualidadListData(
  locale: Locale,
  filters: { tipo?: string; familia?: string; page?: number; limit?: number },
) {
  const payload = await getCMS()
  const draft = await isDraft()
  const page = Math.max(1, filters.page || 1)
  const limit = filters.limit || 12

  const familiasRes = await payload.find({
    collection: 'familias',
    locale,
    sort: 'orden',
    limit: 10,
    depth: 0,
  })
  const selectedFam = filters.familia
    ? familiasRes.docs.find((f) => f.slug === filters.familia)
    : undefined

  const clauses: Where[] = [...(draft ? [] : [{ _status: { equals: 'published' } }])]
  if (filters.tipo) clauses.push({ tipo: { equals: filters.tipo } })
  if (selectedFam) clauses.push({ familias: { in: [selectedFam.id] } })

  const where: Where = clauses.length > 1 ? { and: clauses } : (clauses[0] ?? {})

  const listRes = await payload.find({
    collection: 'actualidad',
    locale,
    draft,
    where,
    sort: '-publishedAt',
    page,
    limit,
    depth: 2,
  })

  return {
    ...listRes,
    familias: familiasRes.docs,
    selectedFamilia: selectedFam ?? null,
  }
}

export async function getActualidadDetailData(slug: string, locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()

  const { docs } = await payload.find({
    collection: 'actualidad',
    locale,
    draft,
    where: {
      and: [
        { slug: { equals: slug } },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    limit: 1,
    depth: 2,
  })
  const entry = docs[0]
  if (!entry) return null

  const relRes = await payload.find({
    collection: 'actualidad',
    locale,
    draft,
    where: {
      and: [
        { id: { not_equals: entry.id } },
        { tipo: { equals: entry.tipo } },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    sort: '-publishedAt',
    limit: 3,
    depth: 2,
  })

  return {
    entry,
    relacionadas: relRes.docs,
  }
}

export async function getTablonListData(
  locale: Locale,
  filters: { tipo?: string; curso?: string; familia?: string; page?: number; limit?: number },
) {
  const payload = await getCMS()
  const draft = await isDraft()
  const nowIso = new Date().toISOString()
  const page = Math.max(1, filters.page || 1)
  const limit = filters.limit || 15

  const familiasRes = await payload.find({
    collection: 'familias',
    locale,
    sort: 'orden',
    limit: 10,
    depth: 0,
  })
  const selectedFam = filters.familia
    ? familiasRes.docs.find((f) => f.slug === filters.familia)
    : undefined

  const clauses: Where[] = [
    ...(draft ? [] : [{ _status: { equals: 'published' } }]),
    {
      or: [{ caducaAt: { greater_than_equal: nowIso } }, { caducaAt: { exists: false } }],
    },
  ]
  if (filters.tipo) clauses.push({ tipo: { equals: filters.tipo } })
  if (filters.curso) clauses.push({ cursoDirigido: { equals: filters.curso } })
  if (selectedFam) {
    clauses.push({
      or: [{ todosLosCiclos: { equals: true } }, { familias: { in: [selectedFam.id] } }],
    })
  }

  const res = await payload.find({
    collection: 'avisos',
    locale,
    draft,
    where: { and: clauses },
    sort: '-destacado,-publishedAt',
    page,
    limit,
    depth: 2,
  })

  return {
    ...res,
    familias: familiasRes.docs,
    selectedFamilia: selectedFam ?? null,
  }
}

export async function getTablonDetailData(slug: string, locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()
  const nowIso = new Date().toISOString()

  const { docs } = await payload.find({
    collection: 'avisos',
    locale,
    draft,
    where: {
      and: [
        { slug: { equals: slug } },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    limit: 1,
    depth: 2,
  })
  const aviso = docs[0]
  if (!aviso) return null

  const otrosRes = await payload.find({
    collection: 'avisos',
    locale,
    draft,
    where: {
      and: [
        { id: { not_equals: aviso.id } },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
        {
          or: [{ caducaAt: { greater_than_equal: nowIso } }, { caducaAt: { exists: false } }],
        },
      ],
    },
    sort: '-publishedAt',
    limit: 5,
    depth: 1,
  })

  return {
    aviso,
    otrosAvisos: otrosRes.docs,
  }
}

export async function getEscuelaData(locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()

  const [escuela, capitulosRes, docsRes, subpagesRes] = await Promise.all([
    payload.findGlobal({ slug: 'escuela', locale, depth: 2, draft }),
    payload.find({
      collection: 'capitulos-historia',
      locale,
      draft,
      where: draft ? {} : { _status: { equals: 'published' } },
      sort: 'orden',
      limit: 20,
      depth: 2,
    }),
    payload.find({
      collection: 'documentos',
      locale,
      where: {
        and: [
          { tipo: { equals: 'institucional-centro' } },
          { esVigente: { equals: true } },
        ],
      },
      sort: 'titulo',
      limit: 20,
      depth: 0,
    }),
    payload.find({
      collection: 'pages',
      locale,
      draft,
      where: {
        and: [
          { seccionMenu: { equals: 'escuela' } },
          ...(draft ? [] : [{ _status: { equals: 'published' } }]),
        ],
      },
      sort: 'titulo',
      limit: 20,
      depth: 1,
    }),
  ])

  const globalDocs = ((escuela?.documentosInstitucionales ?? []) as AnyDoc[]).filter(
    (d) => d && typeof d === 'object',
  )
  const cmsDocs: AnyDoc[] = globalDocs.length > 0 ? globalDocs : docsRes.docs
  const documentos: AnyDoc[] =
    cmsDocs.length > 0 ? cmsDocs : OFFICIAL_INSTITUCIONAL_DOCS_CATALOG

  return {
    escuela,
    capitulos: capitulosRes.docs,
    documentos,
    subpaginas: subpagesRes.docs,
  }
}

export async function getProyectosListData(
  locale: Locale,
  filters: { familia?: string; ciclo?: string; page?: number; limit?: number },
) {
  const payload = await getCMS()
  const draft = await isDraft()
  const page = Math.max(1, filters.page || 1)
  const limit = filters.limit || 18

  const [familiasRes, ciclosRes] = await Promise.all([
    payload.find({ collection: 'familias', locale, sort: 'orden', limit: 10, depth: 0 }),
    payload.find({
      collection: 'programas-reglados',
      locale,
      where: draft ? {} : { _status: { equals: 'published' } },
      sort: 'nombre',
      limit: 30,
      depth: 0,
    }),
  ])

  const selectedFam = filters.familia
    ? familiasRes.docs.find((f) => f.slug === filters.familia)
    : undefined
  const selectedCiclo = filters.ciclo
    ? ciclosRes.docs.find((c) => c.slug === filters.ciclo)
    : undefined

  const clauses: Where[] = [...(draft ? [] : [{ _status: { equals: 'published' } }])]
  if (selectedFam) clauses.push({ familia: { equals: selectedFam.id } })
  if (selectedCiclo) clauses.push({ programa: { equals: selectedCiclo.id } })

  const res = await payload.find({
    collection: 'proyectos',
    locale,
    draft,
    where: clauses.length > 1 ? { and: clauses } : (clauses[0] ?? {}),
    sort: '-destacado,-publishedAt',
    page,
    limit,
    depth: 2,
  })

  return {
    ...res,
    familias: familiasRes.docs,
    ciclos: ciclosRes.docs,
    selectedFamilia: selectedFam ?? null,
    selectedCiclo: selectedCiclo ?? null,
  }
}

export async function getProyectoDetailData(slug: string, locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()

  const { docs } = await payload.find({
    collection: 'proyectos',
    locale,
    draft,
    where: {
      and: [
        { slug: { equals: slug } },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    limit: 1,
    depth: 2,
  })
  const proyecto = docs[0]
  if (!proyecto) return null

  const progId = typeof proyecto.programa === 'object' ? proyecto.programa?.id : proyecto.programa
  const relRes = progId
    ? await payload.find({
        collection: 'proyectos',
        locale,
        draft,
        where: {
          and: [
            { programa: { equals: progId } },
            { id: { not_equals: proyecto.id } },
            ...(draft ? [] : [{ _status: { equals: 'published' } }]),
          ],
        },
        sort: '-publishedAt',
        limit: 3,
        depth: 2,
      })
    : { docs: [] }

  return {
    proyecto,
    relacionados: relRes.docs,
  }
}

export async function getInstitutionalPageByPath(urlPath: string, locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()

  // Match nested-docs breadcrumbs URL in default Spanish tree first, then fetch localized doc
  const { docs: matches } = await payload.find({
    collection: 'pages',
    locale: 'es',
    draft,
    where: {
      and: [
        { 'breadcrumbs.url': { equals: urlPath } },
        ...(draft ? [] : [{ _status: { equals: 'published' } }]),
      ],
    },
    limit: 10,
    depth: 0,
  })
  const hit = matches.find((d) => d.breadcrumbs?.at(-1)?.url === urlPath)
  if (hit) {
    return payload.findByID({
      collection: 'pages',
      id: hit.id,
      locale,
      draft,
      depth: 2,
    })
  }

  // Fallback for root-level slug
  const segs = urlPath.split('/').filter(Boolean)
  if (segs.length === 1) {
    const { docs: rootDocs } = await payload.find({
      collection: 'pages',
      locale,
      draft,
      where: {
        and: [
          { slug: { equals: segs[0] } },
          { parent: { exists: false } },
          ...(draft ? [] : [{ _status: { equals: 'published' } }]),
        ],
      },
      limit: 1,
      depth: 2,
    })
    return rootDocs[0] ?? null
  }

  return null
}

export async function getHorariosInteractiveData(locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()

  const [estructura, gruposRes, avisosHorariosRes] = await Promise.all([
    payload.findGlobal({ slug: 'estructura-horaria', locale, depth: 0 }),
    payload.find({
      collection: 'grupos-horarios',
      locale,
      draft,
      where: draft ? {} : { _status: { equals: 'published' } },
      sort: 'etiquetaGrupo',
      limit: 100,
      depth: 2,
    }),
    payload.find({
      collection: 'avisos',
      locale,
      draft,
      where: {
        and: [
          { titulo: { like: 'Horario' } },
          ...(draft ? [] : [{ _status: { equals: 'published' } }]),
        ],
      },
      sort: '-publishedAt',
      limit: 4,
      depth: 2,
    }),
  ])

  return {
    estructura,
    grupos: gruposRes.docs,
    avisosHorarios: avisosHorariosRes.docs,
  }
}

export async function getCalendarioInteractiveData(locale: Locale) {
  const payload = await getCMS()
  const [hitosRes, docsRes] = await Promise.all([
    payload.find({
      collection: 'hitos-calendario',
      locale,
      sort: 'fechaInicio',
      limit: 100,
      depth: 1,
    }),
    payload.find({
      collection: 'documentos',
      locale,
      where: {
        and: [{ tipo: { equals: 'calendario' } }, { esVigente: { equals: true } }],
      },
      limit: 10,
      depth: 0,
    }),
  ])

  return {
    hitos: hitosRes.docs,
    documentosCalendario: docsRes.docs,
  }
}

export async function getPartnersInteractiveData(locale: Locale) {
  const payload = await getCMS()
  const draft = await isDraft()

  const [partnersRes, cronicasRes] = await Promise.all([
    payload.find({
      collection: 'partners',
      locale,
      where: { activo: { equals: true } },
      sort: 'pais',
      limit: 150,
      depth: 1,
    }),
    payload.find({
      collection: 'actualidad',
      locale,
      draft,
      where: {
        and: [
          { ambito: { equals: 'internacional' } },
          ...(draft ? [] : [{ _status: { equals: 'published' } }]),
        ],
      },
      sort: '-publishedAt',
      limit: 12,
      depth: 2,
    }),
  ])

  return {
    partners: partnersRes.docs,
    cronicas: cronicasRes.docs,
  }
}

export async function searchSiteData(query: string, locale: Locale) {
  const q = query.trim()
  if (!q) return []
  const payload = await getCMS()
  const draft = await isDraft()

  const targets: { slug: CollectionSlug; label: string; field: string; url: (d: AnyDoc) => string }[] =
    [
      {
        slug: 'programas-reglados',
        label: 'Estudios (Ciclos)',
        field: 'nombre',
        url: (d) => programaUrl(d as never),
      },
      {
        slug: 'tramites',
        label: 'Acceso y trámites',
        field: 'titulo',
        url: (d) => tramiteUrl(d as never),
      },
      {
        slug: 'avisos',
        label: 'Tablón',
        field: 'titulo',
        url: (d) => avisoUrl(d as never),
      },
      {
        slug: 'actualidad',
        label: 'Actualidad',
        field: 'titulo',
        url: (d) => actualidadUrl(d as never),
      },
      {
        slug: 'proyectos',
        label: 'Proyectos',
        field: 'titulo',
        url: (d) => `/proyectos/${d.slug}`,
      },
      {
        slug: 'pages',
        label: 'Páginas',
        field: 'titulo',
        url: (d) => d.breadcrumbs?.at(-1)?.url ?? `/${d.slug}`,
      },
      {
        slug: 'documentos',
        label: 'Documentos e impresos PDF',
        field: 'titulo',
        url: (d) =>
          d.codigoPermanente ? `/documentos/vigente/${d.codigoPermanente}` : d.url || '#',
      },
    ]

  const groups = await Promise.all(
    targets.map(async (t) => {
      const versioned = t.slug !== 'documentos'
      const res = await payload.find({
        collection: t.slug,
        locale,
        draft,
        where: {
          and: [
            { [t.field]: { like: q } },
            ...(versioned && !draft ? [{ _status: { equals: 'published' } }] : []),
          ],
        },
        limit: 12,
        depth: 1,
      })
      return {
        label: t.label,
        total: res.totalDocs,
        items: res.docs.map((d: AnyDoc) => ({
          id: d.id,
          title: d[t.field] || d.titulo || d.nombre,
          subtitle: d.resumen || d.extracto || d.entradilla || d.titulacionOficial || '',
          href: localHref(t.url(d), locale),
        })),
      }
    }),
  )

  return groups.filter((g) => g.items.length > 0)
}
