/**
 * Stage 2 CLI: Idempotent Payload CMS IA v1.5 Loader (`pnpm wp:load` / `pnpm wp:load --reset`).
 *
 * Reads the deterministic JSON bundle produced by `pnpm wp:transform` (`data/transformed/*.json`)
 * and populates the target PostgreSQL database (`DATABASE_URL_V2` / `artediez_v2`), including:
 *   - All IA v1.5 collections and 6 globals (`header`, `footer`, `escuela`, `portada`, `ajustes`, `estructura-horaria`)
 *   - HTML → whitelisted semantic Lexical conversion with internal link rewriting to canonical IA v1.5 URLs
 *   - Local media/PDF attachment from `data/wp/files`, `uploads/`, and `Downloads/artediez.es`
 *     (never triggers external network requests to artediez.es)
 *   - Six seeded RBAC role accounts (`admin`, `secretaria`, `jefatura`, `editor`, `jefe-departamento`, `docente`)
 *   - Preservation of original WordPress `createdAt` / `updatedAt` timestamps
 */
import { createHash } from 'node:crypto'
import { existsSync } from 'node:fs'
import { readFile } from 'node:fs/promises'
import path from 'node:path'
import config from '@payload-config'
import { sql } from '@payloadcms/db-postgres'
import { convertHTMLToLexical, editorConfigFactory } from '@payloadcms/richtext-lexical'
import { JSDOM } from 'jsdom'
import { getPayload, type CollectionSlug, type Where } from 'payload'
import { DEFAULT_TRAMOS_MANANA, DEFAULT_TRAMOS_TARDE } from '../../src/lib/horarios'
import type {
  Provenance,
  TargetActualidad,
  TargetAviso,
  TargetCapituloHistoria,
  TargetCursoAcademico,
  TargetCursoCorto,
  TargetDepartamento,
  TargetDocumento,
  TargetEspacio,
  TargetEtiqueta,
  TargetFamilia,
  TargetGrupoHorario,
  TargetGuiaDocente,
  TargetHitoCalendario,
  TargetModulo,
  TargetPage,
  TargetPartner,
  TargetPersonal,
  TargetProgramaReglado,
  TargetProyecto,
  TargetPublicacion,
  TargetRedirect,
  TargetTramite,
} from './types'

const IN_DIR = path.resolve(
  process.argv.find((a) => !a.startsWith('-') && a.includes('transformed')) || 'data/transformed',
)
const reset = process.argv.includes('--reset')
const ctx = { disableRevalidate: true }

if (!existsSync(path.join(IN_DIR, 'familias.json'))) {
  console.error(`No transformed bundle found in ${IN_DIR}. Run \`pnpm wp:transform\` first.`)
  process.exit(1)
}

const readBundle = async <T>(file: string): Promise<T> =>
  JSON.parse(await readFile(path.join(IN_DIR, file), 'utf8')) as T

const payload = await getPayload({ config })
const log = (m: string) => payload.logger.info(`[wp:load] ${m}`)
const warn = (m: string) => payload.logger.warn(`[wp:load] ${m}`)
const editorConfig = await editorConfigFactory.default({ config: payload.config })

/* ================================================================== 0. Optional clean reset */

const RESET_ORDER: CollectionSlug[] = [
  'redirects',
  'guias-docentes',
  'grupos-horarios',
  'hitos-calendario',
  'publicaciones',
  'proyectos',
  'cursos-cortos',
  'actualidad',
  'avisos',
  'tramites',
  'modulos',
  'programas-reglados',
  'partners',
  'capitulos-historia',
  'pages',
  'espacios',
  'departamentos',
  'personal',
  'familias',
  'etiquetas',
  'cursos-academicos',
]

if (reset) {
  log('Resetting target collections (--reset)…')
  await payload
    .updateGlobal({
      slug: 'ajustes',
      data: { cursoVigente: null, bloqueCierreDefecto: [] },
      context: ctx,
    })
    .catch(() => null)
  await payload
    .updateGlobal({
      slug: 'portada',
      data: { tablonDestacados: [], dockUltimasNoticias: [], actualidadDestacada: [] },
      context: ctx,
    })
    .catch(() => null)
  await payload
    .updateGlobal({
      slug: 'escuela',
      data: { fotosApertura: [], datosInstitucionales: [], documentosInstitucionales: [] },
      context: ctx,
    })
    .catch(() => null)
  await payload
    .updateGlobal({
      slug: 'header',
      data: { nav: [] },
      context: ctx,
    })
    .catch(() => null)
  await payload
    .updateGlobal({
      slug: 'footer',
      data: { columnas: [], enlacesPieLegal: [] },
      context: ctx,
    })
    .catch(() => null)

  const { docs: existingUsers } = await payload.find({ collection: 'users', limit: 100, depth: 0 })
  for (const u of existingUsers) {
    await payload.update({
      collection: 'users',
      id: u.id,
      data: { departamentos: [], familias: [], perfilPersonal: null },
      context: ctx,
    })
  }
  for (const slug of RESET_ORDER) {
    await payload.delete({ collection: slug, where: { id: { exists: true } }, context: ctx })
  }
}

/* ================================================================== Helpers: Redirect map, Files & Lexical */

const redirects = await readBundle<TargetRedirect[]>('redirects.json')
const redirectLookup = new Map(redirects.map((r) => [r.from, r.to]))

const ORIGIN = /^https?:\/\/(?:www\.)?artediez\.es/i
const rewriteHref = (rawHref: string): string => {
  let href = rawHref.trim()
  if (/^www\./i.test(href)) href = `https://${href}`
  href = href.replace(/ /g, '%20')
  if (!ORIGIN.test(href) && !href.startsWith('/')) return href
  const rel = href.replace(ORIGIN, '').replace(/\/+$/, '') || '/'
  if (rel.includes('/wp-content/')) return rel
  return redirectLookup.get(rel) ?? rel
}

const MIME: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  gif: 'image/gif',
  webp: 'image/webp',
  pdf: 'application/pdf',
}

const uploadedCache = new Map<string, number>()

async function ensureLocalUpload(
  collection: 'media' | 'documentos',
  opts: {
    localPath?: string
    sourceUrl?: string
    label: string
    docMeta?: Partial<TargetDocumento>
  },
): Promise<number | null> {
  const key = `${collection}:${opts.localPath || opts.sourceUrl || ''}`
  if (!opts.localPath && !opts.sourceUrl) return null
  if (uploadedCache.has(key)) return uploadedCache.get(key)!

  let candidatePath: string | null = null
  let ext = ''

  if (opts.localPath && existsSync(opts.localPath)) {
    candidatePath = opts.localPath
    ext = path.extname(opts.localPath).slice(1).toLowerCase()
  } else if (opts.sourceUrl) {
    try {
      const u = new URL(
        opts.sourceUrl.startsWith('/') ? `https://artediez.es${opts.sourceUrl}` : opts.sourceUrl,
      )
      ext = decodeURIComponent(u.pathname).split('.').pop()?.toLowerCase() ?? ''
      const baseName = decodeURIComponent(u.pathname.split('/').pop() ?? '')
      const hashCached = path.resolve(
        'data/wp/files',
        `${createHash('sha1').update(u.href).digest('hex')}.${ext}`,
      )
      const existingMedia = path.resolve(
        collection === 'media' ? 'uploads/media' : 'uploads/documentos',
        baseName,
      )
      if (existsSync(hashCached)) candidatePath = hashCached
      else if (baseName && existsSync(existingMedia)) candidatePath = existingMedia
    } catch {
      return null
    }
  }

  if (!candidatePath || !MIME[ext]) return null

  const filename = path.basename(candidatePath).replace(/[^\w.-]+/g, '-')
  const existing = await payload.find({
    collection,
    where: { filename: { equals: filename } },
    limit: 1,
    depth: 0,
  })
  if (existing.docs[0]) {
    const id = existing.docs[0].id as number
    uploadedCache.set(key, id)
    return id
  }

  const data = await readFile(candidatePath)
  const file = { data, name: filename, mimetype: MIME[ext], size: data.length }
  try {
    const created =
      collection === 'media'
        ? await payload.create({
            collection: 'media',
            data: { alt: opts.label || filename },
            file,
            context: ctx,
          })
        : await payload.create({
            collection: 'documentos',
            data: {
              titulo: opts.docMeta?.titulo || opts.label || filename,
              tipo: opts.docMeta?.tipo || 'institucional-centro',
              numeroImpreso: opts.docMeta?.numeroImpreso,
              codigoPermanente: opts.docMeta?.codigoPermanente,
              esVigente: opts.docMeta?.esVigente ?? true,
              esTablonRgpd: opts.docMeta?.esTablonRgpd ?? false,
              caducaPublicacionAt: opts.docMeta?.caducaPublicacionAt,
            },
            file,
            context: ctx,
          })
    const id = created.id as number
    uploadedCache.set(key, id)
    return id
  } catch (err) {
    warn(`Upload skipped (${filename}): ${(err as Error).message}`)
    return null
  }
}

const plainParagraphs = (html: string): string => {
  const text = html
    .replace(/<(?:br|\/p|\/li|\/tr|\/h\d)[^>]*>/gi, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .split('\n')
    .map((s) => s.replace(/\s+/g, ' ').trim())
    .filter(Boolean)
  if (!text.length) return '<p></p>'
  return text
    .map((line) => `<p>${line.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</p>`)
    .join('')
}

function htmlToLexical(html?: string | null) {
  const raw = (html ?? '').trim()
  if (!raw) return convertHTMLToLexical({ editorConfig, html: '<p></p>', JSDOM })

  try {
    const dom = new JSDOM(`<body>${raw}</body>`)
    const doc = dom.window.document
    const body = doc.body
    body
      .querySelectorAll('script, style, noscript, form, input, button, img, .screen-reader-text')
      .forEach((n) => n.remove())

    // Normalize H1 inside body to H2, and H4-H6 to H3 (IA v1.5 reserves H1 for page title and allows H2/H3 in body)
    for (const h1 of [...body.querySelectorAll('h1')]) {
      const h2 = doc.createElement('h2')
      h2.innerHTML = h1.innerHTML
      h1.replaceWith(h2)
    }
    for (const h of [...body.querySelectorAll('h4, h5, h6')]) {
      const h3 = doc.createElement('h3')
      h3.innerHTML = h.innerHTML
      h.replaceWith(h3)
    }

    for (const iframe of [...body.querySelectorAll('iframe')]) {
      const src = iframe.getAttribute('src') || iframe.getAttribute('data-lazy-src') || ''
      const p = doc.createElement('p')
      if (src && !src.startsWith('about:')) {
        const a = doc.createElement('a')
        a.href = src.replace(/youtube(-nocookie)?\.com\/embed\/([\w-]+).*/, 'youtube.com/watch?v=$2')
        a.textContent = /youtu/.test(src) ? 'Ver vídeo en YouTube' : src
        p.append(a)
      }
      ;(iframe.closest('figure') ?? iframe).replaceWith(p)
    }

    for (const a of [...body.querySelectorAll('a:not([href])')]) a.replaceWith(...a.childNodes)
    for (const a of [...body.querySelectorAll('a[href]')]) {
      const nextHref = rewriteHref(a.getAttribute('href') ?? '')
      a.removeAttribute('target')
      a.removeAttribute('rel')
      if (!/^(https?:\/\/[^\s/]+\.[^\s]*|mailto:\S+@\S+|tel:[\d+ ()-]+|\/\S*|#\S*)$/i.test(nextHref)) {
        a.replaceWith(...a.childNodes)
        continue
      }
      a.setAttribute('href', nextHref.startsWith('/') ? encodeURI(decodeURI(nextHref)) : nextHref)
    }

    body.innerHTML = body.innerHTML.replace(/\[\/?[a-z_]+[^\]]*\]/gi, '')
    body.querySelectorAll('p').forEach((p) => {
      if (!p.textContent?.replace(/\u00a0/g, '').trim() && !p.querySelector('a')) p.remove()
    })
    const sanitized = body.innerHTML.trim() || '<p></p>'
    return convertHTMLToLexical({ editorConfig, html: sanitized, JSDOM })
  } catch {
    return convertHTMLToLexical({ editorConfig, html: plainParagraphs(raw), JSDOM })
  }
}

function simplifyLexicalTree(val: unknown): unknown {
  if (!val || typeof val !== 'object') return val
  if ('root' in (val as Record<string, unknown>)) {
    return convertHTMLToLexical({ editorConfig, html: '<p>Contenido importado.</p>', JSDOM })
  }
  if (Array.isArray(val)) return val.map(simplifyLexicalTree)
  return Object.fromEntries(
    Object.entries(val as Record<string, unknown>).map(([k, v]) => [k, simplifyLexicalTree(v)]),
  )
}

async function upsertDoc(
  collection: CollectionSlug,
  where: Where,
  data: Record<string, unknown>,
): Promise<number> {
  const existing = await payload.find({
    collection,
    where,
    limit: 1,
    depth: 0,
    draft: true,
  })
  try {
    const saved = existing.docs[0]
      ? await payload.update({
          collection,
          id: existing.docs[0].id,
          data: data as never,
          draft: false,
          context: ctx,
        })
      : await payload.create({
          collection,
          data: data as never,
          draft: false,
          context: ctx,
        })
    return saved.id as number
  } catch (err) {
    const fallbackData = simplifyLexicalTree(data) as Record<string, unknown>
    warn(`Retrying ${collection} with simplified richText (${(err as Error).message.slice(0, 140)})`)
    const saved = existing.docs[0]
      ? await payload.update({
          collection,
          id: existing.docs[0].id,
          data: fallbackData as never,
          draft: false,
          context: ctx,
        })
      : await payload.create({
          collection,
          data: fallbackData as never,
          draft: false,
          context: ctx,
        })
    return saved.id as number
  }
}

const provGroup = (p?: Provenance) =>
  p
    ? {
        sourceKey: p.sourceKey,
        wpSite: p.wpSite,
        wpId: p.wpId,
        wpOriginalUrl: p.wpOriginalUrl,
        reglaAplicada: p.reglaAplicada,
      }
    : undefined

type Stamp = { table: string; id: number; created: string; updated: string }
const stamps: Stamp[] = []
const trackStamp = (table: string, id: number, p?: Provenance) => {
  if (p?.createdAt) {
    stamps.push({ table, id, created: p.createdAt, updated: p.updatedAt ?? p.createdAt })
  }
}

/* ================================================================== 1. Taxonomies */

const cursoIds = new Map<string, number>()
for (const c of await readBundle<TargetCursoAcademico[]>('cursos-academicos.json')) {
  const id = await upsertDoc('cursos-academicos', { nombre: { equals: c.nombre } }, c)
  cursoIds.set(c.nombre, id)
}
log(`cursos-academicos: ${cursoIds.size}`)

const etiquetaIds = new Map<string, number>()
for (const t of await readBundle<TargetEtiqueta[]>('etiquetas.json')) {
  const id = await upsertDoc('etiquetas', { slug: { equals: t.slug } }, t)
  etiquetaIds.set(t.slug, id)
}
log(`etiquetas: ${etiquetaIds.size}`)

const familiaIds = new Map<string, number>()
for (const f of await readBundle<TargetFamilia[]>('familias.json')) {
  const imagenPortada = await ensureLocalUpload('media', {
    sourceUrl: f.imagenPortadaUrl,
    label: f.creditoImagenPortada || f.nombre,
  })
  const folleto = await ensureLocalUpload('documentos', {
    sourceUrl: f.folletoPdfUrl,
    label: `Folleto ${f.nombre}`,
    docMeta: { tipo: 'folleto', codigoPermanente: `folleto-${f.slug}` },
  })
  const id = await upsertDoc(
    'familias',
    { slug: { equals: f.slug } },
    {
      nombre: f.nombre,
      slug: f.slug,
      orden: f.orden,
      codigoOficial: f.codigoOficial,
      tokenColor: f.tokenColor,
      color: f.color,
      resumen: f.resumen,
      descripcion: htmlToLexical(f.descripcionHtml),
      imagenPortada: imagenPortada ?? undefined,
      creditoImagenPortada: f.creditoImagenPortada,
      folleto: folleto ?? undefined,
      pruebaEspecifica: f.pruebaEspecificaHtml
        ? { descripcionEjercicios: htmlToLexical(f.pruebaEspecificaHtml) }
        : undefined,
    },
  )
  await payload.update({
    collection: 'familias',
    id,
    locale: 'en',
    data: { nombre: f.nombreEn, resumen: f.resumenEn },
    context: ctx,
  })
  familiaIds.set(f.slug, id)
}
log(`familias: ${familiaIds.size}`)

const deptoIds = new Map<string, number>()
for (const d of await readBundle<TargetDepartamento[]>('departamentos.json')) {
  const id = await upsertDoc(
    'departamentos',
    { slug: { equals: d.slug } },
    {
      nombre: d.nombre,
      slug: d.slug,
      tipo: d.tipo,
      familiaVinculada: d.familiaSlug ? familiaIds.get(d.familiaSlug) : undefined,
      orden: d.orden,
      emailContacto: d.emailContacto,
      descripcion: d.descripcion,
    },
  )
  await payload.update({
    collection: 'departamentos',
    id,
    locale: 'en',
    data: { nombre: d.nombreEn },
    context: ctx,
  })
  deptoIds.set(d.slug, id)
}
log(`departamentos: ${deptoIds.size}`)

/* ================================================================== 2. Personal & Espacios */

const personalIds = new Map<string, number>()
for (const p of await readBundle<TargetPersonal[]>('personal.json')) {
  const id = await upsertDoc(
    'personal',
    { slug: { equals: p.slug } },
    {
      nombre: p.nombre,
      apellidos: p.apellidos,
      slug: p.slug,
      activo: p.activo,
      cuerpoDocente: p.cuerpoDocente,
      especialidadDocente: p.especialidadDocente,
      departamentos: p.departamentoSlugs.map((s) => deptoIds.get(s)).filter(Boolean),
      cargos: p.cargos,
      biografia: htmlToLexical(p.biografiaHtml),
      webPortfolio: p.webPortfolio,
      emailInstitucional: p.emailInstitucional,
      mostrarEmail: p.mostrarEmail ?? false,
      tutorias: p.tutorias ?? [],
      _status: 'published',
    },
  )
  personalIds.set(p.slug, id)
}
if (deptoIds.has('depto-diseno-interiores') && personalIds.has('isabel-plaza')) {
  await payload.update({
    collection: 'departamentos',
    id: deptoIds.get('depto-diseno-interiores')!,
    data: { jefaturaDepartamento: personalIds.get('isabel-plaza') },
    context: ctx,
  })
}
if (deptoIds.has('internacionalizacion') && personalIds.has('juan-manuel-fernandez')) {
  await payload.update({
    collection: 'departamentos',
    id: deptoIds.get('internacionalizacion')!,
    data: { jefaturaDepartamento: personalIds.get('juan-manuel-fernandez') },
    context: ctx,
  })
}
log(`personal: ${personalIds.size}`)

const espacioIds = new Map<string, number>()
for (const e of await readBundle<TargetEspacio[]>('espacios.json')) {
  const id = await upsertDoc(
    'espacios',
    { slug: { equals: e.slug } },
    {
      nombre: e.nombre,
      slug: e.slug,
      tipo: e.tipo,
      codigoAula: e.codigoAula,
      planta: e.planta,
      familias: e.familiaSlugs.map((s) => familiaIds.get(s)).filter(Boolean),
      horarioServicio: e.horarioServicio,
      descripcion: htmlToLexical(e.descripcionHtml),
      equipamiento: e.equipamiento.map((item) => ({ item })),
      origenMigracion: provGroup(e.provenance),
      _status: 'published',
    },
  )
  if (e.nombreEn || e.descripcionEnHtml) {
    await payload.update({
      collection: 'espacios',
      id,
      locale: 'en',
      data: {
        nombre: e.nombreEn || e.nombre,
        ...(e.descripcionEnHtml ? { descripcion: htmlToLexical(e.descripcionEnHtml) } : {}),
      },
      context: ctx,
    })
  }
  espacioIds.set(e.slug, id)
}
log(`espacios: ${espacioIds.size}`)

/* ================================================================== 3. Documentos (Local PDFs & Numbered Forms) */

const docIdBySourceUrl = new Map<string, number>()
const institucionalDocIds: number[] = []
const targetDocumentos = await readBundle<TargetDocumento[]>('documentos.json')

for (const d of targetDocumentos) {
  const id = await ensureLocalUpload('documentos', {
    localPath: d.localPath,
    sourceUrl: d.sourceUrl,
    label: d.titulo,
    docMeta: d,
  })
  if (id) {
    await payload.update({
      collection: 'documentos',
      id,
      data: {
        titulo: d.titulo,
        tipo: d.tipo,
        numeroImpreso: d.numeroImpreso,
        codigoPermanente: d.codigoPermanente,
        cursoAcademico: d.cursoAcademico ? cursoIds.get(d.cursoAcademico) : undefined,
        esVigente: d.esVigente,
        esTablonRgpd: d.esTablonRgpd,
        caducaPublicacionAt: d.caducaPublicacionAt,
        familias: d.familiaSlugs.map((s) => familiaIds.get(s)).filter(Boolean),
        origenMigracion: provGroup(d.provenance),
      },
      context: ctx,
    })
    docIdBySourceUrl.set(d.sourceUrl, id)
    if (d.tipo === 'institucional-centro') institucionalDocIds.push(id)
  }
}
log(`documentos uploaded from local disk: ${docIdBySourceUrl.size}`)

/* ================================================================== 4. Programas Reglados (14 ciclos), Módulos & Guías */

const programaIds = new Map<string, number>()
for (const pr of await readBundle<TargetProgramaReglado[]>('programas-reglados.json')) {
  const inlineImg = pr.heroDisplay.localImagePath
    ? await ensureLocalUpload('media', { localPath: pr.heroDisplay.localImagePath, label: pr.nombre })
    : null
  const featImg = await ensureLocalUpload('media', { sourceUrl: pr.featuredImageUrl, label: pr.nombre })
  const bocmDoc = pr.decretoBocmPdfUrl ? docIdBySourceUrl.get(pr.decretoBocmPdfUrl) : undefined
  const folletoDoc = pr.folletoPdfUrl ? docIdBySourceUrl.get(pr.folletoPdfUrl) : undefined
  const pfcDoc = pr.guiaPfcPdfUrl ? docIdBySourceUrl.get(pr.guiaPfcPdfUrl) : undefined

  const id = await upsertDoc(
    'programas-reglados',
    { slug: { equals: pr.slug } },
    {
      nombre: pr.nombre,
      slug: pr.slug,
      activoEnOferta: true,
      familia: familiaIds.get(pr.familiaSlug)!,
      tipoEstudio: pr.tipoEstudio,
      plan: pr.plan,
      regimenNormativo: pr.regimenNormativo,
      titulacionOficial: pr.titulacionOficial,
      duracionTexto: pr.duracionTexto,
      duracionHoras: pr.duracionHoras,
      cursosLectivos: pr.cursosLectivos,
      ectsTotales: pr.plan === 'LOE' ? pr.ectsTotales : null,
      turnos: pr.turnos,
      turnoEtiqueta: pr.turnoEtiqueta,
      turnoTexto: pr.turnoTexto,
      culminacion: pr.culminacion,
      heroDisplay: {
        lineaPrincipal: pr.heroDisplay.lineaPrincipal,
        palabraCraft: pr.heroDisplay.palabraCraft,
        imagenInline: inlineImg ?? undefined,
      },
      queSeAprende: pr.queSeAprende,
      introPlanEstudios: pr.introPlanEstudios,
      resumen: pr.resumen,
      imagen: featImg ?? inlineImg ?? undefined,
      descripcion: htmlToLexical(pr.descripcionHtml),
      salidasProfesionales: pr.salidasProfesionales,
      decretoBocm: bocmDoc,
      folleto: folletoDoc,
      guiaPfc: pfcDoc,
      origenMigracion: provGroup(pr.provenance),
      _status: 'published',
    },
  )
  if (pr.nombreEn || pr.descripcionEnHtml) {
    await payload.update({
      collection: 'programas-reglados',
      id,
      locale: 'en',
      data: {
        nombre: pr.nombreEn || pr.nombre,
        ...(pr.descripcionEnHtml ? { descripcion: htmlToLexical(pr.descripcionEnHtml) } : {}),
      },
      context: ctx,
    })
  }
  programaIds.set(pr.slug, id)
  trackStamp('prog_reg', id, pr.provenance)
}
log(`programas-reglados: ${programaIds.size}`)

// Backfill program links on uploaded documents where applicable
for (const d of targetDocumentos) {
  const docId = docIdBySourceUrl.get(d.sourceUrl)
  if (!docId || !d.programaSlugs.length) continue
  const progLinks = d.programaSlugs.map((s) => programaIds.get(s)).filter(Boolean)
  if (progLinks.length) {
    await payload.update({
      collection: 'documentos',
      id: docId,
      data: { programas: progLinks as number[] },
      context: ctx,
    })
  }
}

const moduloIds = new Map<string, number>()
for (const m of await readBundle<TargetModulo[]>('modulos.json')) {
  const id = await upsertDoc(
    'modulos',
    { 'origenMigracion.sourceKey': { equals: m.provenance.sourceKey } },
    {
      nombre: m.nombre,
      slug: m.slug,
      programa: programaIds.get(m.programaSlug)!,
      departamento: deptoIds.get(m.departamentoSlug),
      curso: m.curso,
      horasSemanales: m.horasSemanales,
      horasTotales: m.horasTotales,
      ects: m.ects,
      caracter: m.caracter,
      esModuloPrincipalLead: m.esModuloPrincipalLead,
      fueraDeMosaicoSemanal: m.fueraDeMosaicoSemanal,
      orden: m.orden,
      descripcionErasmus: m.descripcionErasmus,
      origenMigracion: provGroup(m.provenance),
    },
  )
  await payload.update({
    collection: 'modulos',
    id,
    locale: 'en',
    data: { nombre: m.nombreEn || m.nombre, descripcionErasmus: m.descripcionErasmusEn },
    context: ctx,
  })
  moduloIds.set(m.key, id)
}
log(`modulos: ${moduloIds.size}`)

let guiasCount = 0
for (const g of await readBundle<TargetGuiaDocente[]>('guias-docentes.json')) {
  const modId = moduloIds.get(g.moduloKey)
  const cursoId = cursoIds.get(g.cursoAcademico)
  if (!modId || !cursoId) continue
  await upsertDoc(
    'guias-docentes',
    { and: [{ modulo: { equals: modId } }, { cursoAcademico: { equals: cursoId } }] },
    {
      modulo: modId,
      cursoAcademico: cursoId,
      estadoFlujo: g.estadoFlujo,
      docentesAsignados: g.docentesSlugs
        .map((d) => ({ docente: personalIds.get(d.slug)!, gruposTexto: d.gruposTexto }))
        .filter((d) => Boolean(d.docente)),
      presentacion: htmlToLexical(g.presentacionHtml),
      resumenInglesErasmus: g.resumenInglesErasmus,
      unidadesDidacticas: g.unidades.map((u) => ({
        numero: u.numero,
        titulo: u.titulo,
        temporalizacion: u.temporalizacion,
        contenidosYActividades: htmlToLexical(u.contenidosHtml),
      })),
      metodologia: htmlToLexical(g.metodologiaHtml),
      instrumentosOrdinaria: g.instrumentosOrdinaria,
      condicionesPerdidaContinua: g.condicionesPerdidaContinua,
      evaluacionExtraordinaria: htmlToLexical(g.evaluacionExtraordinariaHtml),
      materialesYSoftware: htmlToLexical(g.materialesHtml),
      bibliografia: g.bibliografia,
      _status: g.estadoFlujo === 'validada-jefatura-publicada' ? 'published' : 'draft',
    },
  )
  guiasCount++
}
log(`guias-docentes: ${guiasCount}`)

/* ================================================================== 5. Horarios & Calendario */

let horariosCount = 0
for (const h of await readBundle<TargetGrupoHorario[]>('grupos-horarios.json')) {
  const progId = programaIds.get(h.programaSlug)
  const cursoId = cursoIds.get(h.cursoAcademico)
  if (!progId || !cursoId) continue
  await upsertDoc(
    'grupos-horarios',
    {
      and: [
        { cursoAcademico: { equals: cursoId } },
        { programa: { equals: progId } },
        { curso: { equals: h.curso } },
        { letraGrupo: { equals: h.letraGrupo } },
      ],
    },
    {
      cursoAcademico: cursoId,
      programa: progId,
      curso: h.curso,
      letraGrupo: h.letraGrupo,
      turno: h.turno,
      tutor: h.tutorSlug ? personalIds.get(h.tutorSlug) : undefined,
      aulaReferencia: h.aulaReferencia,
      estadoPublicacion: h.estadoPublicacion,
      enlaceExternoLegacy: h.enlaceExternoLegacy,
      celdas: h.celdas,
      origenMigracion: provGroup(h.provenance),
      _status: 'published',
    },
  )
  horariosCount++
}
log(`grupos-horarios: ${horariosCount}`)

let hitosCount = 0
for (const hi of await readBundle<TargetHitoCalendario[]>('hitos-calendario.json')) {
  await upsertDoc(
    'hitos-calendario',
    { 'origenMigracion.sourceKey': { equals: hi.provenance.sourceKey } },
    {
      titulo: hi.titulo,
      cursoAcademico: cursoIds.get(hi.cursoAcademico)!,
      categoriaHito: hi.categoriaHito,
      alcanceRegimen: hi.alcanceRegimen,
      fechaInicio: hi.fechaInicio,
      fechaFin: hi.fechaFin,
      ventanaReclamaciones: hi.ventanaReclamaciones,
      descripcion: htmlToLexical(hi.descripcionHtml),
      origenMigracion: provGroup(hi.provenance),
    },
  )
  hitosCount++
}
log(`hitos-calendario: ${hitosCount}`)

/* ================================================================== 6. Secretaría: Trámites (/acceso-y-tramites) & Tablón (/tablon) */

const tramiteIds = new Map<string, number>()
const targetTramites = await readBundle<TargetTramite[]>('tramites.json')

for (const tr of targetTramites) {
  const id = await upsertDoc(
    'tramites',
    { slug: { equals: tr.slug } },
    {
      titulo: tr.titulo,
      slug: tr.slug,
      momentoCurso: tr.momentoCurso,
      regimenAplicable: tr.regimenAplicable,
      orden: tr.orden,
      resumen: tr.resumen,
      paraQuien: tr.paraQuien,
      datosClave: tr.datosClave,
      aviso: tr.aviso,
      extractoIngles: tr.extractoIngles,
      casuisticas: tr.casuisticas.map((c) => ({
        titulo: c.titulo,
        instrucciones: htmlToLexical(c.instruccionesHtml),
        impresosCaso: c.impresosUrls.map((u) => docIdBySourceUrl.get(u)).filter(Boolean),
      })),
      plazos: tr.plazos,
      requisitos: tr.requisitosHtml ? htmlToLexical(tr.requisitosHtml) : undefined,
      costes: tr.costes
        ? {
            conceptos: tr.costes.conceptos,
            formaPago: tr.costes.formaPago,
            bonificaciones: tr.costes.bonificacionesHtml
              ? htmlToLexical(tr.costes.bonificacionesHtml)
              : undefined,
          }
        : undefined,
      impresos: tr.impresosUrls.map((u) => docIdBySourceUrl.get(u)).filter(Boolean),
      documentacionPresentar: tr.documentacionPresentar.map((documentoTexto) => ({ documentoTexto })),
      comoPresentarlo: {
        canalPrincipal: tr.comoPresentarlo.canalPrincipal,
        emailDestino: tr.comoPresentarlo.emailDestino,
        asuntoCorreo: tr.comoPresentarlo.asuntoCorreo,
        canalAlternativoTexto: tr.comoPresentarlo.canalAlternativoTexto,
        enlaceExterno: tr.comoPresentarlo.enlaceExterno,
        instrucciones: htmlToLexical(tr.comoPresentarlo.instruccionesHtml),
      },
      quePasaDespues: tr.quePasaDespuesHtml ? htmlToLexical(tr.quePasaDespuesHtml) : undefined,
      normativaTexto: tr.normativaTexto,
      normativa: tr.normativaUrls.map((u) => docIdBySourceUrl.get(u)).filter(Boolean),
      origenMigracion: provGroup(tr.provenance),
      _status: 'published',
    },
  )
  tramiteIds.set(tr.slug, id)
  trackStamp('tramites', id, tr.provenance)
}

// Second pass: cross-link related procedures (`09 — Trámites relacionados`)
for (const tr of targetTramites) {
  const id = tramiteIds.get(tr.slug)
  const relIds = tr.tramitesRelacionadosSlugs.map((s) => tramiteIds.get(s)).filter(Boolean)
  if (id && relIds.length) {
    await payload.update({
      collection: 'tramites',
      id,
      data: { tramitesRelacionados: relIds as number[] },
      draft: false,
      context: ctx,
    })
  }
}
log(`tramites: ${tramiteIds.size}`)

const avisoIds: number[] = []
for (const av of await readBundle<TargetAviso[]>('avisos.json')) {
  const id = await upsertDoc(
    'avisos',
    { slug: { equals: av.slug } },
    {
      titulo: av.titulo,
      slug: av.slug,
      tipo: av.tipo,
      cursoDirigido: av.cursoDirigido,
      todosLosCiclos: av.todosLosCiclos,
      tokenColor: av.tokenColor,
      cursoAcademico: cursoIds.get(av.cursoAcademico),
      tramiteRelacionado: av.tramiteRelacionadoSlug ? tramiteIds.get(av.tramiteRelacionadoSlug) : undefined,
      nota: av.nota,
      resumen: av.resumen,
      contenido: htmlToLexical(av.contenidoHtml),
      tituloAdjuntos: av.tituloAdjuntos,
      familias: av.familiaSlugs.map((s) => familiaIds.get(s)).filter(Boolean),
      programas: av.programaSlugs.map((s) => programaIds.get(s)).filter(Boolean),
      enlacesRelacionados: av.enlacesRelacionados,
      destacado: av.destacado,
      publishedAt: av.publishedAt,
      caducaAt: av.caducaAt,
      origenMigracion: provGroup(av.provenance),
      _status: 'published',
    },
  )
  avisoIds.push(id)
  trackStamp('avisos', id, av.provenance)
}
log(`avisos (Tablón): ${avisoIds.length}`)

/* ================================================================== 7. Talento & Internacional: Partners & Proyectos */

const partnerIds = new Map<string, number>()
for (const pt of await readBundle<TargetPartner[]>('partners.json')) {
  const id = await upsertDoc(
    'partners',
    { slug: { equals: pt.slug } },
    {
      nombre: pt.nombre,
      slug: pt.slug,
      pais: pt.pais,
      ciudad: pt.ciudad,
      web: pt.web,
      familias: pt.familiaSlugs.map((s) => familiaIds.get(s)).filter(Boolean),
      activo: pt.activo,
      origenMigracion: provGroup(pt.provenance),
    },
  )
  partnerIds.set(pt.slug, id)
}
log(`partners: ${partnerIds.size}`)

const proyectoIds: number[] = []
for (const py of await readBundle<TargetProyecto[]>('proyectos.json')) {
  const progId = programaIds.get(py.programaSlug)
  if (!progId) continue
  const img = await ensureLocalUpload('media', {
    localPath: py.localImagePath,
    sourceUrl: py.imagenPrincipalUrl,
    label: py.titulo,
  })
  const id = await upsertDoc(
    'proyectos',
    { slug: { equals: py.slug } },
    {
      titulo: py.titulo,
      slug: py.slug,
      tipoProyecto: py.tipoProyecto,
      programa: progId,
      cursoAcademico: cursoIds.get(py.cursoAcademico),
      salidaProfesionalClave: py.salidaProfesionalClave,
      creditosTexto: py.creditosTexto,
      fotografo: py.fotografo,
      autores: py.autores,
      resumen: py.resumen,
      descripcion: htmlToLexical(py.descripcionHtml),
      imagenPrincipal: img ?? undefined,
      orientacionImagen: py.orientacionImagen,
      etiquetas: py.etiquetaSlugs.map((s) => etiquetaIds.get(s)).filter(Boolean),
      publishedAt: py.publishedAt,
      destacado: py.destacado,
      consentimientoRegistrado: py.consentimientoRegistrado,
      origenMigracion: provGroup(py.provenance),
      _status: 'published',
    },
  )
  proyectoIds.push(id)
  trackStamp('proyectos', id, py.provenance)
}
log(`proyectos (estudiantes): ${proyectoIds.length}`)

/* ================================================================== 8. Cultura y Actualidad (/actualidad), Publicaciones & Cursos Cortos */

const actualidadIds: number[] = []
const actualidadConImagenIds: number[] = []

for (const ac of await readBundle<TargetActualidad[]>('actualidad.json')) {
  const img = await ensureLocalUpload('media', { sourceUrl: ac.imagenUrl, label: ac.titulo })
  const id = await upsertDoc(
    'actualidad',
    { slug: { equals: ac.slug } },
    {
      titulo: ac.titulo,
      slug: ac.slug,
      tipo: ac.tipo,
      etiquetaTipo: ac.etiquetaTipo,
      ambito: ac.ambito,
      extracto: ac.extracto,
      imagen: img ?? undefined,
      contenido: htmlToLexical(ac.contenidoHtml),
      video: ac.video ? { url: ac.video.url, pie: ac.video.pie } : undefined,
      enlaceExterno: ac.enlaceExterno ? { url: ac.enlaceExterno.url, texto: ac.enlaceExterno.texto } : undefined,
      datosActividad: ac.datosActividad
        ? {
            fechaInicio: ac.datosActividad.fechaInicio,
            fechaFin: ac.datosActividad.fechaFin,
            horarioTexto: ac.datosActividad.horarioTexto,
            lugar: ac.datosActividad.lugar,
            espacioEscuela: ac.datosActividad.espacioSlug
              ? espacioIds.get(ac.datosActividad.espacioSlug)
              : undefined,
          }
        : undefined,
      datosPremioConvocatoria: ac.datosPremioConvocatoria
        ? {
            certamen: ac.datosPremioConvocatoria.certamen,
            anio: ac.datosPremioConvocatoria.anio,
            fechaLimite: ac.datosPremioConvocatoria.fechaLimite,
            premiados: ac.datosPremioConvocatoria.premiados ?? [],
          }
        : undefined,
      cursoAcademico: cursoIds.get(ac.cursoAcademico),
      tokenColor: ac.tokenColor,
      familias: ac.familiaSlugs.map((s) => familiaIds.get(s)).filter(Boolean),
      programas: ac.programaSlugs.map((s) => programaIds.get(s)).filter(Boolean),
      partnerRelacionado: ac.partnerSlug ? partnerIds.get(ac.partnerSlug) : undefined,
      etiquetas: ac.etiquetaSlugs.map((s) => etiquetaIds.get(s)).filter(Boolean),
      destacadoPortada: ac.destacadoPortada,
      publishedAt: ac.publishedAt,
      origenMigracion: provGroup(ac.provenance),
      _status: 'published',
    },
  )
  actualidadIds.push(id)
  if (img) actualidadConImagenIds.push(id)
  trackStamp('actualidad', id, ac.provenance)
}
log(`actualidad (4 tipos): ${actualidadIds.length}`)

for (const pub of await readBundle<TargetPublicacion[]>('publicaciones.json')) {
  const portada = await ensureLocalUpload('media', { sourceUrl: pub.portadaUrl, label: pub.titulo })
  await upsertDoc(
    'publicaciones',
    { slug: { equals: pub.slug } },
    {
      titulo: pub.titulo,
      slug: pub.slug,
      coleccionEditorial: pub.coleccionEditorial,
      numeroEdicion: pub.numeroEdicion,
      fechaPublicacion: pub.fechaPublicacion,
      urlExterna: pub.urlExterna,
      portada: portada ?? undefined,
      sumario: htmlToLexical(pub.sumarioHtml),
      origenMigracion: provGroup(pub.provenance),
      _status: 'published',
    },
  )
}

for (const cc of await readBundle<TargetCursoCorto[]>('cursos-cortos.json')) {
  await upsertDoc(
    'cursos-cortos',
    { slug: { equals: cc.slug } },
    {
      titulo: cc.titulo,
      slug: cc.slug,
      modalidadCurso: cc.modalidadCurso,
      cursoAcademico: cursoIds.get(cc.cursoAcademico),
      estadoInscripcion: cc.estadoInscripcion,
      fechaInicio: cc.fechaInicio,
      familias: cc.familiaSlugs.map((s) => familiaIds.get(s)).filter(Boolean),
      resumen: cc.resumen,
      contenido: htmlToLexical(cc.contenidoHtml),
      origenMigracion: provGroup(cc.provenance),
      _status: 'published',
    },
  )
}

/* ================================================================== 9. Institución: Historia (/escuela#historia) & Pages */

const historiaMediaIds: (number | null)[] = []
for (const ch of await readBundle<TargetCapituloHistoria[]>('capitulos-historia.json')) {
  const img = await ensureLocalUpload('media', { sourceUrl: ch.imagenDestacadaUrl, label: ch.titulo })
  historiaMediaIds.push(img)
  const id = await upsertDoc(
    'capitulos-historia',
    { slug: { equals: ch.slug } },
    {
      orden: ch.orden,
      anioEtiqueta: ch.anioEtiqueta,
      capituloEtiqueta: ch.capituloEtiqueta,
      titulo: ch.titulo,
      slug: ch.slug,
      placaCalle: ch.placaCalle,
      tokenColorEpoca: ch.tokenColorEpoca,
      palabraRedaction: ch.palabraRedaction,
      periodo: ch.periodo,
      imagenDestacada: img ?? undefined,
      pieImagen: ch.pieImagen,
      resumen: ch.resumen,
      contenido: htmlToLexical(ch.contenidoHtml),
      origenMigracion: provGroup(ch.provenance),
      _status: 'published',
    },
  )
  if (ch.tituloEn || ch.contenidoEnHtml) {
    const anioEn =
      ch.anioEtiqueta === 'Hoy'
        ? 'Today'
        : ch.anioEtiqueta === 'Posguerra'
          ? 'Post-war'
          : ch.anioEtiqueta
    await payload.update({
      collection: 'capitulos-historia',
      id,
      locale: 'en',
      data: {
        anioEtiqueta: anioEn,
        titulo: ch.tituloEn || ch.titulo,
        ...(ch.contenidoEnHtml ? { contenido: htmlToLexical(ch.contenidoEnHtml) } : {}),
      },
      context: ctx,
    })
  }
  trackStamp('cap_hist', id, ch.provenance)
}
log(`capitulos-historia (/escuela#historia): ${historiaMediaIds.length}`)

const pageIds = new Map<string, number>()
const targetPages = await readBundle<TargetPage[]>('pages.json')
for (const pass of [targetPages.filter((p) => !p.parentSlug), targetPages.filter((p) => Boolean(p.parentSlug))]) {
  for (const pg of pass) {
    const parentId = pg.parentSlug ? (pageIds.get(pg.parentSlug) ?? null) : null
    const id = await upsertDoc(
      'pages',
      {
        and: [
          { slug: { equals: pg.slug } },
          parentId ? { parent: { equals: parentId } } : { parent: { exists: false } },
        ],
      },
      {
        titulo: pg.titulo,
        slug: pg.slug,
        seccionMenu: pg.seccionMenu,
        entradilla: pg.entradilla,
        parent: parentId,
        layout: [{ blockType: 'textoRico', contenido: htmlToLexical(pg.contenidoHtml) }],
        bloqueCierre: { variante: pg.bloqueCierreVariante || 'secretaria' },
        origenMigracion: provGroup(pg.provenance),
        _status: 'published',
      },
    )
    if (pg.tituloEn || pg.contenidoEnHtml) {
      await payload.update({
        collection: 'pages',
        id,
        locale: 'en',
        data: {
          titulo: pg.tituloEn || pg.titulo,
          ...(pg.contenidoEnHtml
            ? { layout: [{ blockType: 'textoRico', contenido: htmlToLexical(pg.contenidoEnHtml) }] }
            : {}),
        },
        context: ctx,
      })
    }
    pageIds.set(pg.slug, id)
    trackStamp('pages', id, pg.provenance)
  }
}
log(`pages (institucionales IA v1.5): ${pageIds.size}`)

/* ================================================================== 10. Redirects (308) */

let redirectsCount = 0
for (const r of redirects) {
  await upsertDoc(
    'redirects',
    { from: { equals: r.from } },
    { from: r.from, to: { type: 'custom', url: r.to } },
  )
  redirectsCount++
}
log(`redirects: ${redirectsCount}`)

/* ================================================================== 11. Globals (IA v1.5: Header, Footer, Escuela, Portada, Ajustes, Horaria) */

const extLink = (label: string, url: string) => ({ label, tipo: 'externo' as const, url })

await payload.updateGlobal({
  slug: 'estructura-horaria',
  data: {
    mostrarProfesorPorDefecto: false,
    tramosManana: DEFAULT_TRAMOS_MANANA,
    tramosTarde: DEFAULT_TRAMOS_TARDE,
  },
  context: ctx,
})

await payload.updateGlobal({
  slug: 'ajustes',
  data: {
    cursoVigente: cursoIds.get('2026-27'),
    horarioSecretaria: 'Lunes a viernes, de 08:15 a 21:15 h',
    serviciosDigitales: {
      robleRaicesUrl: 'https://raices.madrid.org/',
      aulaVirtualUrl: 'https://aulavirtual36.educa.madrid.org/ea.numerodiez.madrid/',
    },
    emails: {
      secretaria: 'escuela@artediez.es',
      jefatura: 'jefaturadeestudios@artediez.es',
      erasmus: 'erasmus@artediez.es',
    },
    bloqueCierreDefecto: [
      extLink('Requisitos de acceso', '/acceso-y-tramites/requisitos-de-acceso'),
      extLink('Solicitar admisión', '/acceso-y-tramites/solicitar-admision'),
      extLink('Prueba específica', '/acceso-y-tramites/prueba-especifica'),
      extLink('Tasas y precios públicos', '/acceso-y-tramites/tasas-y-precios-publicos'),
    ],
  },
  context: ctx,
})

await payload.updateGlobal({
  slug: 'header',
  data: {
    archiveUrl: 'https://archive.artediez.es/',
    archiveActivo: false,
    inglesActivo: false,
    aulaVirtualUrl: 'https://aulavirtual36.educa.madrid.org/ea.numerodiez.madrid/',
    nav: [
      {
        label: 'Estudios',
        url: '/estudios',
        subtitulo: 'Cinco familias, catorce ciclos',
        tokenColor: 'orange',
        children: [
          extLink('Comunicación gráfica y audiovisual', '/estudios?familia=comunicacion-grafica'),
          extLink('Artes del libro', '/estudios?familia=artes-del-libro'),
          extLink('Diseño de producto', '/estudios?familia=diseno-producto'),
          extLink('Diseño de interiores', '/estudios?familia=diseno-interiores'),
          extLink('Diseño de moda', '/estudios?familia=diseno-moda'),
          extLink('Todos los estudios (14 ciclos)', '/estudios'),
        ],
      },
      {
        label: 'Acceso y trámites',
        url: '/acceso-y-tramites',
        subtitulo: 'Cómo entrar y gestiones de Secretaría',
        tokenColor: 'sand',
        children: [
          extLink('Requisitos de acceso', '/acceso-y-tramites/requisitos-de-acceso'),
          extLink('Solicitar admisión', '/acceso-y-tramites/solicitar-admision'),
          extLink('Prueba específica', '/acceso-y-tramites/prueba-especifica'),
          extLink('Matrícula', '/acceso-y-tramites/matricula'),
          extLink('Tasas y precios públicos', '/acceso-y-tramites/tasas-y-precios-publicos'),
          extLink('Convalidaciones y exenciones', '/acceso-y-tramites/convalidaciones-y-exenciones'),
          extLink('Becas y ayudas', '/acceso-y-tramites/becas-y-ayudas'),
          extLink('Certificados', '/acceso-y-tramites/certificados'),
          extLink('Solicitar el título', '/acceso-y-tramites/solicitar-titulo'),
        ],
      },
      {
        label: 'Estudiantes',
        url: '/estudiantes',
        subtitulo: 'Día a día en la escuela',
        tokenColor: 'sky',
        children: [
          extLink('Tablón', '/tablon'),
          extLink('Horarios', '/estudiantes/horarios'),
          extLink('Calendario académico', '/estudiantes/calendario'),
          extLink('Proyecto final', '/estudiantes/proyecto-final'),
          extLink('Prácticas', '/estudiantes/practicas'),
          extLink('Bolsa de empleo', '/estudiantes/bolsa-de-empleo'),
          extLink('Biblioteca', '/estudiantes/biblioteca'),
          extLink('Servicios digitales (Roble, Raíces, Aula Virtual)', '/estudiantes/servicios-digitales'),
        ],
      },
      {
        label: 'Proyectos',
        url: '/proyectos',
        subtitulo: 'Trabajos de estudiantes',
        tokenColor: 'garnet',
        esProvisionalArchive: true,
        children: [extLink('Trabajos de estudiantes', '/proyectos')],
      },
      {
        label: 'Actualidad',
        url: '/actualidad',
        subtitulo: 'Lo que pasa en la escuela',
        tokenColor: 'orange',
        children: [
          extLink('Todo', '/actualidad'),
          extLink('Noticias', '/actualidad?tipo=noticias'),
          extLink('Actividades', '/actualidad?tipo=actividades'),
          extLink('Exposiciones', '/actualidad?tipo=exposiciones'),
          extLink('Convocatorias y premios', '/actualidad?tipo=convocatorias-y-premios'),
        ],
      },
      {
        label: 'Escuela',
        url: '/escuela',
        subtitulo: 'Quiénes somos, desde 1871',
        tokenColor: 'sand',
        children: [
          extLink('Quiénes somos e historia', '/escuela'),
          extLink('Instalaciones y talleres', '/escuela/instalaciones-y-talleres'),
          extLink('Equipo y departamentos', '/escuela/equipo-y-departamentos'),
          extLink('Documentos y transparencia', '/escuela/transparencia'),
          extLink('Contacto y cómo llegar', '/escuela/contacto'),
        ],
      },
      {
        label: 'Internacional',
        url: '/internacional',
        subtitulo: 'Erasmus+ y movilidad',
        tokenColor: 'mauve',
        children: [
          extLink('Erasmus+', '/internacional/erasmus'),
          extLink('Movilidad de estudiantes', '/internacional/movilidad-estudiantes'),
          extLink('Movilidad de profesorado', '/internacional/movilidad-profesorado'),
          extLink('Incoming students', '/internacional/incoming-students'),
          extLink('Centros asociados', '/internacional/centros-asociados'),
          extLink('Preguntas frecuentes', '/internacional/faq'),
        ],
      },
    ],
  },
  context: ctx,
})

await payload.updateGlobal({
  slug: 'footer',
  data: {
    direccion: 'Av. de la Ciudad de Barcelona, 25\n28007 Madrid',
    mapaUrl: 'https://www.google.com/maps/search/?api=1&query=Escuela+de+Arte+n%C2%BA+10+Madrid',
    telefonos: [{ numero: '915 512 645' }, { numero: '915 012 241' }],
    emailContacto: 'escuela@artediez.es',
    horarioCentro: 'Lunes a viernes, 08:15 a 21:15 h',
    redes: [
      { red: 'instagram', url: 'https://www.instagram.com/artediez/' },
      { red: 'youtube', url: 'https://www.youtube.com/user/artediez' },
      { red: 'facebook', url: 'https://www.facebook.com/escuelaartediez' },
    ],
    columnas: [
      {
        titulo: 'Estudios',
        url: '/estudios',
        enlaces: [
          extLink('Comunicación gráfica y audiovisual', '/estudios?familia=comunicacion-grafica'),
          extLink('Artes del libro', '/estudios?familia=artes-del-libro'),
          extLink('Diseño de producto', '/estudios?familia=diseno-producto'),
          extLink('Diseño de interiores', '/estudios?familia=diseno-interiores'),
          extLink('Diseño de moda', '/estudios?familia=diseno-moda'),
          extLink('Proyectos', '/proyectos'),
        ],
      },
      {
        titulo: 'Acceso y trámites',
        url: '/acceso-y-tramites',
        enlaces: [
          extLink('Requisitos de acceso', '/acceso-y-tramites/requisitos-de-acceso'),
          extLink('Solicitar admisión', '/acceso-y-tramites/solicitar-admision'),
          extLink('Prueba específica', '/acceso-y-tramites/prueba-especifica'),
          extLink('Matrícula', '/acceso-y-tramites/matricula'),
          extLink('Convalidaciones y exenciones', '/acceso-y-tramites/convalidaciones-y-exenciones'),
          extLink('Becas y ayudas', '/acceso-y-tramites/becas-y-ayudas'),
          extLink('Certificados y títulos', '/acceso-y-tramites/certificados'),
        ],
      },
      {
        titulo: 'Estudiantes',
        url: '/estudiantes',
        enlaces: [
          extLink('Tablón', '/tablon'),
          extLink('Horarios', '/estudiantes/horarios'),
          extLink('Calendario académico', '/estudiantes/calendario'),
          extLink('Proyecto final', '/estudiantes/proyecto-final'),
          extLink('Prácticas', '/estudiantes/practicas'),
          extLink('Bolsa de empleo', '/estudiantes/bolsa-de-empleo'),
          extLink('Biblioteca', '/estudiantes/biblioteca'),
        ],
      },
      {
        titulo: 'Actualidad',
        url: '/actualidad',
        enlaces: [
          extLink('Noticias', '/actualidad?tipo=noticias'),
          extLink('Actividades', '/actualidad?tipo=actividades'),
          extLink('Exposiciones', '/actualidad?tipo=exposiciones'),
          extLink('Convocatorias y premios', '/actualidad?tipo=convocatorias-y-premios'),
        ],
      },
      {
        titulo: 'Escuela',
        url: '/escuela',
        enlaces: [
          extLink('Historia', '/escuela#historia'),
          extLink('Instalaciones y talleres', '/escuela/instalaciones-y-talleres'),
          extLink('Equipo y departamentos', '/escuela/equipo-y-departamentos'),
          extLink('Documentos y transparencia', '/escuela/transparencia'),
          extLink('Contacto', '/escuela/contacto'),
        ],
      },
      {
        titulo: 'Internacional',
        url: '/internacional',
        enlaces: [
          extLink('Erasmus+', '/internacional/erasmus'),
          extLink('Movilidad de estudiantes', '/internacional/movilidad-estudiantes'),
          extLink('Movilidad de profesorado', '/internacional/movilidad-profesorado'),
          extLink('Incoming students', '/internacional/incoming-students'),
          extLink('Centros asociados', '/internacional/centros-asociados'),
        ],
      },
    ],
    enlacesPieLegal: [
      extLink('Empresas', '/empresas'),
      extLink('Aviso legal', '/aviso-legal'),
      extLink('Privacidad y cookies', '/privacidad-y-cookies'),
      extLink('Accesibilidad', '/accesibilidad'),
      extLink('Plan regional contra las drogas', '/plan-regional-contra-las-drogas'),
    ],
  },
  context: ctx,
})

const datosInstitucionalesTres = [
  { etiqueta: 'Titularidad', valor: 'Centro público de la Comunidad de Madrid' },
  { etiqueta: 'Espacio europeo', valor: 'Enseñanzas encuadradas en el EEES' },
  { etiqueta: 'Erasmus+', valor: 'Titular de la Erasmus Charter for Higher Education' },
]

await payload.updateGlobal({
  slug: 'escuela',
  data: {
    fraseApertura:
      'La Escuela Artediez es un centro público en Madrid donde se enseñan Artes Plásticas y Diseño desde 1871.',
    fotosApertura: [
      { anio: '1872', leyenda: 'Archivo · La Ilustración de Madrid, 1872', imagen: historiaMediaIds[0] ?? undefined },
      { anio: '1907', leyenda: 'Archivo · Real Decreto de creación, 1907', imagen: historiaMediaIds[2] ?? undefined },
      { anio: '1918', leyenda: 'Archivo · Clases de taller, 1918', imagen: historiaMediaIds[3] ?? undefined },
      { anio: 'hoy', leyenda: 'Av. de la Ciudad de Barcelona, 25', imagen: historiaMediaIds[8] ?? undefined },
    ],
    datosInstitucionales: datosInstitucionalesTres,
    documentosInstitucionales: institucionalDocIds.slice(0, 12),
  },
  context: ctx,
})

const topActualidad = (actualidadConImagenIds.length >= 6 ? actualidadConImagenIds : actualidadIds).slice(0, 6)

await payload.updateGlobal({
  slug: 'portada',
  data: {
    hero: {
      linea1: 'Aquí se aprende',
      linea2: 'el oficio de diseñar',
      anioOrigen: '1907',
    },
    video: { mp4Url: '/video/artediez.mp4', youtubeId: 'mxXMr9ep6Vg' },
    manifiesto:
      'La Escuela Artediez es un centro público en Madrid donde se enseñan Artes Plásticas y Diseño: comunicación gráfica y audiovisual, artes del libro, diseño de producto, de interiores y de moda.',
    datosClave: datosInstitucionalesTres,
    tablonDestacados: avisoIds.slice(0, 6).map((value) => ({ relationTo: 'avisos' as const, value })),
    dockUltimasNoticias: [
      ...avisoIds.slice(0, 2).map((value) => ({ relationTo: 'avisos' as const, value })),
      ...topActualidad.slice(0, 1).map((value) => ({ relationTo: 'actualidad' as const, value })),
    ],
    actualidadDestacada: topActualidad.map((value) => ({ relationTo: 'actualidad' as const, value })),
  },
  context: ctx,
})

/* ================================================================== 12. Seeded Role Users for /admin Testing */

const seedPassword = process.env.SEED_ADMIN_PASSWORD || 'cambia-esto-ya'
const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@artediez.local'

const TEST_USERS: {
  email: string
  nombre: string
  roles: ('admin' | 'jefatura' | 'secretaria' | 'editor' | 'jefe-departamento' | 'docente')[]
  departamentos?: number[]
  perfilPersonal?: number
}[] = [
  { email: adminEmail, nombre: 'Administración General', roles: ['admin'] },
  {
    email: 'secretaria@artediez.local',
    nombre: 'Secretaría Académica (Demo)',
    roles: ['secretaria'],
  },
  {
    email: 'jefatura@artediez.local',
    nombre: 'Jefatura de Estudios (Demo)',
    roles: ['jefatura'],
    perfilPersonal: personalIds.get('direccion-artediez'),
  },
  {
    email: 'editor@artediez.local',
    nombre: 'Comunicación y Actualidad (Demo)',
    roles: ['editor'],
  },
  {
    email: 'jefe.producto@artediez.local',
    nombre: 'Jefatura Depto. Diseño de producto (Demo)',
    roles: ['jefe-departamento'],
    departamentos: deptoIds.get('depto-diseno-producto') ? [deptoIds.get('depto-diseno-producto')!] : [],
  },
  {
    email: 'docente.demo@artediez.local',
    nombre: 'Laura Martín · Profesorado Gráfica (Demo)',
    roles: ['docente'],
    departamentos: deptoIds.get('depto-comunicacion-grafica')
      ? [deptoIds.get('depto-comunicacion-grafica')!]
      : [],
    perfilPersonal: personalIds.get('docente-demo-grafica'),
  },
]

for (const u of TEST_USERS) {
  const found = await payload.find({
    collection: 'users',
    where: { email: { equals: u.email } },
    limit: 1,
    depth: 0,
  })
  if (found.docs[0]) {
    await payload.update({
      collection: 'users',
      id: found.docs[0].id,
      data: {
        nombre: u.nombre,
        roles: u.roles,
        departamentos: u.departamentos ?? [],
        perfilPersonal: u.perfilPersonal ?? null,
      },
      context: ctx,
    })
  } else {
    await payload.create({
      collection: 'users',
      data: {
        email: u.email,
        password: seedPassword,
        nombre: u.nombre,
        roles: u.roles,
        departamentos: u.departamentos ?? [],
        perfilPersonal: u.perfilPersonal ?? null,
      },
      context: ctx,
    })
  }
}
log(`Seeded ${TEST_USERS.length} RBAC test accounts (password from SEED_ADMIN_PASSWORD in .env)`)

/* ================================================================== 13. Preserve original WordPress timestamps */

const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<unknown> } }).drizzle
const byTable = new Map<string, Stamp[]>()
for (const s of stamps) {
  byTable.set(s.table, [...(byTable.get(s.table) ?? []), s])
}
for (const [table, rows] of byTable) {
  const values = sql.join(
    rows.map((r) => sql`(${r.id}::integer, ${r.created}::timestamptz, ${r.updated}::timestamptz)`),
    sql`, `,
  )
  await db
    .execute(
      sql`UPDATE ${sql.raw(`"${table}"`)} AS t SET created_at = v.c, updated_at = v.u FROM (VALUES ${values}) AS v(id, c, u) WHERE t.id = v.id`,
    )
    .catch(() => null)
}

log('Load into artediez_v2 (IA v1.5) completed successfully.')
process.exit(0)
