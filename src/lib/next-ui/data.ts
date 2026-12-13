import 'server-only'
import config from '@payload-config'
import { draftMode } from 'next/headers'
import { getPayload, type CollectionSlug, type Where } from 'payload'
import type { Locale } from '@/lib/i18n'
import {
  actualidadUrl,
  avisoUrl,
  familiaUrl,
  historiaUrl,
  programaUrl,
  tramiteUrl,
} from '@/lib/urls'

/**
 * Data layer of the `/next-ui` Information Architecture Explorer for IA v1.5 (`informe-implementacion-artediez-v4.html`).
 * Resolves canonical max-3-level paths (`/estudios/...`, `/acceso-y-tramites/...`, `/tablon/...`,
 * `/actualidad/...`, `/proyectos/...`, `/escuela/...`, `/estudiantes/...`, `/internacional/...`, `/empresas`),
 * `/_/<collection>` inspector routes, and stored 308 legacy redirects.
 */

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type Doc = Record<string, any>

export const payload = () => getPayload({ config })

export const VERSIONED_COLLECTIONS = new Set<CollectionSlug>([
  'programas-reglados',
  'guias-docentes',
  'cursos-cortos',
  'grupos-horarios',
  'personal',
  'espacios',
  'tramites',
  'avisos',
  'actualidad',
  'publicaciones',
  'proyectos',
  'pages',
  'capitulos-historia',
])

export async function find(
  collection: CollectionSlug,
  locale: Locale,
  where: Where = {},
  opts: { limit?: number; page?: number; sort?: string; depth?: number } = {},
) {
  const isDraft = (await draftMode()).isEnabled
  const versioned = VERSIONED_COLLECTIONS.has(collection)
  const finalWhere: Where =
    versioned && !isDraft ? { and: [{ _status: { equals: 'published' } }, where] } : where

  return (await payload()).find({
    collection,
    locale,
    draft: isDraft,
    where: finalWhere,
    limit: opts.limit ?? 100,
    page: opts.page ?? 1,
    sort: opts.sort,
    depth: opts.depth ?? 1,
  }) as Promise<{ docs: Doc[]; totalDocs: number; totalPages: number; page?: number }>
}

const one = async (c: CollectionSlug, l: Locale, w: Where, depth = 2) =>
  (await find(c, l, w, { limit: 1, depth })).docs[0] ?? null

export async function hasEnglish(collection: CollectionSlug, id: number, field: string) {
  const d = (await (
    await payload()
  ).findByID({
    collection,
    id,
    locale: 'en',
    fallbackLocale: false as never,
    depth: 0,
    draft: false,
  }).catch(() => null)) as Doc | null
  return Boolean(d?.[field])
}

/* ------------------------------------------------------------------ Canonical URLs */

export const pageUrl = (p: Doc) => p.breadcrumbs?.at(-1)?.url ?? `/${p.slug}`

export function urlOf(collection: string, d: Doc): string {
  switch (collection) {
    case 'familias':
      return familiaUrl(d.slug)
    case 'programas-reglados':
      return programaUrl(d as never)
    case 'modulos':
      return `/_/modulos/${d.id}`
    case 'guias-docentes':
      return `/_/guias-docentes/${d.id}`
    case 'cursos-cortos':
      return `/cursos/${d.slug}`
    case 'grupos-horarios':
      return `/_/grupos-horarios/${d.id}`
    case 'hitos-calendario':
      return `/_/hitos-calendario/${d.id}`
    case 'personal':
      return `/_/personal/${d.id}`
    case 'espacios':
      return `/_/espacios/${d.id}`
    case 'tramites':
      return tramiteUrl(d as never)
    case 'avisos':
      return avisoUrl(d as never)
    case 'actualidad':
      return actualidadUrl(d as never)
    case 'publicaciones':
      return `/publicaciones/${d.slug}`
    case 'proyectos':
      return `/proyectos/${d.slug}`
    case 'partners':
      return `/_/partners/${d.id}`
    case 'capitulos-historia':
      return historiaUrl(d as never)
    case 'pages':
      return pageUrl(d)
    default:
      return `/_/${collection}/${d.id}`
  }
}

const DAY = 24 * 60 * 60 * 1000

export function filterOpenTramites(docs: Doc[]): Doc[] {
  const nowMs = Date.now()
  return docs.filter((tr) =>
    (tr.plazos ?? []).some((p: Doc) => {
      const ini = p.inicio ? new Date(p.inicio).getTime() : null
      const fin = p.fin ? new Date(p.fin).getTime() + DAY - 1 : null
      return Boolean(ini && fin && ini <= nowMs && nowMs <= fin)
    }),
  )
}

export const titleOf = (d: Doc | null | undefined): string =>
  !d || typeof d !== 'object'
    ? ''
    : (d.titulo ??
        d.nombreCompleto ??
        d.etiquetaGrupo ??
        d.tituloGuia ??
        d.tituloPuesto ??
        d.nombre ??
        d.filename ??
        d.slug ??
        `#${d.id}`)

/* ------------------------------------------------------------------ Path Resolution */

export type Resolved =
  | { kind: 'home' }
  | { kind: 'search'; q: string }
  | { kind: 'estudios' }
  | { kind: 'tramites-index' }
  | { kind: 'escuela' }
  | { kind: 'list'; collection: CollectionSlug }
  | { kind: 'record'; collection: CollectionSlug; id: number }
  | { kind: 'doc'; collection: CollectionSlug; doc: Doc }
  | { kind: 'redirect'; to: string }
  | null

export async function resolve(seg: string[], locale: Locale, q = ''): Promise<Resolved> {
  const [a, b, c] = seg
  if (!seg.length) return { kind: 'home' }
  if (a === '_' && b) {
    return c
      ? { kind: 'record', collection: b as CollectionSlug, id: Number(c) }
      : { kind: 'list', collection: b as CollectionSlug }
  }
  if (a === 'buscar') return { kind: 'search', q }

  // 1. Estudios (/estudios y /estudios/{ciclo})
  if (a === 'estudios') {
    if (!b) return { kind: 'estudios' }
    if (!c) {
      const cycle = await one('programas-reglados', locale, { slug: { equals: b } }, 2)
      if (cycle) return { kind: 'doc', collection: 'programas-reglados', doc: cycle }
      const fam = await one('familias', locale, { slug: { equals: b } }, 1)
      if (fam) return { kind: 'redirect', to: familiaUrl(fam.slug) }
    } else {
      const cycle = await one('programas-reglados', locale, { slug: { equals: c } }, 2)
      if (cycle) return { kind: 'redirect', to: programaUrl(cycle as never) }
    }
  }

  if (a === 'cursos') {
    if (!b) return { kind: 'list', collection: 'cursos-cortos' }
    const doc = await one('cursos-cortos', locale, { slug: { equals: b } })
    return doc ? { kind: 'doc', collection: 'cursos-cortos', doc } : null
  }

  // 2. Acceso y trámites (/acceso-y-tramites y /acceso-y-tramites/{slug})
  if (a === 'acceso-y-tramites') {
    if (!b) return { kind: 'tramites-index' }
    const doc = await one('tramites', locale, { slug: { equals: b } }, 2)
    return doc ? { kind: 'doc', collection: 'tramites', doc } : null
  }

  // 3. Tablón (/tablon y /tablon/{slug})
  if (a === 'tablon') {
    if (!b) return { kind: 'list', collection: 'avisos' }
    const doc = await one('avisos', locale, { slug: { equals: b } }, 2)
    return doc ? { kind: 'doc', collection: 'avisos', doc } : null
  }

  // 4. Actualidad (/actualidad y /actualidad/{slug})
  if (a === 'actualidad') {
    if (!b) return { kind: 'list', collection: 'actualidad' }
    const doc = await one('actualidad', locale, { slug: { equals: b } }, 2)
    return doc ? { kind: 'doc', collection: 'actualidad', doc } : null
  }

  // 5. Proyectos (/proyectos y /proyectos/{slug})
  if (a === 'proyectos') {
    if (!b) return { kind: 'list', collection: 'proyectos' }
    const doc = await one('proyectos', locale, { slug: { equals: b } }, 2)
    return doc ? { kind: 'doc', collection: 'proyectos', doc } : null
  }

  // 6. Publicaciones
  if (a === 'publicaciones') {
    if (!b) return { kind: 'list', collection: 'publicaciones' }
    const doc = await one('publicaciones', locale, { slug: { equals: b } })
    return doc ? { kind: 'doc', collection: 'publicaciones', doc } : null
  }

  // 7. Página narrativa Escuela (/escuela)
  if (a === 'escuela' && !b) {
    return { kind: 'escuela' }
  }

  // 8. Institutional CMS pages (/estudiantes/*, /internacional/*, /escuela/*, /empresas, legal)
  const url = `/${seg.join('/')}`
  const { docs: pageMatches } = await find(
    'pages',
    'es',
    { 'breadcrumbs.url': { equals: url } },
    { limit: 10, depth: 0 },
  )
  const hit = pageMatches.find((d) => d.breadcrumbs?.at(-1)?.url === url)
  if (hit) {
    const doc = await one('pages', locale, { id: { equals: hit.id } }, 2)
    if (doc) return { kind: 'doc', collection: 'pages', doc }
  }

  // 9. Stored legacy 308 Redirects
  const redir = await one('redirects', locale, { from: { equals: url } }, 0)
  if (redir?.to?.url) return { kind: 'redirect', to: redir.to.url }

  return null
}

/* ------------------------------------------------------------------ Cross-Domain Relations */

export type RelItem = { title: string; href: string; meta?: string; type?: string }
export type RelGroup = { label: string; items: RelItem[]; total?: number }

const item = (collection: string, d: Doc, meta?: string): RelItem => ({
  title: titleOf(d),
  href: urlOf(collection, d),
  meta,
  type: collection,
})

const shortDate = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' })
    : undefined

export function linksIn(value: unknown, out = new Set<string>()): Set<string> {
  if (Array.isArray(value)) value.forEach((v) => linksIn(v, out))
  else if (value && typeof value === 'object') {
    const o = value as Doc
    if (
      (o.type === 'link' || o.type === 'autolink') &&
      typeof o.fields?.url === 'string' &&
      o.fields.url.startsWith('/')
    ) {
      out.add(o.fields.url.split('#')[0])
    }
    Object.values(o).forEach((v) => linksIn(v, out))
  }
  return out
}

export async function relationsOf(
  collection: CollectionSlug,
  d: Doc,
  locale: Locale,
): Promise<RelGroup[]> {
  const groups: RelGroup[] = []
  const add = (label: string, items: RelItem[], total?: number) => {
    if (items.length) groups.push({ label, items, total })
  }

  switch (collection) {
    case 'familias': {
      const [progs, deptos, proys, acts] = await Promise.all([
        find('programas-reglados', locale, { familia: { equals: d.id } }, { limit: 20 }),
        find('departamentos', locale, { familiaVinculada: { equals: d.id } }, { limit: 10 }),
        find('proyectos', locale, { familia: { equals: d.id } }, { limit: 12, sort: '-publishedAt' }),
        find('actualidad', locale, { familias: { in: [d.id] } }, { limit: 10, sort: '-publishedAt' }),
      ])
      add('Ciclos reglados', progs.docs.map((x) => item('programas-reglados', x, x.plan)), progs.totalDocs)
      add('Departamentos', deptos.docs.map((x) => item('departamentos', x)))
      add('Proyectos de estudiantes', proys.docs.map((x) => item('proyectos', x, x.tipoProyecto)), proys.totalDocs)
      add('Actualidad vinculada', acts.docs.map((x) => item('actualidad', x, x.tipo)), acts.totalDocs)
      break
    }
    case 'programas-reglados': {
      if (typeof d.familia === 'object' && d.familia) add('Familia', [item('familias', d.familia)])
      const [mods, horarios, proys, acts] = await Promise.all([
        find('modulos', locale, { programa: { equals: d.id } }, { limit: 40, sort: 'orden' }),
        find('grupos-horarios', locale, { programa: { equals: d.id } }, { limit: 10 }),
        find('proyectos', locale, { programa: { equals: d.id } }, { limit: 16, sort: '-publishedAt' }),
        find('actualidad', locale, { programas: { in: [d.id] } }, { limit: 10, sort: '-publishedAt' }),
      ])
      add(
        'Asignaturas del plan',
        mods.docs.map((m) =>
          item(
            'modulos',
            m,
            `${m.curso === 'pfc' ? 'PFC' : `${m.curso}.º`} · ${m.horasSemanales ? `${m.horasSemanales} h/sem` : `${m.horasTotales} h`}`,
          ),
        ),
        mods.totalDocs,
      )
      add('Grupos y horarios', horarios.docs.map((h) => item('grupos-horarios', h, h.turno)), horarios.totalDocs)
      add('Proyectos de estudiantes', proys.docs.map((p) => item('proyectos', p, p.salidaProfesionalClave ?? p.tipoProyecto)), proys.totalDocs)
      add('Actualidad del ciclo', acts.docs.map((a) => item('actualidad', a, `${a.tipo} · ${shortDate(a.publishedAt) ?? ''}`)), acts.totalDocs)
      break
    }
    case 'tramites': {
      const avisos = await find('avisos', locale, { tramiteRelacionado: { equals: d.id } }, { limit: 10 })
      add('Avisos del Tablón asociados', avisos.docs.map((a) => item('avisos', a, a.tipo)), avisos.totalDocs)
      add(
        '05 — Impresos numerados',
        (d.impresos ?? [])
          .filter((x: unknown) => typeof x === 'object' && x)
          .map((x: Doc) => item('documentos', x, x.numeroImpreso ? `Nº ${x.numeroImpreso}` : x.codigoPermanente)),
      )
      add(
        '09 — Trámites relacionados',
        (d.tramitesRelacionados ?? [])
          .filter((x: unknown) => typeof x === 'object' && x)
          .map((x: Doc) => item('tramites', x, x.momentoCurso)),
      )
      break
    }
    case 'avisos': {
      if (typeof d.tramiteRelacionado === 'object' && d.tramiteRelacionado) {
        add('Trámite relacionado', [item('tramites', d.tramiteRelacionado, d.tramiteRelacionado.momentoCurso)])
      }
      break
    }
    case 'actualidad': {
      if (typeof d.partnerRelacionado === 'object' && d.partnerRelacionado) {
        add('Centro asociado Erasmus+', [item('partners', d.partnerRelacionado, d.partnerRelacionado.pais)])
      }
      add(
        'Familias vinculadas',
        (d.familias ?? [])
          .filter((x: unknown) => typeof x === 'object' && x)
          .map((x: Doc) => item('familias', x)),
      )
      add(
        'Ciclos vinculados',
        (d.programas ?? [])
          .filter((x: unknown) => typeof x === 'object' && x)
          .map((x: Doc) => item('programas-reglados', x, x.plan)),
      )
      break
    }
    case 'proyectos': {
      if (typeof d.programa === 'object' && d.programa) add('Ciclo', [item('programas-reglados', d.programa)])
      if (typeof d.familia === 'object' && d.familia) add('Familia', [item('familias', d.familia)])
      break
    }
    case 'partners': {
      const acts = await find('actualidad', locale, { partnerRelacionado: { equals: d.id } }, { limit: 12 })
      add('Crónicas en Actualidad', acts.docs.map((a) => item('actualidad', a, shortDate(a.publishedAt))), acts.totalDocs)
      break
    }
  }

  if (d.origenMigracion?.sourceKey) {
    add('Origen WordPress', [
      {
        title: `${d.origenMigracion.wpSite} ${d.origenMigracion.wpId ? `#${d.origenMigracion.wpId}` : ''}`,
        href: d.origenMigracion.wpOriginalUrl?.startsWith('http')
          ? d.origenMigracion.wpOriginalUrl
          : `https://artediez.es${d.origenMigracion.wpOriginalUrl ?? ''}`,
        meta: d.origenMigracion.reglaAplicada,
        type: 'link',
      },
    ])
  }

  const out = [...linksIn([d.layout, d.contenido, d.descripcion, d.requisitos, d.comoPresentarlo])].slice(0, 25)
  add('Enlaces internos en el texto', out.map((u) => ({ title: u, href: u, type: 'link' })))

  return groups
}
