import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { JSDOM } from 'jsdom'
import { slugify } from '../../src/fields/slug'
import { CICLO_META, FAMILIAS_BASE, HISTORIA_META, POST_OVERRIDES, type PostTargetKind } from './overrides'
import type {
  LedgerEntry,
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
  TransformedBundle,
  WPItem,
  WPMedia,
  WPTerm,
} from './types'

const SITES = [
  'main',
  'international',
  'industrial',
  'moda',
  'interiores',
  'grafico',
  'blog-alumnos',
] as const

const ORIGIN = /^https?:\/\/(?:www\.)?artediez\.es/i

const NAMED_ENTITIES: Record<string, string> = {
  amp: '&',
  lt: '<',
  gt: '>',
  quot: '"',
  apos: "'",
  nbsp: ' ',
  ndash: '–',
  mdash: '—',
  laquo: '«',
  raquo: '»',
  hellip: '…',
}

const cleanText = (html: string): string =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number(dec)))
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
    .replace(/&([a-z0-9]+);/gi, (m, name) => NAMED_ENTITIES[name.toLowerCase()] ?? m)
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()

/**
 * Replaces «alumnos» / «alumnado» with «estudiantes» outside literal historical quotes (`«…»`, `“…”`),
 * implementing item 11 & 16 of `informe-implementacion-artediez-v4.html`.
 */
function normalizeStudentVocab(html: string): string {
  const quoteParts = html.split(/(«[^»]*»|“[^”]*”)/g)
  return quoteParts
    .map((part, i) => {
      if (i % 2 === 1) return part // preserve literal quotes intact
      return part
        .replace(/\balumnos y alumnas\b/gi, (m) => (m[0] === 'A' ? 'Estudiantes' : 'estudiantes'))
        .replace(/\balumnas y alumnos\b/gi, (m) => (m[0] === 'A' ? 'Estudiantes' : 'estudiantes'))
        .replace(/\bel alumnado\b/gi, (m) => (m[0] === 'E' ? 'Los estudiantes' : 'los estudiantes'))
        .replace(/\bdel alumnado\b/gi, 'de los estudiantes')
        .replace(/\bal alumnado\b/gi, 'a los estudiantes')
        .replace(/\balumnado\b/gi, (m) => (m[0] === 'A' ? 'Estudiantes' : 'estudiantes'))
        .replace(/\balumnos\b/gi, (m) => (m[0] === 'A' ? 'Estudiantes' : 'estudiantes'))
    })
    .join('')
}

const pathOf = (link: string): string => {
  const p = link.replace(ORIGIN, '').replace(/\/+$/, '')
  return p || '/'
}

const isoDate = (gmt?: string): string =>
  gmt && !gmt.startsWith('0000') ? new Date(`${gmt.replace(/Z$/, '')}Z`).toISOString() : '2026-09-01T09:00:00.000Z'

export function resolveAcademicYear(iso: string, titleOrSlug = ''): string {
  const explicit = titleOrSlug.match(/(?:20)?(1[3-9]|2[0-9])\s*[-_/]\s*(?:20)?(1[4-9]|2[0-9]|30)/)
  if (explicit) {
    const y1 = Number(explicit[1])
    const y2 = Number(explicit[2])
    if (y2 === y1 + 1) return `20${String(y1).padStart(2, '0')}-${String(y2).padStart(2, '0')}`
  }
  const dt = new Date(iso)
  const year = Number.isNaN(dt.getTime()) ? 2026 : dt.getUTCFullYear()
  const month = Number.isNaN(dt.getTime()) ? 9 : dt.getUTCMonth() + 1
  const start = month >= 9 ? year : year - 1
  const endShort = String((start + 1) % 100).padStart(2, '0')
  return `${start}-${endShort}`
}

function inferDepartmentForModule(nombre: string, familiaSlug: string): string {
  const n = nombre.toLowerCase()
  if (/orientaci[oó]n laboral|iniciativa emprendedora|empresa/.test(n)) return 'fol-empresa'
  if (/lengua extranjera|ingl[eé]s/.test(n)) return 'idiomas'
  if (/historia|teor[ií]a de la imagen|cultura/.test(n)) return 'historia-teoria'
  if (/medios inform[aá]ticos|inform[aá]tica|asistido por ordenador|audiovisuales/.test(n))
    return 'medios-informaticos'
  if (/dibujo art[ií]stico|dibujo t[eé]cnico|geometr[ií]a|representaci[oó]n/.test(n))
    return 'dibujo-representacion'
  return `depto-${familiaSlug}`
}

function matchProgramaFromScheduleLabel(label: string): {
  programaSlug: string
  curso: '1' | '2'
  letra: 'A' | 'B' | 'C' | 'Unico'
} | null {
  const upper = label
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
  const gMatch = upper.match(/([12])[ºO°]?\s*([ABC])\b/)
  const curso: '1' | '2' = gMatch?.[1] === '2' ? '2' : '1'
  const letra = (gMatch?.[2] as 'A' | 'B' | 'C' | undefined) ?? 'Unico'

  const map: [RegExp, string][] = [
    [/ARQUITECTURA EFIMERA/, 'arquitectura-efimera'],
    [/ANIMACION/, 'animacion'],
    [/ESCAPARATISMO/, 'escaparatismo'],
    [/ESTILISMO/, 'estilismo-de-indumentaria'],
    [/FOTOGRAFIA/, 'fotografia'],
    [/GRABADO/, 'grabado-y-estampacion'],
    [/GRAFICA IMPRESA/, 'grafica-impresa'],
    [/GRAFICA INTERACTIVA/, 'grafica-interactiva'],
    [/ILUSTRACION/, 'ilustracion'],
    [/MOBILIARIO/, 'mobiliario'],
    [/MODELISMO Y MAQUETISMO|MAQUETISMO/, 'modelismo-y-maquetismo'],
    [/MODELISMO INDUSTRIAL/, 'modelismo-industrial'],
    [/MODELISMO DE INDUMENTARIA/, 'modelismo-de-indumentaria'],
    [/PROYECTOS Y DIRECCION|PYDOD/, 'proyectos-y-direccion-de-obras-de-decoracion'],
  ]
  for (const [re, slug] of map) {
    if (re.test(upper)) return { programaSlug: slug, curso, letra }
  }
  return null
}

function extractVideoAndExternalLink(html: string): {
  video?: { url: string; pie?: string }
  enlaceExterno?: { url: string; texto: string }
} {
  const iframeMatch = html.match(/<iframe[^>]+src=["']([^"']+(?:youtube|youtu\.be|vimeo)[^"']*)["']/i)
  let videoUrl = iframeMatch?.[1]
  if (videoUrl) {
    videoUrl = videoUrl.replace(
      /(?:https?:)?\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]+).*/i,
      'https://www.youtube.com/watch?v=$1',
    )
    if (videoUrl.startsWith('//')) videoUrl = `https:${videoUrl}`
  }

  const extLinkMatch = html.match(/<a[^>]+href=["'](https?:\/\/(?!(?:www\.)?artediez\.es)[^"']+)["'][^>]*>([\s\S]*?)<\/a>/i)
  const extUrl = extLinkMatch?.[1]
  const extText = extLinkMatch?.[2] ? cleanText(extLinkMatch[2]) : ''

  return {
    video: videoUrl ? { url: videoUrl } : undefined,
    enlaceExterno:
      extUrl && !/\.pdf(?:$|\?)/i.test(extUrl) && !/drive\.google\.com/i.test(extUrl)
        ? { url: extUrl, texto: extText && extText.length < 48 ? extText : 'Ver el proyecto completo' }
        : undefined,
  }
}

export type TransformOptions = {
  wpDir?: string
  designPrototypeDir?: string
}

export function transformWordPressExport(opts: TransformOptions = {}): TransformedBundle {
  const wpDir = path.resolve(opts.wpDir ?? 'data/wp')
  const prototypeDir = opts.designPrototypeDir ?? '/Users/apabook/Downloads/artediez.es'

  const readJson = <T>(site: string, file: string): T[] => {
    const p = path.join(wpDir, site, `${file}.json`)
    return existsSync(p) ? (JSON.parse(readFileSync(p, 'utf8')) as T[]) : []
  }

  /* -------------------------------------------------------------- 0. Load raw WP export */
  const pagesEs = readJson<WPItem>('main', 'pages')
  const pagesEn = readJson<WPItem>('main', 'pages-en')
  const pageById = new Map(pagesEs.map((p) => [p.id, p]))
  const pageEnById = new Map(pagesEn.map((p) => [p.id, p]))

  const mediaBySiteId = new Map<string, WPMedia>()
  const termBySiteKey = new Map<string, WPTerm>()

  for (const site of SITES) {
    for (const m of readJson<WPMedia>(site, 'media')) {
      mediaBySiteId.set(`${site}:${m.id}`, m)
    }
    for (const c of readJson<WPTerm>(site, 'categories')) termBySiteKey.set(`${site}:c:${c.id}`, c)
    for (const t of readJson<WPTerm>(site, 'tags')) termBySiteKey.set(`${site}:t:${t.id}`, t)
  }

  const bestMediaUrl = (site: string, mediaId?: number): string | undefined => {
    if (!mediaId) return undefined
    const m = mediaBySiteId.get(`${site}:${mediaId}`) ?? mediaBySiteId.get(`main:${mediaId}`)
    if (!m) return undefined
    const sizes = m.media_details?.sizes ?? {}
    return (sizes['1536x1536'] ?? sizes.large ?? sizes.full)?.source_url ?? m.source_url
  }

  const ledger: LedgerEntry[] = []
  const redirectsMap = new Map<string, TargetRedirect>()
  const addRedirect = (from: string, to: string, reason: string) => {
    const cleanFrom = from.replace(/\/+$/, '') || '/'
    const cleanTo = to.replace(/\/+$/, '') || '/'
    if (cleanFrom !== '/' && cleanFrom !== cleanTo && !redirectsMap.has(cleanFrom)) {
      redirectsMap.set(cleanFrom, { from: cleanFrom, to: cleanTo, reason })
    }
  }

  // Seed section-level redirects from Figma `Correspondencias · hoy → propuesta` (`363:173`)
  const SECTION_REDIRECTS: [string, string, string][] = [
    ['/blog', '/actualidad', 'figma-363:173:7-blogs->actualidad'],
    ['/grafico', '/actualidad?familia=comunicacion-grafica', 'figma-363:173:blog-grafico->actualidad'],
    ['/industrial', '/actualidad?familia=diseno-producto', 'figma-363:173:blog-industrial->actualidad'],
    ['/interiores', '/actualidad?familia=diseno-interiores', 'figma-363:173:blog-interiores->actualidad'],
    ['/moda', '/actualidad?familia=diseno-moda', 'figma-363:173:blog-moda->actualidad'],
    ['/international', '/actualidad', 'figma-363:173:blog-international->actualidad'],
    ['/blog-alumnos', '/actualidad', 'figma-363:173:blog-alumnos->actualidad'],
    ['/blog/category/noticias', '/actualidad?tipo=noticias', 'figma-363:173:cat-noticias->actualidad'],
    ['/blog/category/actividades', '/actualidad?tipo=actividades', 'figma-363:173:cat-actividades->actualidad'],
    ['/blog/category/exposiciones', '/actualidad?tipo=exposiciones', 'figma-363:173:cat-exposiciones->actualidad'],
    ['/blog/category/premios', '/actualidad?tipo=convocatorias-y-premios', 'figma-363:173:cat-premios->actualidad'],
    ['/escuela/historia', '/escuela#historia', 'figma-363:173:historia-ancla->escuela#historia'],
    ['/secretaria', '/acceso-y-tramites', 'figma-363:173:secretaria->acceso-y-tramites'],
    ['/avisos', '/tablon', 'figma-363:173:avisos->tablon'],
    ['/noticias', '/actualidad?tipo=noticias', 'figma-363:173:noticias->actualidad'],
    ['/agenda', '/actualidad?tipo=actividades', 'figma-363:173:agenda->actualidad'],
    ['/horarios', '/estudiantes/horarios', 'figma-363:173:horarios->estudiantes/horarios'],
    ['/calendario-academico', '/estudiantes/calendario', 'figma-363:173:calendario->estudiantes/calendario'],
  ]
  for (const [from, to, reason] of SECTION_REDIRECTS) addRedirect(from, to, reason)

  const recordPageEs = (
    p: WPItem,
    disposition: LedgerEntry['disposition'],
    targetCollection: string | undefined,
    targetSlug: string | undefined,
    canonicalUrl: string,
    rule: string,
  ) => {
    const orig = pathOf(p.link)
    ledger.push({
      sourceKey: `page:main:${p.id}`,
      wpSite: 'main',
      kind: 'page-es',
      wpId: p.id,
      originalUrl: orig,
      title: cleanText(p.title.rendered),
      disposition,
      targetCollection,
      targetSlug,
      canonicalUrl,
      rule,
    })
    addRedirect(orig, canonicalUrl, rule)
  }

  const usedAcademicYears = new Set<string>(['2024-25', '2025-26', '2026-27'])
  const documentosMap = new Map<string, TargetDocumento>()
  const registerDoc = (doc: TargetDocumento) => {
    if (!documentosMap.has(doc.key)) documentosMap.set(doc.key, doc)
    if (doc.cursoAcademico) usedAcademicYears.add(doc.cursoAcademico)
    return doc.key
  }

  /* -------------------------------------------------------------- 1. Familias (5) & Departamentos (11) */
  const folletosPage = pageById.get(4352)
  const folletoByFam = new Map<string, string>()
  if (folletosPage) {
    const dom = new JSDOM(`<body>${folletosPage.content.rendered}</body>`)
    for (const a of [...dom.window.document.querySelectorAll('a[href$=".pdf"], a[href*=".pdf"]')]) {
      const href = a.getAttribute('href') ?? ''
      const txt = cleanText(a.innerHTML).toLowerCase()
      const famSlug = /grabado/.test(txt)
        ? 'artes-del-libro'
        : /mobiliario|industrial/.test(txt)
          ? 'diseno-producto'
          : /escaparatismo|ef[ií]mera/.test(txt)
            ? 'diseno-interiores'
            : /estilismo|indumentaria/.test(txt)
              ? 'diseno-moda'
              : 'comunicacion-grafica'
      folletoByFam.set(famSlug, href)
      registerDoc({
        key: `doc:folleto:${famSlug}`,
        titulo: `Folleto informativo · ${txt || famSlug}`,
        tipo: 'folleto',
        codigoPermanente: `folleto-${famSlug}`,
        sourceUrl: href,
        esVigente: true,
        esTablonRgpd: false,
        familiaSlugs: [famSlug],
        programaSlugs: [],
        provenance: {
          sourceKey: `pdf:folleto:${famSlug}`,
          wpSite: 'main',
          wpId: 4352,
          wpOriginalUrl: pathOf(folletosPage.link),
          reglaAplicada: 'page:folletos-oferta-educativa->documento+familia',
        },
      })
    }
    recordPageEs(folletosPage, 'merged-into-parent', 'familias', 'all', '/estudios', 'page:folletos->familias+documentos')
  }

  // Families do not have standalone pages in IA v1.5: old area URLs redirect to `/estudios?familia=<slug>`
  const familias: TargetFamilia[] = FAMILIAS_BASE.map((f) => {
    const areaPage = f.wpAreaPageId ? pageById.get(f.wpAreaPageId) : undefined
    const examPage = f.wpExamPageId ? pageById.get(f.wpExamPageId) : undefined
    const canon = `/estudios?familia=${f.slug}`
    addRedirect(`/estudios/${f.slug}`, canon, 'ia-v1.5:familia-no-es-pagina->filtro-estudios')
    if (areaPage) {
      recordPageEs(areaPage, 'transformed', 'familias', f.slug, canon, 'page:oferta-area->familia-filtro')
    }
    if (examPage) {
      recordPageEs(
        examPage,
        'merged-into-parent',
        'familias',
        f.slug,
        '/acceso-y-tramites/prueba-de-acceso',
        'page:prueba-especifica->familia.pruebaEspecifica',
      )
    }
    return {
      slug: f.slug,
      nombre: f.nombre,
      nombreEn: f.nombreEn,
      orden: f.orden,
      codigoOficial: f.codigoOficial,
      tokenColor: f.tokenColor,
      color: f.color,
      resumen: f.resumen,
      resumenEn: f.resumenEn,
      descripcionHtml: areaPage?.content.rendered ?? `<p>${f.resumen}</p>`,
      imagenPortadaUrl: f.imagenPortadaUrl,
      creditoImagenPortada: f.creditoImagenPortada,
      folletoPdfUrl: folletoByFam.get(f.slug),
      pruebaEspecificaHtml: examPage?.content.rendered,
      provenance: {
        sourceKey: `familia:${f.slug}`,
        wpSite: 'main',
        wpId: f.wpAreaPageId ?? f.wpExamPageId,
        wpOriginalUrl: areaPage ? pathOf(areaPage.link) : `/oferta-educativa/${f.legacyAreaSlug}`,
        reglaAplicada: 'domain:cinco-familias-unificadas',
        createdAt: isoDate(areaPage?.date_gmt),
        updatedAt: isoDate(areaPage?.modified_gmt ?? areaPage?.date_gmt),
      },
    }
  })

  const departamentos: TargetDepartamento[] = [
    ...FAMILIAS_BASE.map((f, idx) => ({
      slug: `depto-${f.slug}`,
      nombre: `Departamento de ${f.nombre}`,
      nombreEn: `Department of ${f.nombreEn}`,
      tipo: 'especialidad-artistica' as const,
      familiaSlug: f.slug,
      orden: (idx + 1) * 10,
      descripcion: `Profesorado proyectual y de taller de la familia de ${f.nombre}.`,
    })),
    {
      slug: 'fol-empresa',
      nombre: 'Departamento de Formación y Orientación Laboral e Iniciativa Emprendedora',
      nombreEn: 'Department of Career Guidance & Entrepreneurship',
      tipo: 'transversal-troncal',
      orden: 60,
      descripcion: 'Módulos transversales de inserción profesional, legislación laboral y emprendimiento creativo.',
    },
    {
      slug: 'idiomas',
      nombre: 'Departamento de Idiomas (Lengua Extranjera Profesional)',
      nombreEn: 'Department of Foreign Languages',
      tipo: 'transversal-troncal',
      orden: 70,
      descripcion: 'Inglés técnico y comunicación profesional internacional aplicada al diseño.',
    },
    {
      slug: 'historia-teoria',
      nombre: 'Departamento de Historia y Teoría del Arte y del Diseño',
      nombreEn: 'Department of Art & Design History and Theory',
      tipo: 'transversal-troncal',
      orden: 80,
      descripcion: 'Historia de la imagen, del mueble, de la indumentaria, de las artes aplicadas y teoría visual.',
    },
    {
      slug: 'dibujo-representacion',
      nombre: 'Departamento de Dibujo, Geometría y Representación Espacial',
      nombreEn: 'Department of Drawing & Spatial Representation',
      tipo: 'transversal-troncal',
      orden: 90,
      descripcion: 'Expresión visual, dibujo artístico, dibujo técnico y sistemas de representación.',
    },
    {
      slug: 'medios-informaticos',
      nombre: 'Departamento de Medios Informáticos y Audiovisuales',
      nombreEn: 'Department of Digital & Audiovisual Media',
      tipo: 'transversal-troncal',
      orden: 100,
      descripcion: 'Herramientas digitales, CAD, producción audiovisual y tecnologías interactivas.',
    },
    {
      slug: 'internacionalizacion',
      nombre: 'Coordinación de Internacionalización y Erasmus+',
      nombreEn: 'Internationalisation & Erasmus+ Office',
      tipo: 'coordinacion',
      emailContacto: 'erasmus@artediez.es',
      orden: 110,
      descripcion: 'Gestión de movilidades europeas ECHE de estudiantes, recién titulados y profesorado.',
    },
  ]

  /* -------------------------------------------------------------- 2. Personal (Claustro + roles demo) */
  const personal: TargetPersonal[] = [
    {
      slug: 'isabel-plaza',
      nombre: 'Isabel',
      apellidos: 'Plaza',
      cuerpoDocente: 'profesores-apd',
      especialidadDocente: 'Proyectos y dirección de obras de decoración',
      departamentoSlugs: ['depto-diseno-interiores'],
      cargos: [{ cargo: 'jefatura-departamento', ordenOrganigrama: 20 }],
      biografiaHtml:
        '<p>Profesora de Proyectos de Diseño de interiores y responsable del Departamento de Diseño de interiores en Artediez.</p>',
      activo: true,
    },
    {
      slug: 'juan-manuel-fernandez',
      nombre: 'Juan Manuel',
      apellidos: 'Fernández',
      cuerpoDocente: 'profesores-apd',
      especialidadDocente: 'Diseño y Coordinación Internacional',
      departamentoSlugs: ['internacionalizacion', 'depto-comunicacion-grafica'],
      cargos: [{ cargo: 'coordinacion-erasmus', ordenOrganigrama: 30 }],
      biografiaHtml:
        '<p>Coordinador de Internacionalización y programas de movilidad Erasmus+ de la Escuela de Arte Número Diez.</p>',
      emailInstitucional: 'erasmus@artediez.es',
      mostrarEmail: true,
      activo: true,
    },
    {
      slug: 'antonio-sicilia',
      nombre: 'Antonio',
      apellidos: 'Sicilia',
      cuerpoDocente: 'profesores-apd',
      especialidadDocente: 'Estilismo de indumentaria',
      departamentoSlugs: ['depto-diseno-moda'],
      cargos: [],
      biografiaHtml:
        '<p>Diseñador de moda (participante en Samsung EGO · MBFWM) y profesorado de Estilismo de indumentaria en Artediez.</p>',
      activo: true,
    },
    {
      slug: 'direccion-artediez',
      nombre: 'Equipo',
      apellidos: 'Directivo Artediez',
      cuerpoDocente: 'profesores-apd',
      especialidadDocente: 'Dirección y Jefatura de Estudios',
      departamentoSlugs: ['depto-comunicacion-grafica'],
      cargos: [
        { cargo: 'direccion', ordenOrganigrama: 1 },
        { cargo: 'jefatura-estudios', ordenOrganigrama: 2 },
      ],
      biografiaHtml:
        '<p>Órgano de dirección académica y organización pedagógica de la Escuela de Arte Número Diez.</p>',
      emailInstitucional: 'jefaturadeestudios@artediez.es',
      mostrarEmail: true,
      activo: true,
    },
    {
      slug: 'docente-demo-grafica',
      nombre: 'Laura',
      apellidos: 'Martín (Profesorado Demo)',
      cuerpoDocente: 'profesores-apd',
      especialidadDocente: 'Diseño gráfico e ilustración',
      departamentoSlugs: ['depto-comunicacion-grafica'],
      cargos: [],
      biografiaHtml:
        '<p>Perfil de profesorado vinculado al usuario de prueba <code>docente.demo@artediez.local</code> para validar la edición acotada de Guías Docentes y Proyectos de estudiantes en el CMS.</p>',
      tutorias: [{ dia: 'Miércoles', franja: '11:30 – 13:20', despachoModalidad: 'Sala de departamentos · Cita previa' }],
      activo: true,
    },
  ]

  /* -------------------------------------------------------------- 3. Espacios y Talleres */
  const biblioPage = pageById.get(188)
  const biblioEn = pageEnById.get(3513)
  if (biblioPage) {
    recordPageEs(
      biblioPage,
      'transformed',
      'espacios',
      'biblioteca',
      '/estudiantes/biblioteca',
      'page:biblioteca->espacio+estudiantes-biblioteca',
    )
  }
  const espacios: TargetEspacio[] = [
    {
      slug: 'biblioteca',
      nombre: 'Biblioteca y Mediateca',
      nombreEn: 'School Library',
      tipo: 'biblioteca',
      planta: 'Planta baja',
      familiaSlugs: FAMILIAS_BASE.map((f) => f.slug),
      horarioServicio: 'Lunes a viernes en horario de mañana y tarde',
      descripcionHtml:
        biblioPage?.content.rendered ??
        '<p>Fondo especializado en diseño gráfico, tipografía, ilustración, fotografía, interiorismo, producto y moda.</p>',
      descripcionEnHtml: biblioEn?.content.rendered,
      equipamiento: [
        'Fondo especializado de monografías y catálogos de arte y diseño',
        'Hemeroteca especializada y archivo de proyectos finales',
        'Puestos de lectura, consulta e investigación para estudiantes',
      ],
      provenance: {
        sourceKey: 'page:main:188',
        wpSite: 'main',
        wpId: 188,
        wpOriginalUrl: '/biblioteca',
        reglaAplicada: 'page:biblioteca->espacio',
      },
    },
    {
      slug: 'salon-de-actos-aula-0-3',
      nombre: 'Salón de actos / Aula 0.3',
      nombreEn: 'Main Lecture Hall (Room 0.3)',
      tipo: 'salon-exposicion',
      codigoAula: '0.3',
      planta: 'Planta 0',
      familiaSlugs: FAMILIAS_BASE.map((f) => f.slug),
      descripcionHtml:
        '<p>Espacio principal para conferencias, mesas redondas, jornadas como Supergráfico o #EDCD y defensas públicas de proyectos.</p>',
      equipamiento: ['Proyección digital y megafonía', 'Capacidad para charlas abiertas a toda la escuela'],
      provenance: {
        sourceKey: 'espacio:aula-0-3',
        wpSite: 'main',
        wpOriginalUrl: '/la-escuela-de-arte-numero-diez',
        reglaAplicada: 'extracted:venue-aula-0-3',
      },
    },
    {
      slug: 'taller-grabado-estampacion',
      nombre: 'Taller de grabado y estampación',
      nombreEn: 'Printmaking & Etching Workshop',
      tipo: 'taller',
      codigoAula: 'T-GRAB',
      familiaSlugs: ['artes-del-libro', 'comunicacion-grafica'],
      descripcionHtml:
        '<p>Taller especializado equipado para calcografía, xilografía, litografía, serigrafía y edición de libro de artista.</p>',
      equipamiento: ['Tórculos calcográficos y prensas litográficas', 'Zona de insolado y serigrafía', 'Ácidos y entintado con extracción'],
      provenance: {
        sourceKey: 'espacio:taller-grabado',
        wpSite: 'main',
        wpOriginalUrl: '/oferta-educativa/diseno-grafico/grabado-y-estampacion',
        reglaAplicada: 'extracted:workshop-grabado',
      },
    },
    {
      slug: 'taller-prototipos-mobiliario',
      nombre: 'Taller de modelos, maquetas y mobiliario',
      nombreEn: 'Prototyping, Wood & Model-Making Workshop',
      tipo: 'taller',
      codigoAula: 'T-PROD',
      familiaSlugs: ['diseno-producto', 'diseno-interiores'],
      descripcionHtml:
        '<p>Laboratorio de fabricación física, carpintería, moldes, maquetismo arquitectónico y prototipado rápido.</p>',
      equipamiento: ['Maquinaria de madera y banco de taller', 'Impresión 3D y corte láser', 'Cabina de acabados y moldes'],
      provenance: {
        sourceKey: 'espacio:taller-producto',
        wpSite: 'industrial',
        wpOriginalUrl: '/oferta-educativa/area-de-diseno-industrial',
        reglaAplicada: 'extracted:workshop-producto',
      },
    },
    {
      slug: 'plato-fotografia',
      nombre: 'Plató fotográfico y laboratorio de imagen',
      nombreEn: 'Photography Studio & Darkroom',
      tipo: 'plato',
      codigoAula: 'PLATO',
      familiaSlugs: ['comunicacion-grafica', 'diseno-moda'],
      descripcionHtml:
        '<p>Estudio profesional de iluminación continua y flash para fotografía contemporánea, editorial de moda y bodegón de producto.</p>',
      equipamiento: ['Ciclorama y fondos de estudio', 'Equipos de iluminación profesional', 'Laboratorio químico y digital'],
      provenance: {
        sourceKey: 'espacio:plato',
        wpSite: 'main',
        wpOriginalUrl: '/oferta-educativa/diseno-grafico/fotografia-artistica',
        reglaAplicada: 'extracted:plato-fotografia',
      },
    },
    {
      slug: 'taller-patronaje-confeccion',
      nombre: 'Taller de patronaje y confección de indumentaria',
      nombreEn: 'Pattern-Making & Garment Construction Studio',
      tipo: 'taller',
      codigoAula: 'T-MODA',
      familiaSlugs: ['diseno-moda'],
      descripcionHtml:
        '<p>Espacio técnico de modelismo sobre maniquí, patronaje industrial, corte y maquinaria textil.</p>',
      equipamiento: ['Mesas de patronaje y maniquíes de moulage', 'Máquinas industriales de confección, remallado y planchado'],
      provenance: {
        sourceKey: 'espacio:taller-moda',
        wpSite: 'moda',
        wpOriginalUrl: '/oferta-educativa/diseno-de-moda',
        reglaAplicada: 'extracted:workshop-moda',
      },
    },
  ]

  /* -------------------------------------------------------------- 4. Programas Reglados (14 ciclos) + Módulos (217) */
  const pfcGuidePage = pageById.get(320)
  const pfcPdfByCycle = new Map<string, string>()
  if (pfcGuidePage) {
    const dom = new JSDOM(`<body>${pfcGuidePage.content.rendered}</body>`)
    for (const a of [...dom.window.document.querySelectorAll('a[href*=".pdf"]')]) {
      const href = a.getAttribute('href') ?? ''
      const txt = cleanText(a.innerHTML).toLowerCase()
      if (/mobiliario/.test(txt)) {
        pfcPdfByCycle.set('mobiliario', href)
        pfcPdfByCycle.set('modelismo-industrial', href)
      }
      if (/maquetismo/.test(txt)) pfcPdfByCycle.set('modelismo-y-maquetismo', href)
      registerDoc({
        key: `doc:pfc:${slugify(txt || href)}`,
        titulo: `Guía proyecto final · ${cleanText(a.innerHTML) || 'Proyecto final'}`,
        tipo: 'guia-pfc',
        cursoAcademico: '2026-27',
        sourceUrl: href,
        esVigente: true,
        esTablonRgpd: false,
        familiaSlugs: ['diseno-producto'],
        programaSlugs: [],
        provenance: {
          sourceKey: `pdf:pfc:${slugify(txt || href)}`,
          wpSite: 'main',
          wpId: 320,
          wpOriginalUrl: '/proyecto-final',
          reglaAplicada: 'page:proyecto-final->documento-guia-pfc',
        },
      })
    }
  }

  // Parse Gráfica Impresa prototype (`Downloads/artediez.es/grafica-impresa.html`) if available
  const prototypeProjects: TargetProyecto[] = []
  let giSalidasOverride: { clave: string; nombre: string; filtrableEnProyectos: boolean }[] | null = null
  let giQueSeAprende: string | null = null
  let giIntroPlan: string | null = null

  const giHtmlPath = path.join(prototypeDir, 'grafica-impresa.html')
  if (existsSync(giHtmlPath)) {
    const giDom = new JSDOM(readFileSync(giHtmlPath, 'utf8')).window.document
    giQueSeAprende = giDom.querySelector('#ciclo .statement-text')?.textContent?.replace(/\s+/g, ' ').trim() ?? null
    giIntroPlan = giDom.querySelector('#plan .col-aside p')?.textContent?.replace(/\s+/g, ' ').trim() ?? null

    const filterButtons = [...giDom.querySelectorAll('[data-filter]')]
      .map((b) => ({
        clave: b.getAttribute('data-filter') ?? '',
        nombre: (b.childNodes[0]?.textContent ?? '').trim(),
      }))
      .filter((x) => x.clave && x.clave !== 'all')

    const filterKeys = new Map(filterButtons.map((b) => [b.nombre.toLowerCase(), b.clave]))
    const salidasItems = [...giDom.querySelectorAll('.salidas-list li')].map((li) => {
      const nombre = (li.textContent ?? '').trim()
      const fk = filterKeys.get(nombre.toLowerCase())
      return {
        clave: fk ?? slugify(nombre),
        nombre,
        filtrableEnProyectos: Boolean(fk),
      }
    })
    if (salidasItems.length) giSalidasOverride = salidasItems

    for (const card of [...giDom.querySelectorAll('[data-work] .by-item')]) {
      const href = card.getAttribute('href') ?? ''
      const salida = card.getAttribute('data-salida') ?? undefined
      const title = card.querySelector('.by-title')?.textContent?.trim() ?? ''
      const authorText = card.querySelector('.by-author')?.textContent?.trim() ?? ''
      const imgEl = card.querySelector('img')
      const imgRel = imgEl?.getAttribute('src') ?? ''
      const wAttr = Number(imgEl?.getAttribute('width') ?? 720)
      const hAttr = Number(imgEl?.getAttribute('height') ?? 480)
      if (!title) continue
      const slugFromUrl = href.replace(/\/+$/, '').split('/').pop() || slugify(`${title}-${authorText}`)
      const slug = slugify(slugFromUrl)
      const localImg = imgRel ? path.join(prototypeDir, imgRel) : undefined
      const authors = authorText
        .split(/\s+y\s+|,\s*/)
        .map((s) => s.trim())
        .filter(Boolean)
        .map((nombre) => ({ nombre }))

      prototypeProjects.push({
        slug,
        titulo: title,
        tipoProyecto: 'proyecto-integrado',
        programaSlug: 'grafica-impresa',
        familiaSlug: 'comunicacion-grafica',
        cursoAcademico: '2025-26',
        salidaProfesionalClave: salida,
        creditosTexto: authorText || 'Estudiantes de Gráfica impresa',
        autores: authors.length ? authors : [{ nombre: 'Estudiantes de Gráfica impresa' }],
        resumen: `Proyecto de Gráfica impresa (${card.querySelector('.by-cat')?.textContent?.trim() ?? 'Diseño gráfico'}).`,
        descripcionHtml: `<p>Proyecto desarrollado en el Ciclo Formativo de Grado Superior en <strong>Gráfica impresa</strong> dentro del ámbito de <em>${card.querySelector('.by-cat')?.textContent?.trim() ?? 'Diseño gráfico'}</em>.</p>`,
        localImagePath: localImg && existsSync(localImg) ? localImg : undefined,
        orientacionImagen: hAttr > wAttr ? '2:3' : '3:2',
        etiquetaSlugs: salida ? [slugify(salida)] : [],
        publishedAt: '2026-06-15T10:00:00.000Z',
        destacado: !card.hasAttribute('data-more'),
        consentimientoRegistrado: true,
        provenance: {
          sourceKey: `prototype:gi:${slug}`,
          wpSite: 'prototype-artediez.es',
          wpOriginalUrl: pathOf(href),
          reglaAplicada: 'prototype:grafica-impresa.html->proyecto-integrado',
        },
      })
      addRedirect(pathOf(href), `/proyectos/${slug}`, 'prototype:pfc-legacy-url->proyectos')
      ledger.push({
        sourceKey: `prototype:gi:${slug}`,
        wpSite: 'prototype',
        kind: 'prototype-pfc',
        originalUrl: pathOf(href),
        title,
        disposition: 'transformed',
        targetCollection: 'proyectos',
        targetSlug: slug,
        canonicalUrl: `/proyectos/${slug}`,
        rule: 'prototype:grafica-impresa.html->proyecto-integrado',
      })
    }
  }

  const programasReglados: TargetProgramaReglado[] = []
  const modulos: TargetModulo[] = []

  const cyclePages = pagesEs.filter((p) => {
    const u = pathOf(p.link)
    return u.startsWith('/oferta-educativa/') && u.split('/').length === 4
  })

  for (const p of cyclePages) {
    const meta = CICLO_META[p.slug]
    if (!meta) continue
    const cSlug = meta.canonicalSlug
    const enPage = meta.enPageId ? pageEnById.get(meta.enPageId) : undefined
    const dom = new JSDOM(`<body>${p.content.rendered}</body>`).window.document

    const hoursFormatted = meta.duracionHoras.toLocaleString('es-ES')
    let titulacion = `Técnico Superior de Artes Plásticas y Diseño en ${meta.nombreOficial} (${meta.plan})`
    let horasProyecto = meta.plan === 'LOE' ? 50 : 85
    let decretoUrl: string | undefined
    let salidas: { clave: string; nombre: string; filtrableEnProyectos: boolean }[] = []
    let resumen = ''
    const restHtml: string[] = []

    for (const el of [...dom.body.children]) {
      const t = el.textContent?.replace(/\u00a0/g, ' ').trim() ?? ''
      if (el.tagName === 'TABLE' || el.querySelector('table')) {
        const rows = [...el.querySelectorAll('tr')].map((tr) =>
          [...tr.querySelectorAll('td, th')].map((td) => td.textContent?.replace(/\u00a0/g, ' ').trim() ?? ''),
        )
        let afterTotal = false
        let modOrder = 10
        for (const row of rows.slice(1)) {
          const [rawNombre, h1, h2] = row
          if (!rawNombre) continue
          if (/horas totales|total hours/i.test(rawNombre)) {
            afterTotal = true
            continue
          }
          const n1 = parseInt(h1 ?? '', 10)
          const n2 = parseInt(h2 ?? '', 10)
          const isPfcLine = /proyecto final/i.test(rawNombre)
          const pfcHoursMatch = rawNombre.match(/(\d+)\s*horas/i)

          const pushMod = (curso: '1' | '2' | 'pfc', horas: number, isExtra: boolean) => {
            const cleanModName = rawNombre.replace(/\s*[–-]\s*\d+\s*horas.*$/i, '').trim()
            const modSlug = slugify(cleanModName)
            const isFct = /pr[aá]ctica|fct/i.test(cleanModName)
            const isProj = /proyecto integrado|proyecto final/i.test(cleanModName)
            if (isProj) horasProyecto = horas
            const outsideMosaic = isExtra || isFct || isProj || curso === 'pfc'
            const isLead = !outsideMosaic && /^proyectos/i.test(cleanModName) && horas >= 8
            const ectsMod =
              meta.plan === 'LOE'
                ? outsideMosaic
                  ? isFct
                    ? 12
                    : 6
                  : Math.max(3, Math.round((horas / 60) * 102))
                : undefined

            modulos.push({
              key: `mod:${cSlug}:${curso}:${modSlug}`,
              slug: modSlug,
              nombre: cleanModName,
              programaSlug: cSlug,
              departamentoSlug: inferDepartmentForModule(cleanModName, meta.familiaSlug),
              curso,
              horasSemanales: outsideMosaic ? undefined : horas,
              horasTotales: outsideMosaic ? horas : horas * 30,
              ects: ectsMod,
              caracter: isFct
                ? 'fct'
                : isProj
                  ? 'proyecto'
                  : /lengua extranjera/i.test(cleanModName)
                    ? 'idioma'
                    : /orientaci[oó]n laboral|iniciativa emprendedora/i.test(cleanModName)
                      ? 'transversal-fol-empresa'
                      : /taller|proyectos/i.test(cleanModName)
                        ? 'taller'
                        : 'troncal-obligatorio',
              esModuloPrincipalLead: isLead,
              fueraDeMosaicoSemanal: outsideMosaic,
              orden: modOrder,
              descripcionErasmus: `Asignatura oficial de ${cleanModName} perteneciente al ciclo de ${meta.nombreOficial}.`,
              descripcionErasmusEn: `Official module "${cleanModName}" in the ${cleanText(enPage?.title.rendered ?? meta.nombreOficial)} programme.`,
              provenance: {
                sourceKey: `mod:${cSlug}:${curso}:${modSlug}`,
                wpSite: 'main',
                wpId: p.id,
                wpOriginalUrl: pathOf(p.link),
                reglaAplicada: 'page:ciclo-hours-table->modulo',
              },
            })
            modOrder += 10
          }

          if (isPfcLine && pfcHoursMatch) {
            pushMod('pfc', parseInt(pfcHoursMatch[1], 10), true)
          } else {
            if (!Number.isNaN(n1) && n1 > 0) pushMod('1', n1, afterTotal)
            if (!Number.isNaN(n2) && n2 > 0) pushMod('2', n2, afterTotal)
          }
        }
        continue
      }

      if (/^titulaci[oó]n/i.test(t)) {
        const rawTit = t.replace(/^[^:]+:\s*/, '').trim()
        titulacion = /\((?:LOE|LOGSE)\)/i.test(rawTit) ? rawTit : `${rawTit} (${meta.plan})`
        continue
      }
      if (/^(duraci[oó]n|turno|formaci[oó]n pr[aá]ctica)/i.test(t)) {
        continue
      }
      if (/^salidas profesionales/i.test(t)) {
        salidas = t
          .replace(/^[^:]+:\s*/, '')
          .replace(/[.…]+$/, '')
          .split(/,\s*/)
          .map((s) => s.trim())
          .filter(Boolean)
          .map((nombre) => ({ clave: slugify(nombre), nombre, filtrableEnProyectos: true }))
        continue
      }
      const linkEl = el.querySelector('a[href]')
      if (linkEl && /plan de estudios|proyecto propio/i.test(t)) {
        const href = linkEl.getAttribute('href') ?? ''
        if (/\.pdf/i.test(href)) {
          decretoUrl = href
          registerDoc({
            key: `doc:bocm:${cSlug}`,
            titulo: `Plan en el BOCM · ${meta.nombreOficial}`,
            tipo: 'normativa-oficial',
            codigoPermanente: `bocm-${cSlug}`,
            sourceUrl: href,
            esVigente: true,
            esTablonRgpd: false,
            familiaSlugs: [meta.familiaSlug],
            programaSlugs: [cSlug],
            provenance: {
              sourceKey: `pdf:bocm:${cSlug}`,
              wpSite: 'main',
              wpId: p.id,
              wpOriginalUrl: pathOf(p.link),
              reglaAplicada: 'page:ciclo->documento-bocm',
            },
          })
        }
        continue
      }
      if (linkEl && /proyectos finales/i.test(t)) continue
      restHtml.push(normalizeStudentVocab(el.outerHTML))
      if (!resumen && t.length > 50) resumen = normalizeStudentVocab(t)
    }

    if (cSlug === 'grafica-impresa' && giSalidasOverride) salidas = giSalidasOverride

    // IA v1.5 canonical cycle route: `/estudios/<ciclo>` (no family segment in URL)
    const canon = `/estudios/${cSlug}`
    recordPageEs(p, 'transformed', 'programas-reglados', cSlug, canon, 'page:oferta-ciclo->programa-reglado+modulos')
    addRedirect(`/ciclos/${p.slug}`, canon, 'legacy-alias:/ciclos->/estudios')
    addRedirect(`/estudios/${meta.familiaSlug}/${p.slug}`, canon, 'ia-v1.5:flat-cycle-url')
    if (p.slug !== cSlug) addRedirect(`/estudios/${p.slug}`, canon, 'ia-v1.5:official-cycle-slug')

    const giInlineImg =
      cSlug === 'grafica-impresa' && existsSync(path.join(prototypeDir, 'images/gi/27.jpg'))
        ? path.join(prototypeDir, 'images/gi/27.jpg')
        : undefined

    const duracionTexto =
      meta.plan === 'LOE'
        ? `2 cursos, ${hoursFormatted} horas`
        : `2 cursos y proyecto final, ${hoursFormatted} horas`
    const textoPracticas =
      meta.plan === 'LOE'
        ? `${meta.horasFct} horas en empresas, durante el segundo curso`
        : `${meta.horasFct} horas en empresas, estudios o talleres, durante el segundo curso`
    const textoProyecto =
      meta.plan === 'LOE'
        ? 'Proyecto integrado, en el segundo curso'
        : 'Proyecto final, al terminar los dos cursos'

    programasReglados.push({
      slug: cSlug,
      nombre: meta.nombreOficial,
      nombreEn: enPage ? cleanText(enPage.title.rendered) : undefined,
      familiaSlug: meta.familiaSlug,
      tipoEstudio: 'cfgs',
      plan: meta.plan,
      regimenNormativo: meta.regimen,
      titulacionOficial: titulacion,
      duracionTexto,
      duracionHoras: meta.duracionHoras,
      cursosLectivos: 2,
      ectsTotales: meta.ectsTotales,
      turnos: meta.turnos,
      turnoEtiqueta: meta.turnoEtiqueta,
      turnoTexto: meta.turnoTexto,
      culminacion: {
        modalidadProyecto: meta.plan === 'LOE' ? 'proyecto-integrado-2o' : 'pfc-tercer-curso',
        horasProyecto,
        horasFct: meta.horasFct,
        textoPracticas,
        textoProyecto,
      },
      heroDisplay: {
        lineaPrincipal: meta.lineaPrincipal,
        palabraCraft: meta.palabraCraft,
        localImagePath: giInlineImg,
      },
      queSeAprende: cSlug === 'grafica-impresa' && giQueSeAprende ? giQueSeAprende : resumen,
      introPlanEstudios:
        cSlug === 'grafica-impresa' && giIntroPlan
          ? giIntroPlan
          : `Cada materia ocupa lo que pesa en horas: treinta por curso (${hoursFormatted} horas totales).`,
      resumen: resumen || titulacion,
      descripcionHtml: restHtml.join('\n') || `<p>${resumen}</p>`,
      descripcionEnHtml: enPage?.content.rendered,
      salidasProfesionales: salidas,
      featuredImageUrl: bestMediaUrl('main', p.featured_media),
      decretoBocmPdfUrl: decretoUrl,
      folletoPdfUrl: folletoByFam.get(meta.familiaSlug),
      guiaPfcPdfUrl: pfcPdfByCycle.get(cSlug),
      provenance: {
        sourceKey: `page:main:${p.id}`,
        wpSite: 'main',
        wpId: p.id,
        wpOriginalUrl: pathOf(p.link),
        reglaAplicada: 'page:oferta-ciclo->programa-reglado',
        createdAt: isoDate(p.date_gmt),
        updatedAt: isoDate(p.modified_gmt ?? p.date_gmt),
      },
    })
  }

  /* -------------------------------------------------------------- 5. Seed Guías Docentes (2026-27 workflow demo) */
  const guiasDocentes: TargetGuiaDocente[] = []
  const sampleMods = modulos.filter(
    (m) =>
      (m.programaSlug === 'grafica-impresa' && m.curso === '2' && m.slug === 'proyectos-de-grafica-impresa') ||
      (m.programaSlug === 'ilustracion' && m.curso === '1' && m.slug === 'tecnicas-de-expresion-grafica') ||
      (m.programaSlug === 'arquitectura-efimera' && m.curso === '1'),
  )
  sampleMods.slice(0, 4).forEach((m, idx) => {
    const estados: TargetGuiaDocente['estadoFlujo'][] = [
      'validada-jefatura-publicada',
      'en-revision-departamento',
      'borrador',
      'validada-jefatura-publicada',
    ]
    guiasDocentes.push({
      key: `guia:2026-27:${m.key}`,
      moduloKey: m.key,
      cursoAcademico: '2026-27',
      estadoFlujo: estados[idx % estados.length],
      docentesSlugs: [
        {
          slug:
            m.departamentoSlug === 'depto-diseno-interiores'
              ? 'isabel-plaza'
              : 'docente-demo-grafica',
          gruposTexto: `${m.curso}ºA, ${m.curso}ºB`,
        },
      ],
      presentacionHtml: `<p>Programación didáctica anual de la asignatura <strong>${m.nombre}</strong> para el curso académico 2026-27.</p>`,
      resumenInglesErasmus: m.descripcionErasmusEn,
      unidades: [
        {
          numero: 1,
          titulo: 'Investigación conceptual, referentes y metodología proyectual',
          temporalizacion: '1er Trimestre (Semanas 1–12)',
          contenidosHtml: '<p>Análisis del encargo, búsqueda documental, bocetado y experimentación formal.</p>',
        },
        {
          numero: 2,
          titulo: 'Desarrollo técnico, prototipado y producción final',
          temporalizacion: '2º y 3er Trimestre (Semanas 13–30)',
          contenidosHtml: '<p>Ejecución técnica en taller, control de calidad, artes finales y defensa oral.</p>',
        },
      ],
      metodologiaHtml:
        '<p>Aprendizaje basado en proyectos reales de taller con seguimiento continuo e hitos de crítica colectiva con estudiantes.</p>',
      instrumentosOrdinaria: [
        { instrumento: 'Proyectos prácticos de taller y entregas parciales', porcentaje: 70, notaMinima: 5 },
        { instrumento: 'Cuaderno de proceso, investigación y defensa oral', porcentaje: 20 },
        { instrumento: 'Participación activa y seguimiento en aula/taller', porcentaje: 10 },
      ],
      condicionesPerdidaContinua:
        'La superación del porcentaje máximo de faltas de asistencia establecido en el Reglamento de Régimen Interior conlleva la pérdida de evaluación continua y la realización de una prueba teórico-práctica global.',
      evaluacionExtraordinariaHtml:
        '<p>Entrega de carpeta de ejercicios de recuperación (60 %) y prueba práctica presencial ante el departamento (40 %).</p>',
      materialesHtml: '<p>Ordenador portátil / material específico de dibujo y taller indicado a estudiantes al inicio de cada bloque.</p>',
      bibliografia: [
        { referencia: 'Munari, B. (2016). ¿Cómo nacen los objetos? Editorial Gustavo Gili.', tipo: 'basica' },
        { referencia: 'Decreto oficial de currículo BOCM de la Comunidad de Madrid.', tipo: 'complementaria' },
      ],
    })
  })

  /* -------------------------------------------------------------- 6. Historia en /escuela#historia (9 capítulos) */
  const histParent = pageById.get(191)
  if (histParent) {
    recordPageEs(histParent, 'route-container', 'capitulos-historia', 'index', '/escuela#historia', 'page:historia-index->escuela#historia')
  }
  const capitulosHistoria: TargetCapituloHistoria[] = []
  for (const [idStr, meta] of Object.entries(HISTORIA_META)) {
    const p = pageById.get(Number(idStr))
    if (!p) continue
    const enP = meta.enPageId ? pageEnById.get(meta.enPageId) : undefined
    const slug = slugify(meta.anioEtiqueta)
    const canon = `/escuela#historia`
    recordPageEs(p, 'transformed', 'capitulos-historia', slug, canon, 'page:historia-child->escuela#historia')
    const normalizedBody = normalizeStudentVocab(p.content.rendered)
    capitulosHistoria.push({
      slug,
      orden: meta.orden,
      anioEtiqueta: meta.anioEtiqueta,
      capituloEtiqueta: meta.capituloEtiqueta,
      titulo: meta.tituloCorto || cleanText(p.title.rendered),
      tituloEn: enP ? cleanText(enP.title.rendered) : undefined,
      placaCalle: meta.placaCalle,
      tokenColorEpoca: meta.tokenColorEpoca,
      palabraRedaction: meta.palabraRedaction,
      periodo: meta.periodo,
      pieImagen: meta.pieImagen,
      resumen: cleanText(normalizedBody).slice(0, 240) + '…',
      contenidoHtml: normalizedBody,
      contenidoEnHtml: enP?.content.rendered,
      imagenDestacadaUrl: bestMediaUrl('main', p.featured_media),
      provenance: {
        sourceKey: `page:main:${p.id}`,
        wpSite: 'main',
        wpId: p.id,
        wpOriginalUrl: pathOf(p.link),
        reglaAplicada: 'page:historia-child->capitulo-historia(vocab-estudiantes)',
        createdAt: isoDate(p.date_gmt),
        updatedAt: isoDate(p.modified_gmt ?? p.date_gmt),
      },
    })
  }

  /* -------------------------------------------------------------- 7. Acceso y trámites (/acceso-y-tramites) */
  // Extract the 18 numbered forms from `/secretaria/impresos-y-solicitudes` (page 8802)
  const impresosPage = pageById.get(8802)
  const allForms: { label: string; url: string; code: string; numero?: string }[] = []
  if (impresosPage) {
    const dom = new JSDOM(`<body>${impresosPage.content.rendered}</body>`)
    let idx = 1
    for (const a of [...dom.window.document.querySelectorAll('a[href*=".pdf"]')]) {
      const href = a.getAttribute('href') ?? ''
      const label = normalizeStudentVocab(cleanText(a.innerHTML) || `Impreso Secretaría ${idx}`)
      const numMatch = href.split('/').pop()?.match(/^(\d{1,2})[.-]/) ?? label.match(/^(\d{1,2})\b/)
      const numero = numMatch ? numMatch[1].padStart(2, '0') : String(idx).padStart(2, '0')
      const code = `imp-${numero}`
      allForms.push({ label, url: href, code, numero })
      registerDoc({
        key: `doc:form:${code}:${idx}`,
        titulo: `${numero} · ${label.replace(/^\d{1,2}\s*[.·-]\s*/, '')}`,
        tipo: 'impreso-secretaria',
        numeroImpreso: numero,
        codigoPermanente: code,
        cursoAcademico: '2026-27',
        sourceUrl: href,
        esVigente: true,
        esTablonRgpd: false,
        familiaSlugs: [],
        programaSlugs: [],
        provenance: {
          sourceKey: `pdf:form:${code}:${idx}`,
          wpSite: 'main',
          wpId: 8802,
          wpOriginalUrl: pathOf(impresosPage.link),
          reglaAplicada: 'page:impresos-y-solicitudes->documento-impreso-numerado',
        },
      })
      idx++
    }
    recordPageEs(
      impresosPage,
      'merged-into-parent',
      'documentos',
      'impresos-secretaria',
      '/acceso-y-tramites#impresos',
      'page:impresos-y-solicitudes->06-impresos-numerados',
    )
  }

  // Extract legislation PDFs from `/legislacion` (page 248)
  const legisPage = pageById.get(248)
  if (legisPage) {
    const dom = new JSDOM(`<body>${legisPage.content.rendered}</body>`)
    let idx = 1
    for (const a of [...dom.window.document.querySelectorAll('a[href*=".pdf"]')]) {
      const href = a.getAttribute('href') ?? ''
      const label = cleanText(a.innerHTML) || `Normativa oficial ${idx}`
      registerDoc({
        key: `doc:normativa:${idx}`,
        titulo: label.slice(0, 180),
        tipo: 'normativa-oficial',
        codigoPermanente: `normativa-${idx}`,
        sourceUrl: href,
        esVigente: true,
        esTablonRgpd: false,
        familiaSlugs: [],
        programaSlugs: [],
        provenance: {
          sourceKey: `pdf:normativa:${idx}`,
          wpSite: 'main',
          wpId: 248,
          wpOriginalUrl: '/legislacion',
          reglaAplicada: 'page:legislacion->documento-normativa',
        },
      })
      idx++
    }
  }

  type TramiteSpec = {
    slug: string
    titulo: string
    momentoCurso: TargetTramite['momentoCurso']
    orden: number
    paraQuien: string
    plazoResumen: string
    asuntoCorreo?: string
    aviso?: string
    regimen?: TargetTramite['regimenAplicable']
    canal?: TargetTramite['comoPresentarlo']['canalPrincipal']
    canalAlternativoTexto?: string
    enlaceExterno?: string
    plazos?: TargetTramite['plazos']
    costes?: TargetTramite['costes']
    documentacion?: string[]
    normativaTexto?: string
    relacionados?: string[]
    rootPageId: number
    childPageIds?: number[]
    formMatch?: RegExp
  }

  const ACCESO_CALL_PAGE_IDS = [18324, 18326, 18305, 18309, 18296, 18293, 18302, 18299]

  const TRAMITE_SPECS: TramiteSpec[] = [
    // 01 — Antes de entrar
    {
      slug: 'requisitos-de-acceso',
      titulo: 'Requisitos de acceso, acceso directo y estudios en el extranjero',
      momentoCurso: 'antes-de-entrar',
      orden: 10,
      paraQuien: 'Futuros estudiantes que quieren cursar un ciclo formativo de grado superior',
      plazoResumen: 'Consulta permanente · Solicitud en junio',
      canal: 'raices',
      canalAlternativoTexto: 'Ir a la Secretaría Virtual de Raíces',
      enlaceExterno: 'https://raices.madrid.org/secretariavirtual/',
      relacionados: ['prueba-de-acceso', 'admision', 'adaptacion-de-las-pruebas'],
      rootPageId: 1272,
      childPageIds: [1305, 13940],
    },
    {
      slug: 'prueba-de-acceso',
      titulo: 'Prueba de acceso (parte general y parte específica)',
      momentoCurso: 'antes-de-entrar',
      orden: 20,
      paraQuien: 'Aspirantes sin titulación de acceso directo o que concurren por vía de prueba',
      plazoResumen: 'Inscripción en junio · Exámenes a primeros de julio',
      asuntoCorreo: 'SOL_PRUEBA_ACCESO_APELLIDOS y NOMBRE',
      canal: 'raices',
      canalAlternativoTexto: 'Ir a la Secretaría Virtual de Raíces',
      enlaceExterno: 'https://raices.madrid.org/secretariavirtual/',
      relacionados: ['requisitos-de-acceso', 'adaptacion-de-las-pruebas', 'admision'],
      rootPageId: 1274,
      childPageIds: [13882, 1299],
      formMatch: /parte general prueba/i,
    },
    {
      slug: 'adaptacion-de-las-pruebas',
      titulo: 'Adaptación de tiempo y medios en las pruebas de acceso',
      momentoCurso: 'antes-de-entrar',
      orden: 30,
      paraQuien: 'Aspirantes con necesidades específicas de apoyo educativo acreditadas',
      plazoResumen: 'Junto con la solicitud de inscripción a la prueba',
      asuntoCorreo: 'SOL_ADAPTACION_PRUEBA_APELLIDOS y NOMBRE',
      relacionados: ['prueba-de-acceso', 'admision'],
      rootPageId: 18360,
      childPageIds: [18362],
    },
    // 02 — Admisión
    {
      slug: 'admision',
      titulo: 'Admisión 2026-27 · Calendario, plazas y solicitud',
      momentoCurso: 'admision',
      orden: 40,
      paraQuien: 'Nuevos estudiantes de ciclos formativos de grado superior',
      plazoResumen: 'Del 15 al 26 de junio de 2026',
      canal: 'raices',
      canalAlternativoTexto: 'Ir a la Secretaría Virtual de Raíces',
      enlaceExterno: 'https://raices.madrid.org/secretariavirtual/',
      plazos: [
        {
          supuesto: 'Presentación telemática de solicitudes de admisión',
          textoPlazo: 'Del 15 al 26 de junio de 2026',
          inicio: '2026-06-15T09:00:00.000Z',
          fin: '2026-06-26T23:59:00.000Z',
        },
        {
          supuesto: 'Matriculación de estudiantes admitidos',
          textoPlazo: 'Del 15 al 22 de julio de 2026',
          inicio: '2026-07-15T09:00:00.000Z',
          fin: '2026-07-22T14:00:00.000Z',
        },
      ],
      relacionados: ['requisitos-de-acceso', 'prueba-de-acceso', 'matricula'],
      rootPageId: ACCESO_CALL_PAGE_IDS[0],
      childPageIds: ACCESO_CALL_PAGE_IDS.slice(1),
    },
    {
      slug: 'reingreso-o-traslado-admision',
      titulo: 'Solicitudes de reingreso o traslado de expediente en admisión',
      momentoCurso: 'admision',
      orden: 45,
      paraQuien: 'Estudiantes procedentes de otra escuela de arte o antiguos estudiantes que retoman estudios',
      plazoResumen: 'Plazo anual de admisión en junio / julio',
      asuntoCorreo: 'SOL_REINGRESO_TRASLADO_APELLIDOS y NOMBRE_CICLO',
      relacionados: ['admision', 'traslado-de-expediente', 'convalidaciones'],
      rootPageId: 18317,
    },
    // 03 — Matrícula y pagos
    {
      slug: 'matricula',
      titulo: 'Matrícula, tasas, bonificaciones y seguro escolar',
      momentoCurso: 'matricula-y-pagos',
      orden: 50,
      paraQuien: 'Estudiantes admitidos de nuevo ingreso y estudiantes que promocionan o repiten',
      plazoResumen: 'Julio (ordinaria) y septiembre (vacantes)',
      asuntoCorreo: 'MATRICULA_APELLIDOS y NOMBRE_CURSO_CICLO',
      canal: 'raices',
      canalAlternativoTexto: 'Ir a la Secretaría Virtual de Raíces',
      enlaceExterno: 'https://raices.madrid.org/secretariavirtual/',
      costes: {
        conceptos: [
          { concepto: 'Matrícula curso completo', importe: '400 €' },
          { concepto: 'Repetición de módulo suelto', importe: '120 €' },
          { concepto: 'Seguro escolar obligatorio (menores de 28 años)', importe: '1,12 €' },
        ],
        formaPago: 'Modelo 030 de la Comunidad de Madrid · pago único o fraccionado',
      },
      documentacion: [
        'Copia del DNI, NIE o pasaporte por ambas caras',
        'Justificante de abono del Modelo 030 (o acreditación de exención/bonificación)',
        'Justificante de pago del Seguro Escolar (menores de 28 años)',
      ],
      relacionados: ['beca-del-ministerio', 'anulacion-de-matricula', 'devolucion-de-precios-publicos'],
      rootPageId: 14324,
      childPageIds: [8738, 14352, 14379, 14341],
      formMatch: /modelo 030/i,
    },
    {
      slug: 'beca-del-ministerio',
      titulo: 'Beca general del Ministerio de Educación',
      momentoCurso: 'matricula-y-pagos',
      orden: 60,
      paraQuien: 'Estudiantes matriculados en ciclos formativos de grado superior',
      plazoResumen: 'Convocatoria anual de primavera del Ministerio',
      canal: 'sede-mec',
      canalAlternativoTexto: 'Ir a la Sede Electrónica del Ministerio de Educación',
      enlaceExterno: 'https://www.becaseducacion.gob.es/',
      relacionados: ['matricula', 'devolucion-de-precios-publicos'],
      rootPageId: 8744,
    },
    // 04 — Durante el curso
    {
      slug: 'credenciales-roble-y-aula-virtual',
      titulo: 'Credenciales de Roble-Raíces y Aula Virtual',
      momentoCurso: 'durante-el-curso',
      orden: 70,
      paraQuien: 'Estudiantes matriculados y familias de estudiantes menores de edad',
      plazoResumen: 'Abierto durante todo el curso',
      asuntoCorreo: 'SOL_CREDENCIALES_ROBLE_APELLIDOS y NOMBRE_CURSO_CICLO',
      relacionados: ['matricula', 'nombre-sentido'],
      rootPageId: 14386,
    },
    {
      slug: 'convalidaciones',
      titulo: 'Convalidaciones de módulos',
      momentoCurso: 'durante-el-curso',
      orden: 80,
      paraQuien: 'Estudiantes matriculados con estudios superiores o de artes plásticas previos',
      plazoResumen: 'Primer mes desde el inicio de las clases (septiembre – octubre)',
      asuntoCorreo: 'SOL_CONVALIDAR_ESCUELA_APELLIDOS y NOMBRE_CURSO_CICLO',
      plazos: [
        {
          supuesto: 'Presentación de solicitudes de convalidación',
          textoPlazo: 'Hasta el 15 de octubre del curso vigente',
          inicio: '2026-09-10T09:00:00.000Z',
          fin: '2026-10-15T23:59:00.000Z',
        },
      ],
      documentacion: [
        'Solicitud oficial firmada indicando los módulos a convalidar',
        'Certificación académica oficial de los estudios previos superados',
        'Programas o guías docentes sellados por el centro de origen (cuando resuelve el Ministerio/Consejería)',
      ],
      relacionados: ['exencion-de-modulos-y-fct', 'matricula'],
      rootPageId: 8751,
      childPageIds: [13798, 13796, 13793],
      formMatch: /convalidaci[oó]n/i,
    },
    {
      slug: 'exencion-de-modulos-y-fct',
      titulo: 'Exención de módulos y de prácticas en empresa (FCT)',
      momentoCurso: 'durante-el-curso',
      orden: 90,
      paraQuien: 'Estudiantes con al menos un año de experiencia laboral acreditada relacionada con el ciclo',
      plazoResumen: 'Al menos un mes antes del inicio del periodo de prácticas',
      asuntoCorreo: 'SOL_EXENCION_FCT_APELLIDOS y NOMBRE_CICLO',
      documentacion: [
        'Certificado de la Tesorería General de la Seguridad Social (vida laboral)',
        'Contrato de trabajo o certificación de la empresa detallando actividades desarrolladas',
      ],
      relacionados: ['convalidaciones', 'proyecto-final'],
      rootPageId: 8759,
      formMatch: /exenci[oó]n/i,
    },
    {
      slug: 'renunciar-a-convocatorias',
      titulo: 'Renunciar a convocatorias de evaluación',
      momentoCurso: 'durante-el-curso',
      orden: 100,
      paraQuien: 'Estudiantes matriculados con causa justificada (enfermedad, obligaciones laborales o personales graves)',
      plazoResumen: '1.ª convocatoria de junio: hasta el 31 de marzo',
      asuntoCorreo: 'SOL_RENUNCIA_CONVOCATORIA_APELLIDOS y NOMBRE_CURSO_CICLO',
      plazos: [
        {
          supuesto: '1.ª convocatoria ordinaria',
          textoPlazo: 'Hasta un mes antes de la evaluación final ordinaria',
          inicio: '2026-10-01T09:00:00.000Z',
          fin: '2027-03-31T23:59:00.000Z',
        },
      ],
      relacionados: ['anulacion-de-matricula', 'convocatoria-extraordinaria'],
      rootPageId: 8766,
      formMatch: /renuncia/i,
    },
    {
      slug: 'anulacion-de-matricula',
      titulo: 'Anulación de matrícula',
      momentoCurso: 'durante-el-curso',
      orden: 110,
      paraQuien: 'Estudiantes matriculados en la escuela que no vayan a cursar el año académico',
      plazoResumen: 'Hasta el 31 de octubre (1.º y 2.º) · 15 de enero (Proyecto final LOGSE)',
      asuntoCorreo: 'SOL_ANULACION_MATRICULA_APELLIDOS y NOMBRE_CURSO_CICLO',
      aviso:
        'Si anulas la matrícula de primer curso, pierdes la reserva de plaza: para volver tendrás que participar de nuevo en el proceso de admisión.',
      plazos: [
        {
          supuesto: '1.º y 2.º curso (incluido Proyecto integrado LOE)',
          textoPlazo: 'Hasta el 31 de octubre del curso',
          inicio: '2026-09-15T09:00:00.000Z',
          fin: '2026-10-31T23:59:00.000Z',
        },
        {
          supuesto: 'Proyecto Fin de Ciclo (LOGSE)',
          textoPlazo: 'Hasta el 15 de enero',
          inicio: '2026-10-15T09:00:00.000Z',
          fin: '2027-01-15T23:59:00.000Z',
        },
      ],
      normativaTexto: 'Orden 1125/2022 de evaluación y permanencia en Artes Plásticas y Diseño',
      relacionados: ['renunciar-a-convocatorias', 'devolucion-de-precios-publicos', 'matricula'],
      rootPageId: 8763,
      formMatch: /anulaci[oó]n/i,
    },
    {
      slug: 'reclamar-una-calificacion',
      titulo: 'Reclamar una calificación',
      momentoCurso: 'durante-el-curso',
      orden: 120,
      paraQuien: 'Estudiantes o aspirantes en desacuerdo con una calificación final o de prueba de acceso',
      plazoResumen: '3 días hábiles desde la comunicación oficial de la nota',
      asuntoCorreo: 'RECLAMACION_NOTA_APELLIDOS y NOMBRE_ASIGNATURA',
      plazos: [
        {
          supuesto: 'Evaluaciones finales y pruebas de acceso',
          textoPlazo: '3 días hábiles desde que se comunica la nota',
          inicio: '2026-09-01T09:00:00.000Z',
          fin: '2027-07-15T23:59:00.000Z',
        },
      ],
      relacionados: ['convocatoria-extraordinaria', 'pasar-de-curso'],
      rootPageId: 8785,
      formMatch: /reclamaci[oó]n/i,
    },
    {
      slug: 'convocatoria-extraordinaria',
      titulo: 'Convocatoria extraordinaria (5.ª convocatoria)',
      momentoCurso: 'durante-el-curso',
      orden: 130,
      paraQuien: 'Estudiantes que hayan agotado las cuatro convocatorias ordinarias de un módulo',
      plazoResumen: 'Tras la publicación de actas finales',
      asuntoCorreo: 'SOL_EXTRAORDINARIA_APELLIDOS y NOMBRE_CICLO',
      relacionados: ['renunciar-a-convocatorias', 'reclamar-una-calificacion'],
      rootPageId: 14447,
      formMatch: /extraordinaria/i,
    },
    {
      slug: 'pasar-de-curso',
      titulo: 'Pasar de curso (promoción a segundo con módulos pendientes)',
      momentoCurso: 'durante-el-curso',
      orden: 140,
      paraQuien: 'Estudiantes de primer curso con algún módulo pendiente tras la evaluación final',
      plazoResumen: 'Aplicación automática en evaluación de junio',
      relacionados: ['matricula', 'reclamar-una-calificacion'],
      rootPageId: 8789,
    },
    {
      slug: 'traslado-de-expediente',
      titulo: 'Traslado de expediente',
      momentoCurso: 'durante-el-curso',
      orden: 150,
      paraQuien: 'Estudiantes que continúan sus estudios en otra Escuela de Arte o solicitan admisión por traslado',
      plazoResumen: 'En el periodo de admisión del centro de destino',
      asuntoCorreo: 'SOL_TRASLADO_EXPEDIENTE_APELLIDOS y NOMBRE_CICLO',
      relacionados: ['certificados', 'reingreso-o-traslado-admision'],
      rootPageId: 14430,
      formMatch: /traslado/i,
    },
    {
      slug: 'nombre-sentido',
      titulo: 'Cambio a nombre sentido en la documentación interna',
      momentoCurso: 'durante-el-curso',
      orden: 160,
      paraQuien: 'Estudiantes trans o no binarios matriculados en el centro',
      plazoResumen: 'Abierto durante todo el curso',
      asuntoCorreo: 'SOL_NOMBRE_SENTIDO_APELLIDOS_CICLO',
      relacionados: ['credenciales-roble-y-aula-virtual'],
      rootPageId: 14403,
      formMatch: /nombre sentido/i,
    },
    {
      slug: 'proyecto-final',
      titulo: 'Proyecto final (normativa, anteproyecto y defensa)',
      momentoCurso: 'durante-el-curso',
      orden: 165,
      paraQuien: 'Estudiantes de último curso que matriculan el Proyecto Final de Ciclo (LOGSE)',
      plazoResumen: 'Convocatorias de otoño y primavera (ver Tablón)',
      asuntoCorreo: 'PFC_ANTEPROYECTO_APELLIDOS y NOMBRE_CICLO',
      regimen: 'solo-logse',
      relacionados: ['exencion-de-modulos-y-fct', 'titulo'],
      rootPageId: 320,
    },
    // 05 — Al terminar
    {
      slug: 'titulo',
      titulo: 'Solicitud del título oficial de Técnico Superior',
      momentoCurso: 'al-terminar',
      orden: 170,
      paraQuien: 'Estudiantes que han superado todos los módulos, las prácticas (FCT) y el proyecto final/integrado',
      plazoResumen: 'Abierto permanentemente al finalizar los estudios',
      asuntoCorreo: 'SOL_TITULO_APELLIDOS y NOMBRE_CICLO',
      costes: {
        conceptos: [
          { concepto: 'Expedición título Técnico Superior (tarifa normal)', importe: '52,93 €' },
          { concepto: 'Familia numerosa categoría general (50 %)', importe: '26,46 €' },
          { concepto: 'Familia numerosa especial / discapacidad ≥ 33 %', importe: 'Exento (0 €)' },
        ],
        formaPago: 'Modelo 030 de tasas por expedición de títulos académicos',
      },
      documentacion: [
        'Impreso 11 de solicitud de título cumplimentado y firmado',
        'Copia del DNI, NIE o pasaporte en vigor',
        'Ejemplar para la Administración del Modelo 030 abonado',
      ],
      relacionados: ['certificados', 'estudios-superiores-y-pau', 'devolucion-de-precios-publicos'],
      rootPageId: 8798,
      childPageIds: [14478, 14481, 14484],
      formMatch: /t[ií]tulo/i,
    },
    {
      slug: 'certificados',
      titulo: 'Certificados académicos y de matrícula',
      momentoCurso: 'al-terminar',
      orden: 180,
      paraQuien: 'Estudiantes actuales y antiguos estudiantes de la escuela',
      plazoResumen: 'Abierto todo el curso · Entrega en 3–5 días lectivos',
      asuntoCorreo: 'SOL_CERTIFICADO_APELLIDOS y NOMBRE_CICLO',
      relacionados: ['titulo', 'traslado-de-expediente'],
      rootPageId: 14439,
      formMatch: /certificado/i,
    },
    {
      slug: 'estudios-superiores-y-pau',
      titulo: 'Estudios superiores, universidad y matrícula en la PAU',
      momentoCurso: 'al-terminar',
      orden: 190,
      paraQuien: 'Titulados o estudiantes de último curso que desean acceder a grados universitarios o EEAASS',
      plazoResumen: 'Inscripción PAU en mayo (ordinaria) y junio (extraordinaria)',
      asuntoCorreo: 'INSCRIPCION_PAU_APELLIDOS y NOMBRE_CICLO',
      relacionados: ['titulo', 'certificados'],
      rootPageId: 14354,
      childPageIds: [14360, 18183],
    },
    {
      slug: 'devolucion-de-precios-publicos',
      titulo: 'Devolución de precios públicos y tasas',
      momentoCurso: 'al-terminar',
      orden: 200,
      paraQuien: 'Personas que abonaron tasas o precios públicos por error, duplicidad o concesión posterior de beca',
      plazoResumen: 'Abierto tras la resolución de beca o pago indebido',
      asuntoCorreo: 'SOL_DEVOLUCION_TASAS_APELLIDOS y NOMBRE',
      relacionados: ['matricula', 'beca-del-ministerio', 'anulacion-de-matricula'],
      rootPageId: 14407,
      childPageIds: [14409, 14412, 14416],
      formMatch: /devoluci[oó]n/i,
    },
  ]

  const tramites: TargetTramite[] = []
  for (const spec of TRAMITE_SPECS) {
    const rootP = pageById.get(spec.rootPageId)
    if (!rootP) continue
    const canon = `/acceso-y-tramites/${spec.slug}`
    recordPageEs(rootP, 'transformed', 'tramites', spec.slug, canon, 'page:secretaria-acceso->tramite')
    addRedirect(`/secretaria/tramites/${spec.slug}`, canon, 'ia-v1.5:secretaria->acceso-y-tramites')
    addRedirect(`/secretaria/${spec.slug}`, canon, 'ia-v1.5:secretaria->acceso-y-tramites')

    const casuisticas: TargetTramite['casuisticas'] = []
    for (const cid of spec.childPageIds ?? []) {
      const cp = pageById.get(cid)
      if (!cp) continue
      recordPageEs(
        cp,
        'merged-into-parent',
        'tramites',
        spec.slug,
        `${canon}#${cp.slug}`,
        'page:subcaso->tramite.casuisticas',
      )
      casuisticas.push({
        titulo: normalizeStudentVocab(cleanText(cp.title.rendered)),
        instruccionesHtml: normalizeStudentVocab(cp.content.rendered),
        impresosUrls: [],
      })
    }

    const matchedFormDocs = spec.formMatch
      ? allForms.filter((f) => spec.formMatch!.test(f.label))
      : []
    const matchedForms = matchedFormDocs.map((f) => f.url)
    const impresoHeader = matchedFormDocs[0]
      ? `${matchedFormDocs[0].numero} · ${matchedFormDocs[0].label.replace(/^\d{1,2}\s*[.·-]\s*/, '')}`
      : 'Según supuesto / sin impreso previo'
    const canalHeader =
      spec.canal === 'raices'
        ? 'Secretaría Virtual de Raíces'
        : spec.canal === 'sede-mec'
          ? 'Sede Electrónica del Ministerio'
          : 'Por correo a escuela@artediez.es'

    tramites.push({
      slug: spec.slug,
      titulo: spec.titulo,
      momentoCurso: spec.momentoCurso,
      orden: spec.orden,
      regimenAplicable: spec.regimen ?? 'todos',
      resumen: normalizeStudentVocab(cleanText(rootP.content.rendered)).slice(0, 260),
      paraQuien: spec.paraQuien,
      datosClave: [
        { etiqueta: 'Plazo', valor: spec.plazoResumen },
        { etiqueta: 'Impreso', valor: impresoHeader },
        { etiqueta: 'Se presenta', valor: canalHeader },
      ],
      aviso: spec.aviso,
      casuisticas,
      plazos: spec.plazos ?? [],
      requisitosHtml: normalizeStudentVocab(rootP.content.rendered),
      costes: spec.costes,
      impresosUrls: matchedForms,
      documentacionPresentar: spec.documentacion ?? [],
      comoPresentarlo: {
        canalPrincipal: spec.canal ?? 'correo',
        emailDestino: 'escuela@artediez.es',
        asuntoCorreo: spec.asuntoCorreo,
        canalAlternativoTexto: spec.canalAlternativoTexto,
        enlaceExterno: spec.enlaceExterno,
        instruccionesHtml: normalizeStudentVocab(rootP.content.rendered),
      },
      quePasaDespuesHtml:
        '<p>Secretaría revisa la documentación y se pone en contacto contigo por correo electrónico en caso de requerir subsanación o para comunicarte la resolución.</p>',
      normativaTexto: spec.normativaTexto,
      normativaUrls: [],
      tramitesRelacionadosSlugs: spec.relacionados ?? [],
      provenance: {
        sourceKey: `page:main:${rootP.id}`,
        wpSite: 'main',
        wpId: rootP.id,
        wpOriginalUrl: pathOf(rootP.link),
        reglaAplicada: `page:tree->tramite(${1 + casuisticas.length} nodos)`,
        createdAt: isoDate(rootP.date_gmt),
        updatedAt: isoDate(rootP.modified_gmt ?? rootP.date_gmt),
      },
    })
  }

  /* -------------------------------------------------------------- 8. Evaluations Calendar (/estudiantes/calendario) */
  const hitosCalendario: TargetHitoCalendario[] = []
  const evalPage = pageById.get(18637)
  if (evalPage) {
    recordPageEs(
      evalPage,
      'transformed',
      'hitos-calendario',
      'evaluaciones-2026-27',
      '/estudiantes/calendario',
      'page:calendario-evaluaciones->hitos-calendario',
    )
    hitosCalendario.push(
      {
        key: 'hito:eval-loe-2o-2026-27',
        titulo: 'Convocatoria 1ª Ordinaria · Módulos de 2.º curso ciclos LOE',
        cursoAcademico: '2026-27',
        categoriaHito: 'evaluacion-1a-ordinaria',
        alcanceRegimen: 'solo-loe-2o',
        fechaInicio: '2027-04-23T09:00:00.000Z',
        ventanaReclamaciones: {
          inicio: '2027-04-26T09:00:00.000Z',
          fin: '2027-04-28T14:00:00.000Z',
          notasPlazo: '26, 27 y 28 de abril de 2027',
        },
        descripcionHtml:
          '<p>Evaluación de todos los módulos excepto Proyecto integrado y FCT de los segundos cursos de los ciclos LOE (Animación, Fotografía, Gráfica impresa, Gráfica interactiva e Ilustración).</p>',
        provenance: {
          sourceKey: 'page:main:18637:loe',
          wpSite: 'main',
          wpId: 18637,
          wpOriginalUrl: pathOf(evalPage.link),
          reglaAplicada: 'page:calendario-evaluaciones->hito-loe',
        },
      },
      {
        key: 'hito:eval-ord1-todos-2026-27',
        titulo: 'Convocatoria 1ª Ordinaria · 1.º y 2.º de todos los ciclos (+ PI y FCT LOE)',
        cursoAcademico: '2026-27',
        categoriaHito: 'evaluacion-1a-ordinaria',
        alcanceRegimen: 'todos',
        fechaInicio: '2027-06-07T09:00:00.000Z',
        ventanaReclamaciones: {
          inicio: '2027-06-08T09:00:00.000Z',
          fin: '2027-06-10T14:00:00.000Z',
          notasPlazo: '8, 9 y 10 de junio de 2027',
        },
        descripcionHtml: '<p>Evaluación ordinaria final de primeros y segundos cursos de todos los ciclos formativos.</p>',
        provenance: {
          sourceKey: 'page:main:18637:ord1',
          wpSite: 'main',
          wpId: 18637,
          wpOriginalUrl: pathOf(evalPage.link),
          reglaAplicada: 'page:calendario-evaluaciones->hito-ordinaria-1',
        },
      },
      {
        key: 'hito:eval-ord2-todos-2026-27',
        titulo: 'Convocatoria 2ª Ordinaria / Extraordinaria · Todos los ciclos',
        cursoAcademico: '2026-27',
        categoriaHito: 'evaluacion-2a-ordinaria',
        alcanceRegimen: 'todos',
        fechaInicio: '2027-06-18T09:00:00.000Z',
        descripcionHtml: normalizeStudentVocab(evalPage.content.rendered),
        provenance: {
          sourceKey: 'page:main:18637:ord2',
          wpSite: 'main',
          wpId: 18637,
          wpOriginalUrl: pathOf(evalPage.link),
          reglaAplicada: 'page:calendario-evaluaciones->hito-ordinaria-2',
        },
      },
    )
  }

  /* -------------------------------------------------------------- 9. Partners Erasmus+ from page 1016 */
  const partners: TargetPartner[] = []
  const partnersPage = pageById.get(1016)
  if (partnersPage) {
    recordPageEs(
      partnersPage,
      'transformed',
      'partners',
      'all',
      '/internacional/centros-asociados',
      'page:centros-asociados->partners',
    )
    addRedirect('/internacional/partners', '/internacional/centros-asociados', 'ia-v1.5:centros-asociados')
    const lines = partnersPage.content.rendered
      .replace(/<(?:br|\/p|\/li|\/h\d)[^>]*>/gi, '\n')
      .replace(/<[^>]+>/g, ' ')
      .split('\n')
      .map((l) => l.replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim())
      .filter(Boolean)

    const COUNTRIES = new Set([
      'ALEMANIA', 'AUSTRIA', 'BÉLGICA', 'BELGICA', 'BULGARIA', 'CHIPRE', 'CROACIA',
      'DINAMARCA', 'ESLOVAQUIA', 'ESLOVENIA', 'ESTONIA', 'FINLANDIA', 'FRANCIA', 'GRECIA',
      'HUNGRÍA', 'HUNGRIA', 'IRLANDA', 'ITALIA', 'LETONIA', 'LITUANIA', 'MALTA',
      'PAÍSES BAJOS', 'PAISES BAJOS', 'HOLANDA', 'POLONIA', 'PORTUGAL', 'REINO UNIDO',
      'REPÚBLICA CHECA', 'REPUBLICA CHECA', 'RUMANÍA', 'RUMANIA', 'SUECIA', 'TURQUÍA', 'TURQUIA',
    ])
    let currentCountry = 'Europa'
    const seenPartnerSlugs = new Set<string>()
    for (const line of lines) {
      const up = line.toUpperCase().replace(/[:.]+$/, '').trim()
      if (COUNTRIES.has(up)) {
        currentCountry = up.charAt(0) + up.slice(1).toLowerCase()
        continue
      }
      if (line.length < 6 || /^centros asociados/i.test(line)) continue
      const pSlug = slugify(line).slice(0, 70)
      if (!pSlug || seenPartnerSlugs.has(pSlug)) continue
      seenPartnerSlugs.add(pSlug)
      const cityMatch = line.match(/[.,(]\s*([A-ZÁÉÍÓÚÑa-záéíóúñ -]{3,25})\)?$/)
      partners.push({
        slug: pSlug,
        nombre: line,
        pais: currentCountry,
        ciudad: cityMatch?.[1]?.trim(),
        familiaSlugs: FAMILIAS_BASE.map((f) => f.slug),
        activo: true,
        provenance: {
          sourceKey: `partner:${pSlug}`,
          wpSite: 'main',
          wpId: 1016,
          wpOriginalUrl: '/internacional/centros-asociados-partners',
          reglaAplicada: 'page:centros-asociados->partner',
        },
      })
    }
  }

  /* -------------------------------------------------------------- 10. Institutional Pages (IA v1.5 Sitemap) + Route Containers */
  const ROUTE_CONTAINERS: Record<number, string> = {
    568: '/',
    2206: '/buscar',
    2513: '/#boletin',
    18780: '/',
    1030: '/actualidad',
    955: '/estudios',
    201: '/actualidad?tipo=convocatorias-y-premios',
    2343: '/proyectos',
    261: '/acceso-y-tramites',
    8736: '/acceso-y-tramites',
  }
  for (const [idStr, dest] of Object.entries(ROUTE_CONTAINERS)) {
    const rp = pageById.get(Number(idStr))
    if (rp) recordPageEs(rp, 'route-container', undefined, undefined, dest, 'page:system-route-container')
  }

  const INSTITUTIONAL_PAGES: {
    wpId?: number
    slug: string
    parentSlug?: string
    seccionMenu: TargetPage['seccionMenu']
    tituloOverride?: string
    entradilla?: string
    canon: string
    enPageId?: number
    bloqueCierre?: TargetPage['bloqueCierreVariante']
    fallbackHtml?: string
  }[] = [
    // Root sections
    {
      wpId: 5,
      slug: 'escuela',
      seccionMenu: 'escuela',
      tituloOverride: 'Escuela',
      entradilla: 'Un centro público en Madrid donde se enseñan Artes Plásticas y Diseño desde 1871.',
      canon: '/escuela',
      enPageId: 3655,
      bloqueCierre: 'contacto',
    },
    {
      slug: 'estudiantes',
      seccionMenu: 'estudiantes',
      tituloOverride: 'Estudiantes',
      entradilla: 'Lo que necesitas durante el curso: tablón, horarios, calendario, proyecto final, prácticas y servicios.',
      canon: '/estudiantes',
      bloqueCierre: 'tramites',
      fallbackHtml:
        '<p>Punto de encuentro para estudiantes matriculados en Artediez: consulta el Tablón oficial de Secretaría y Jefatura, los horarios por grupo, el calendario escolar y de evaluaciones, la normativa de Proyecto final y Prácticas (FCT) y el acceso a Roble-Raíces y Aula Virtual.</p>',
    },
    {
      wpId: 479,
      slug: 'internacional',
      seccionMenu: 'internacional',
      tituloOverride: 'Internacional',
      entradilla: 'Erasmus+ y movilidad para estudiantes y profesorado, de ida y de vuelta.',
      canon: '/internacional',
      enPageId: 3618,
      bloqueCierre: 'secretaria',
    },
    // Escuela subpages (`/escuela/...`)
    {
      slug: 'instalaciones-y-talleres',
      parentSlug: 'escuela',
      seccionMenu: 'escuela',
      tituloOverride: 'Instalaciones y talleres',
      entradilla: 'Talleres de grabado, patronaje, prototipos, plató fotográfico, biblioteca y salón de actos.',
      canon: '/escuela/instalaciones-y-talleres',
      bloqueCierre: 'contacto',
      fallbackHtml:
        '<p>La escuela cuenta con talleres específicos para cada familia profesional, plató de fotografía e iluminación, aulas de medios informáticos, biblioteca especializada y salón de actos.</p>',
    },
    {
      slug: 'equipo-y-departamentos',
      parentSlug: 'escuela',
      seccionMenu: 'escuela',
      tituloOverride: 'Equipo y departamentos',
      entradilla: 'Equipo directivo, coordinación y los once departamentos didácticos de la escuela.',
      canon: '/escuela/equipo-y-departamentos',
      bloqueCierre: 'contacto',
      fallbackHtml:
        '<p>El claustro de profesorado de Artediez se organiza en cinco departamentos de especialidad artística y seis departamentos transversales y de coordinación.</p>',
    },
    {
      wpId: 248,
      slug: 'transparencia',
      parentSlug: 'escuela',
      seccionMenu: 'escuela',
      tituloOverride: 'Transparencia, legislación y normativa',
      canon: '/escuela/transparencia',
      enPageId: 3515,
      bloqueCierre: 'contacto',
    },
    {
      wpId: 2,
      slug: 'contacto',
      parentSlug: 'escuela',
      seccionMenu: 'escuela',
      tituloOverride: 'Contacto',
      canon: '/escuela/contacto',
      enPageId: 3623,
      bloqueCierre: 'oculto',
    },
    // Estudiantes subpages (`/estudiantes/...`)
    {
      slug: 'horarios',
      parentSlug: 'estudiantes',
      seccionMenu: 'estudiantes',
      tituloOverride: 'Horarios',
      entradilla: 'Horarios lectivos de los grupos de primer y segundo curso en turnos de mañana y tarde.',
      canon: '/estudiantes/horarios',
      bloqueCierre: 'tramites',
      fallbackHtml:
        '<p>Consulta los horarios actualizados por familia, ciclo, curso y grupo, así como los avisos oficiales de inicio de curso publicados por Jefatura de Estudios en el Tablón.</p>',
    },
    {
      slug: 'calendario',
      parentSlug: 'estudiantes',
      seccionMenu: 'estudiantes',
      tituloOverride: 'Calendario escolar y de evaluaciones',
      canon: '/estudiantes/calendario',
      bloqueCierre: 'tramites',
      fallbackHtml:
        '<p>Fechas clave del curso académico vigente: inicio lectivo, evaluaciones ordinarias y extraordinarias, defensas de proyecto final y plazos de reclamación.</p>',
    },
    {
      slug: 'proyecto-final',
      parentSlug: 'estudiantes',
      seccionMenu: 'estudiantes',
      tituloOverride: 'Proyecto final (PFC)',
      canon: '/estudiantes/proyecto-final',
      bloqueCierre: 'tramites',
      fallbackHtml:
        '<p>Guías, entregas de anteproyecto, seguimiento tutorial y convocatorias de defensa del Proyecto final y Proyecto integrado.</p>',
    },
    {
      slug: 'practicas',
      parentSlug: 'estudiantes',
      seccionMenu: 'estudiantes',
      tituloOverride: 'Prácticas en empresa (FCT)',
      canon: '/estudiantes/practicas',
      bloqueCierre: 'tramites',
      fallbackHtml:
        '<p>La fase de formación práctica en empresas, estudios y talleres acerca a los estudiantes al ejercicio profesional real durante el segundo curso.</p>',
    },
    {
      wpId: 2436,
      slug: 'bolsa-de-empleo',
      parentSlug: 'estudiantes',
      seccionMenu: 'estudiantes',
      tituloOverride: 'Bolsa de empleo',
      canon: '/estudiantes/bolsa-de-empleo',
      bloqueCierre: 'tramites',
    },
    {
      slug: 'biblioteca',
      parentSlug: 'estudiantes',
      seccionMenu: 'estudiantes',
      tituloOverride: 'Biblioteca',
      canon: '/estudiantes/biblioteca',
      bloqueCierre: 'tramites',
      fallbackHtml: biblioPage?.content.rendered ?? '<p>Servicio de biblioteca, mediateca y préstamo para estudiantes y profesorado.</p>',
    },
    {
      slug: 'servicios-digitales',
      parentSlug: 'estudiantes',
      seccionMenu: 'estudiantes',
      tituloOverride: 'Servicios digitales: Roble-Raíces y Aula Virtual',
      canon: '/estudiantes/servicios-digitales',
      bloqueCierre: 'tramites',
      fallbackHtml:
        '<p>Acceso directo a Roble-Raíces (seguimiento académico y secretaría virtual) y al Aula Virtual de EducaMadrid, junto con las instrucciones para solicitar o recuperar credenciales.</p>',
    },
    // Internacional subpages (`/internacional/...`)
    {
      wpId: 985,
      slug: 'erasmus',
      parentSlug: 'internacional',
      seccionMenu: 'internacional',
      tituloOverride: 'Erasmus+ · Carta y política Erasmus',
      canon: '/internacional/erasmus',
      bloqueCierre: 'secretaria',
    },
    {
      wpId: 995,
      slug: 'movilidad-estudiantes',
      parentSlug: 'internacional',
      seccionMenu: 'internacional',
      tituloOverride: 'Movilidad de estudiantes (estudios y prácticas)',
      canon: '/internacional/movilidad-estudiantes',
      bloqueCierre: 'secretaria',
    },
    {
      wpId: 1012,
      slug: 'movilidad-profesorado',
      parentSlug: 'internacional',
      seccionMenu: 'internacional',
      tituloOverride: 'Movilidad de profesorado',
      canon: '/internacional/movilidad-profesorado',
      bloqueCierre: 'secretaria',
    },
    {
      wpId: 1018,
      slug: 'incoming-students',
      parentSlug: 'internacional',
      seccionMenu: 'internacional',
      tituloOverride: 'Incoming students',
      canon: '/internacional/incoming-students',
      enPageId: 3620,
      bloqueCierre: 'secretaria',
    },
    {
      slug: 'centros-asociados',
      parentSlug: 'internacional',
      seccionMenu: 'internacional',
      tituloOverride: 'Centros asociados',
      canon: '/internacional/centros-asociados',
      bloqueCierre: 'secretaria',
      fallbackHtml:
        '<p>Red europea de escuelas superiores de arte y diseño con convenio bilateral Erasmus+ vigente con Artediez.</p>',
    },
    {
      wpId: 1028,
      slug: 'faq',
      parentSlug: 'internacional',
      seccionMenu: 'internacional',
      tituloOverride: 'Preguntas frecuentes Erasmus+',
      canon: '/internacional/faq',
      bloqueCierre: 'secretaria',
    },
    // Footer line: Empresas + Legal
    {
      slug: 'empresas',
      seccionMenu: 'empresas',
      tituloOverride: 'Empresas · Colaborar, acoger prácticas o publicar una oferta',
      entradilla: 'Colaboración con estudios, talleres e instituciones para prácticas formativas (FCT) y bolsa de empleo.',
      canon: '/empresas',
      bloqueCierre: 'contacto',
      fallbackHtml:
        '<p>Las empresas, estudios de diseño y entidades culturales pueden suscribir convenios de prácticas formativas (FCT) o difundir ofertas laborales dirigidas a estudiantes y recién titulados de las cinco familias profesionales de Artediez.</p>',
    },
    {
      wpId: 643,
      slug: 'aviso-legal',
      seccionMenu: 'legal',
      tituloOverride: 'Aviso legal',
      canon: '/aviso-legal',
      bloqueCierre: 'oculto',
    },
    {
      wpId: 647,
      slug: 'privacidad-y-cookies',
      seccionMenu: 'legal',
      tituloOverride: 'Privacidad y cookies',
      canon: '/privacidad-y-cookies',
      bloqueCierre: 'oculto',
    },
    {
      slug: 'accesibilidad',
      seccionMenu: 'legal',
      tituloOverride: 'Declaración de accesibilidad',
      canon: '/accesibilidad',
      bloqueCierre: 'oculto',
      fallbackHtml:
        '<p>La Escuela de Arte Número Diez se compromete a hacer accesible su sitio web de conformidad con el Real Decreto 1112/2018, de 7 de septiembre, sobre accesibilidad de los sitios web y aplicaciones para dispositivos móviles del sector público (objetivo WCAG 2.1 nivel AA / UNE-EN 301 549).</p>',
    },
    {
      wpId: 17747,
      slug: 'plan-regional-contra-las-drogas',
      seccionMenu: 'legal',
      tituloOverride: 'Plan regional contra las drogas',
      canon: '/plan-regional-contra-las-drogas',
      bloqueCierre: 'oculto',
    },
  ]

  addRedirect('/bolsa-empleo', '/estudiantes/bolsa-de-empleo', 'ia-v1.5:bolsa-empleo')
  addRedirect('/informacion-legal', '/aviso-legal', 'ia-v1.5:aviso-legal')
  addRedirect('/politica-de-privacidad', '/privacidad-y-cookies', 'ia-v1.5:privacidad-y-cookies')
  addRedirect('/plan-prevencion-drogas', '/plan-regional-contra-las-drogas', 'ia-v1.5:plan-drogas')

  const pages: TargetPage[] = []
  for (const spec of INSTITUTIONAL_PAGES) {
    const p = spec.wpId ? pageById.get(spec.wpId) : undefined
    const enP = spec.enPageId ? pageEnById.get(spec.enPageId) : undefined
    if (p) {
      recordPageEs(p, 'transformed', 'pages', spec.slug, spec.canon, 'page:institucional->pages')
    }
    pages.push({
      slug: spec.slug,
      parentSlug: spec.parentSlug,
      seccionMenu: spec.seccionMenu,
      titulo: spec.tituloOverride ?? (p ? cleanText(p.title.rendered) : spec.slug),
      tituloEn: enP ? cleanText(enP.title.rendered) : undefined,
      entradilla: spec.entradilla,
      contenidoHtml: normalizeStudentVocab(p?.content.rendered ?? spec.fallbackHtml ?? '<p></p>'),
      contenidoEnHtml: enP?.content.rendered,
      bloqueCierreVariante: spec.bloqueCierre ?? 'secretaria',
      provenance: {
        sourceKey: p ? `page:main:${p.id}` : `page:ia-v1.5:${spec.canon}`,
        wpSite: 'main',
        wpId: p?.id,
        wpOriginalUrl: p ? pathOf(p.link) : spec.canon,
        reglaAplicada: p ? 'page:institucional->pages' : 'ia-v1.5:structural-page',
        createdAt: isoDate(p?.date_gmt),
        updatedAt: isoDate(p?.modified_gmt ?? p?.date_gmt),
      },
    })
  }

  // Record all 44 English pages in ledger + redirects
  for (const ep of pagesEn) {
    const orig = pathOf(ep.link)
    const target = orig.startsWith('/en/courses')
      ? '/en/estudios'
      : orig.startsWith('/en/schools-history')
        ? '/en/escuela#historia'
        : orig.startsWith('/en/home/admission')
          ? '/en/acceso-y-tramites'
          : orig.startsWith('/en/international')
            ? '/en/internacional'
            : '/en'
    ledger.push({
      sourceKey: `page-en:main:${ep.id}`,
      wpSite: 'main',
      kind: 'page-en',
      wpId: ep.id,
      originalUrl: orig,
      title: cleanText(ep.title.rendered),
      disposition: 'merged-into-parent',
      targetCollection: 'localization:en',
      canonicalUrl: target,
      rule: 'page-en:wpml->locale-en+redirect',
    })
    addRedirect(orig, target, 'page-en:wpml->canonical-en')
  }

  /* -------------------------------------------------------------- 11. All 735 Posts across the 7 WordPress blogs */
  const etiquetasMap = new Map<string, TargetEtiqueta>()
  const ensureTag = (slug: string, nombre: string, grupo: TargetEtiqueta['grupoEtiqueta']) => {
    if (!etiquetasMap.has(slug)) etiquetasMap.set(slug, { slug, nombre, grupoEtiqueta: grupo })
    return slug
  }

  const gruposHorarios: TargetGrupoHorario[] = []
  const avisos: TargetAviso[] = []
  const actualidad: TargetActualidad[] = []
  const publicaciones: TargetPublicacion[] = []
  const cursosCortos: TargetCursoCorto[] = []
  const proyectos: TargetProyecto[] = [...prototypeProjects]

  const usedSlugsByColl = new Map<string, Set<string>>()
  const uniqueSlug = (coll: string, base: string, site: string): string => {
    let set = usedSlugsByColl.get(coll)
    if (!set) {
      set = new Set()
      usedSlugsByColl.set(coll, set)
    }
    if (coll === 'proyectos') {
      for (const ex of prototypeProjects) set.add(ex.slug)
    }
    const clean = slugify(decodeURIComponent(base)) || `${coll}-item`
    if (!set.has(clean)) {
      set.add(clean)
      return clean
    }
    const withSite = `${clean}-${site}`
    if (!set.has(withSite)) {
      set.add(withSite)
      return withSite
    }
    let n = 2
    while (set.has(`${clean}-${n}`)) n++
    const candidate = `${clean}-${n}`
    set.add(candidate)
    return candidate
  }

  const inferFamiliasAndProgramas = (site: string, p: WPItem): { familias: string[]; programas: string[] } => {
    const fams = new Set<string>()
    const progs = new Set<string>()
    if (site === 'industrial') fams.add('diseno-producto')
    if (site === 'moda') fams.add('diseno-moda')
    if (site === 'interiores') fams.add('diseno-interiores')
    if (site === 'grafico') fams.add('comunicacion-grafica')

    const termSlugs = [
      ...(p.categories ?? []).map((id) => termBySiteKey.get(`${site}:c:${id}`)?.slug),
      ...(p.tags ?? []).map((id) => termBySiteKey.get(`${site}:t:${id}`)?.slug),
    ].filter((x): x is string => Boolean(x))

    for (const s of termSlugs) {
      if (s === 'grabado' || s === 'grabado-y-estampacion') {
        fams.add('artes-del-libro')
        progs.add('grabado-y-estampacion')
      }
      if (s === 'ilustracion') {
        fams.add('comunicacion-grafica')
        progs.add('ilustracion')
      }
      if (s === 'fotografia' && site !== 'moda') {
        fams.add('comunicacion-grafica')
        progs.add('fotografia')
      }
      if (s === 'grafica-impresa' || s === 'grafica') {
        fams.add('comunicacion-grafica')
        progs.add('grafica-impresa')
      }
      if (s === 'grafica-interactiva') {
        fams.add('comunicacion-grafica')
        progs.add('grafica-interactiva')
      }
      if (s === 'animacion') {
        fams.add('comunicacion-grafica')
        progs.add('animacion')
      }
      if (s === 'diseno-de-mobiliario' || s === 'mobiliario') {
        fams.add('diseno-producto')
        progs.add('mobiliario')
      }
      if (s === 'modelismo-industrial-producto' || s === 'modelismo-industrial' || s === 'modelismoindustrial') {
        fams.add('diseno-producto')
        progs.add('modelismo-industrial')
      }
      if (s === 'modelismo-y-maquetismo' || s === 'maquetismo') {
        fams.add('diseno-producto')
        progs.add('modelismo-y-maquetismo')
      }
      if (s === 'escaparatismo') {
        fams.add('diseno-interiores')
        progs.add('escaparatismo')
      }
      if (s === 'arquitectura-efimera') {
        fams.add('diseno-interiores')
        progs.add('arquitectura-efimera')
      }
      if (s === 'proyectos-y-direccion-de-obras-de-decoracion') {
        fams.add('diseno-interiores')
        progs.add('proyectos-y-direccion-de-obras-de-decoracion')
      }
      if (s === 'estilismo') {
        fams.add('diseno-moda')
        progs.add('estilismo-de-indumentaria')
      }
      if (s === 'modelismo' && site === 'moda') {
        fams.add('diseno-moda')
        progs.add('modelismo-de-indumentaria')
      }
    }
    return { familias: [...fams], programas: [...progs] }
  }

  const detectSeriesTags = (title: string, slug: string): string[] => {
    const out: string[] = []
    const hay = `${title} ${slug}`.toLowerCase()
    if (/supergr[aá]fico/.test(hay)) out.push(ensureTag('supergrafico', 'Supergráfico', 'serie-festival'))
    if (/#?edcd/.test(hay)) out.push(ensureTag('edcd', 'EDCD · Encuentro Diseño y Cultura Digital', 'serie-festival'))
    if (/artediez\s*fest/.test(hay)) out.push(ensureTag('artediezfest', 'ArtediezFest', 'serie-festival'))
    if (/artediez\s*market/.test(hay)) out.push(ensureTag('artediez-market', 'Artediez Market', 'serie-festival'))
    if (/juguetor[ií]a/.test(hay)) out.push(ensureTag('juguetoria', 'Juguetoría', 'serie-festival'))
    if (/dise[ñn]o emergente/.test(hay))
      out.push(ensureTag('mes-diseno-emergente', 'Mes del Diseño Emergente', 'serie-festival'))
    if (/masquelibros|m[aá]s que libros/.test(hay))
      out.push(ensureTag('masquelibros', 'Masquelibros', 'serie-festival'))
    if (/cosentino/.test(hay))
      out.push(ensureTag('cosentino-design-challenge', 'Cosentino Design Challenge', 'serie-festival'))
    return out
  }

  for (const site of SITES) {
    const sitePosts = readJson<WPItem>(site, 'posts')
    for (const p of sitePosts) {
      const title =
        cleanText(p.title.rendered) ||
        decodeURIComponent(p.slug).replace(/[-_]+/g, ' ').trim() ||
        `Entrada ${site} #${p.id}`
      const excerpt = cleanText(p.excerpt.rendered) || cleanText(p.content.rendered).slice(0, 220)
      const pubIso = isoDate(p.date_gmt)
      const modIso = isoDate(p.modified_gmt ?? p.date_gmt)
      const cursoAcad = resolveAcademicYear(pubIso, `${title} ${p.slug}`)
      usedAcademicYears.add(cursoAcad)
      const origUrl = pathOf(p.link)
      const imgUrl = bestMediaUrl(site, p.featured_media)
      const { familias: famSlugs, programas: progSlugs } = inferFamiliasAndProgramas(site, p)
      const seriesTags = detectSeriesTags(title, p.slug)

      const catSlugs = new Set(
        (p.categories ?? []).map((id) => termBySiteKey.get(`${site}:c:${id}`)?.slug).filter(Boolean),
      )

      const override = POST_OVERRIDES[`${site}:${p.slug}`] ?? POST_OVERRIDES[`${site}:${p.id}`]

      // Institutional Google Drive documents extractor
      if (p.slug === 'documentos-institucionales-24-25') {
        const dom = new JSDOM(`<body>${p.content.rendered}</body>`)
        for (const a of [...dom.window.document.querySelectorAll('a[href]')]) {
          const href = a.getAttribute('href') ?? ''
          const lbl = cleanText(a.innerHTML)
          if (!lbl) continue
          const code = /proyecto educativo/i.test(lbl)
            ? 'pec'
            : /convivencia/i.test(lbl)
              ? 'rri-convivencia'
              : /programaci[oó]n general/i.test(lbl)
                ? 'pga'
                : /memoria/i.test(lbl)
                  ? 'memoria-anual'
                  : 'plan-digital'
          registerDoc({
            key: `doc:inst:${code}`,
            titulo: lbl,
            tipo: 'institucional-centro',
            codigoPermanente: code,
            cursoAcademico: '2026-27',
            sourceUrl: href,
            esVigente: true,
            esTablonRgpd: false,
            familiaSlugs: [],
            programaSlugs: [],
            provenance: {
              sourceKey: `doc:inst:${code}`,
              wpSite: 'main',
              wpId: p.id,
              wpOriginalUrl: origUrl,
              reglaAplicada: 'post:documentos-institucionales->documento-codigo-permanente',
            },
          })
        }
      }

      // Class schedules extractor (`/blog/horario-grupos-de-primero` & `2o`)
      if (override?.kind === 'horario-source') {
        const dom = new JSDOM(`<body>${p.content.rendered}</body>`)
        for (const a of [...dom.window.document.querySelectorAll('a[href]')]) {
          const lbl = cleanText(a.innerHTML)
          const href = a.getAttribute('href') ?? ''
          const parsed = matchProgramaFromScheduleLabel(lbl)
          if (!parsed) continue
          const gKey = `horario:2026-27:${parsed.programaSlug}:${parsed.curso}:${parsed.letra}`
          if (!gruposHorarios.some((g) => g.key === gKey)) {
            const progDef = programasReglados.find((pr) => pr.slug === parsed.programaSlug)
            const turno: 'manana' | 'tarde' =
              parsed.letra === 'B' && progDef?.turnos.includes('tarde') ? 'tarde' : (progDef?.turnos[0] ?? 'manana')
            const sampleCells: TargetGrupoHorario['celdas'] =
              parsed.programaSlug === 'grafica-impresa' && parsed.curso === '1' && parsed.letra === 'A'
                ? [
                    { dia: 'L', codigoTramo: 'M1', subgrupo: 'completo', moduloNombre: 'Fundamentos del diseño gráfico', aula: 'Aula 1.2' },
                    { dia: 'L', codigoTramo: 'M2', subgrupo: 'completo', moduloNombre: 'Fundamentos del diseño gráfico', aula: 'Aula 1.2' },
                    { dia: 'M', codigoTramo: 'M1', subgrupo: 'G1', moduloNombre: 'Medios informáticos', aula: 'Aula Mac 1' },
                    { dia: 'M', codigoTramo: 'M1', subgrupo: 'G2', moduloNombre: 'Fotografía', aula: 'Plató 1' },
                    { dia: 'X', codigoTramo: 'M3', subgrupo: 'completo', moduloNombre: 'Historia de la imagen gráfica', aula: 'Aula 0.3' },
                  ]
                : []
            gruposHorarios.push({
              key: gKey,
              cursoAcademico: '2026-27',
              programaSlug: parsed.programaSlug,
              curso: parsed.curso,
              letraGrupo: parsed.letra,
              turno,
              tutorSlug: 'docente-demo-grafica',
              estadoPublicacion: 'provisional',
              enlaceExternoLegacy: href,
              celdas: sampleCells,
              provenance: {
                sourceKey: `horario:${p.id}:${gKey}`,
                wpSite: 'main',
                wpId: p.id,
                wpOriginalUrl: origUrl,
                reglaAplicada: 'post:horarios-grupos->grupo-horario',
              },
            })
          }
        }
      }

      // Deterministic post classifier aligned with IA v1.5 (Tablón vs Actualidad 4 types vs Proyectos)
      let kind: PostTargetKind
      let rule = ''
      const titleLow = title.toLowerCase()

      const isExposicion =
        catSlugs.has('exposiciones') || /\b(exposici[oó]n|muestra|instalaci[oó]n)\b/i.test(titleLow)
      const isActividad =
        catSlugs.has('conferencias') ||
        catSlugs.has('talleres') ||
        catSlugs.has('eventos') ||
        catSlugs.has('charlas') ||
        catSlugs.has('desfiles') ||
        catSlugs.has('viajes') ||
        /\b(charla|conferencia|taller|jornada|festival|desfile|pasarela|puertas abiertas|visita|mesa redonda|jam session)\b/i.test(
          titleLow,
        )
      const isPremioOrConvocatoriaCultural =
        /\b(premio|premiad[oa]s?|laus\b|apim\b|mestre\b|aurelio blanco|ganador[ae]?s?|finalistas?|concurso|certamen|abierta la convocatoria|becas erasmus)\b/i.test(
          title,
        )

      if (override && override.kind !== 'horario-source') {
        kind = override.kind
        rule = `override:${site}:${p.slug}->${kind}`
      } else if (override?.kind === 'horario-source') {
        kind = 'aviso'
        rule = 'post:horarios->grupos-horarios+tablon'
      } else if (
        site === 'main' &&
        (catSlugs.has('acceso') ||
          /\b(proceso de admisi[oó]n|convocatoria pruebas de acceso|becas curso|matr[ií]cula|comienzo de? curso|inicio del? curso|secretar[ií]a|anteproyecto|admitidos pfc|listados provisionales|calificaciones de pfc|notas.*pfc|calendario.*pfc|vacantes curso|c[oó]digo de? (?:pago|tasa))\b/i.test(
            titleLow,
          ))
      ) {
        kind = 'aviso'
        rule = 'post:main:secretaria-jefatura->tablon'
      } else if (site === 'international') {
        if (isPremioOrConvocatoriaCultural) {
          kind = 'actualidad-convocatorias-y-premios'
          rule = 'post:international:convocatoria->actualidad(convocatorias-y-premios)'
        } else if (isExposicion) {
          kind = 'actualidad-exposiciones'
          rule = 'post:international:expo->actualidad(exposiciones)'
        } else if (isActividad) {
          kind = 'actualidad-actividades'
          rule = 'post:international:actividad->actualidad(actividades)'
        } else {
          kind = 'actualidad-noticias'
          rule = 'post:international:movilidad->actualidad(internacional)'
        }
      } else if (isPremioOrConvocatoriaCultural) {
        kind = 'actualidad-convocatorias-y-premios'
        rule = `post:${site}:premio-convocatoria->actualidad(convocatorias-y-premios)`
      } else if (isExposicion) {
        kind = 'actualidad-exposiciones'
        rule = `post:${site}:exposicion->actualidad(exposiciones)`
      } else if (isActividad) {
        kind = 'actualidad-actividades'
        rule = `post:${site}:actividad->actualidad(actividades)`
      } else if (
        (site === 'industrial' || site === 'moda' || site === 'interiores' || site === 'grafico') &&
        !catSlugs.has('noticias')
      ) {
        kind = 'proyecto-aula'
        rule = `post:${site}:trabajo-taller->proyectos`
      } else {
        kind = 'actualidad-noticias'
        rule = `post:${site}:noticia->actualidad(noticias)`
      }

      const baseProv = {
        sourceKey: `post:${site}:${p.id}`,
        wpSite: site,
        wpId: p.id,
        wpOriginalUrl: origUrl,
        reglaAplicada: rule,
        createdAt: pubIso,
        updatedAt: modIso,
      }

      if (kind === 'proyecto-aula') {
        const slug = uniqueSlug('proyectos', p.slug, site)
        const canon = `/proyectos/${slug}`
        const progFallback =
          progSlugs[0] ??
          (site === 'industrial'
            ? 'modelismo-industrial'
            : site === 'moda'
              ? 'estilismo-de-indumentaria'
              : site === 'interiores'
                ? 'arquitectura-efimera'
                : 'ilustracion')
        const famFallback =
          Object.values(CICLO_META).find((m) => m.canonicalSlug === progFallback)?.familiaSlug ??
          'diseno-producto'
        const famNombre = FAMILIAS_BASE.find((f) => f.slug === famFallback)?.nombre ?? 'Artediez'

        proyectos.push({
          slug,
          titulo: title,
          tipoProyecto: 'trabajo-aula',
          programaSlug: progFallback,
          familiaSlug: famFallback,
          cursoAcademico: cursoAcad,
          creditosTexto: `Estudiantes de ${famNombre}`,
          autores: [{ nombre: `Estudiantes de ${famNombre}` }],
          resumen: excerpt,
          descripcionHtml: p.content.rendered,
          imagenPrincipalUrl: imgUrl,
          orientacionImagen: '3:2',
          etiquetaSlugs: seriesTags,
          publishedAt: pubIso,
          destacado: pubIso.startsWith('2026'),
          consentimientoRegistrado: true,
          provenance: baseProv,
        })
        addRedirect(origUrl, canon, rule)
        ledger.push({
          sourceKey: baseProv.sourceKey,
          wpSite: site,
          kind: 'post',
          wpId: p.id,
          originalUrl: origUrl,
          title,
          disposition: 'transformed',
          targetCollection: 'proyectos',
          targetSlug: slug,
          canonicalUrl: canon,
          rule,
        })
      } else if (kind === 'publicacion') {
        const slug = uniqueSlug('publicaciones', p.slug, site)
        const canon = `/publicaciones/${slug}`
        publicaciones.push({
          slug,
          titulo: title,
          coleccionEditorial: /paperback/i.test(title) ? 'paperback' : 'grapadiez',
          fechaPublicacion: pubIso,
          urlExterna: /paperback/i.test(title) ? 'https://artediez.es/paperback' : undefined,
          portadaUrl: imgUrl,
          sumarioHtml: p.content.rendered,
          provenance: baseProv,
        })
        addRedirect(origUrl, canon, rule)
        ledger.push({
          sourceKey: baseProv.sourceKey,
          wpSite: site,
          kind: 'post',
          wpId: p.id,
          originalUrl: origUrl,
          title,
          disposition: 'transformed',
          targetCollection: 'publicaciones',
          targetSlug: slug,
          canonicalUrl: canon,
          rule,
        })
      } else if (kind === 'curso-corto') {
        const slug = uniqueSlug('cursos-cortos', p.slug, site)
        const canon = `/cursos/${slug}`
        cursosCortos.push({
          slug,
          titulo: title,
          modalidadCurso: /verano/i.test(title) ? 'escuela-verano' : 'escuela-invierno',
          cursoAcademico: cursoAcad,
          estadoInscripcion: 'finalizado',
          fechaInicio: pubIso,
          familiaSlugs: famSlugs,
          resumen: excerpt,
          cartelUrl: imgUrl,
          contenidoHtml: p.content.rendered,
          provenance: baseProv,
        })
        addRedirect(origUrl, canon, rule)
        ledger.push({
          sourceKey: baseProv.sourceKey,
          wpSite: site,
          kind: 'post',
          wpId: p.id,
          originalUrl: origUrl,
          title,
          disposition: 'transformed',
          targetCollection: 'cursos-cortos',
          targetSlug: slug,
          canonicalUrl: canon,
          rule,
        })
      } else if (kind === 'aviso') {
        const slug = uniqueSlug('avisos', p.slug, site)
        const canon = `/tablon/${slug}`
        const isPfc = /pfc|proyecto fin/i.test(title)
        const isJefatura = /horario|comienzo|inicio|evaluaci[oó]n|calendario/i.test(title)
        const isPrimero = /primero|1[º.]/i.test(title) && !/segundo|2[º.]/i.test(title)
        const isSegundo = /segundo|2[º.]/i.test(title) && !/primero|1[º.]/i.test(title)
        const pubMs = new Date(pubIso).getTime()
        const caducaIso =
          cursoAcad === '2026-27'
            ? '2027-07-31T23:59:59.000Z'
            : new Date(pubMs + 120 * 86_400_000).toISOString()

        const tramiteRel =
          isPfc
            ? 'proyecto-final'
            : /admisi[oó]n|vacantes|acceso/i.test(title)
              ? 'admision'
              : /beca/i.test(title)
                ? 'beca-del-ministerio'
                : /pau|evau/i.test(title)
                  ? 'estudios-superiores-y-pau'
                  : /matr[ií]cula|tasa/i.test(title)
                    ? 'matricula'
                    : undefined

        // Special redirect from Figma `Correspondencias` (`363:173` line 786)
        if (p.slug === 'proceso-admision-2026-2027') {
          addRedirect(origUrl, '/acceso-y-tramites/admision', 'figma-363:173:proceso-admision->tramite-admision')
        }

        avisos.push({
          slug,
          titulo: title,
          tipo: isPfc ? 'proyecto-final' : isJefatura ? 'jefatura' : 'secretaria',
          cursoDirigido: isPfc ? 'proyecto-final' : isPrimero ? 'primero' : isSegundo ? 'segundo' : 'todos',
          todosLosCiclos: famSlugs.length === 0,
          tokenColor: isPfc ? 'orange' : isJefatura ? 'sky' : 'sand',
          cursoAcademico: cursoAcad,
          nota: /provisional|horario/i.test(title) ? 'Información provisional: sujeta a posibles ajustes.' : undefined,
          resumen: excerpt,
          contenidoHtml: normalizeStudentVocab(p.content.rendered),
          tituloAdjuntos: /horario/i.test(title) ? 'Horarios por grupo' : /listado|admitidos/i.test(title) ? 'Listados y resoluciones' : undefined,
          familiaSlugs: famSlugs,
          programaSlugs: progSlugs,
          tramiteRelacionadoSlug: tramiteRel,
          enlacesRelacionados:
            /horario.*primero/i.test(title)
              ? [{ label: 'Consultar horarios interactivos', url: '/estudiantes/horarios' }]
              : tramiteRel
                ? [{ label: 'Ver trámite relacionado', url: `/acceso-y-tramites/${tramiteRel}` }]
                : [],
          destacado: cursoAcad === '2026-27',
          publishedAt: pubIso,
          caducaAt: caducaIso,
          provenance: baseProv,
        })
        addRedirect(origUrl, canon, rule)
        addRedirect(`/avisos/${slug}`, canon, 'ia-v1.5:avisos->tablon')
        ledger.push({
          sourceKey: baseProv.sourceKey,
          wpSite: site,
          kind: 'post',
          wpId: p.id,
          originalUrl: origUrl,
          title,
          disposition: 'transformed',
          targetCollection: 'avisos',
          targetSlug: slug,
          canonicalUrl: canon,
          rule,
        })
      } else {
        // Unified `Actualidad` stream (`/actualidad/<slug>`)
        const slug = uniqueSlug('actualidad', p.slug, site)
        const canon = `/actualidad/${slug}`
        const tipo: TargetActualidad['tipo'] =
          kind === 'actualidad-exposiciones'
            ? 'exposiciones'
            : kind === 'actualidad-actividades'
              ? 'actividades'
              : kind === 'actualidad-convocatorias-y-premios'
                ? 'convocatorias-y-premios'
                : 'noticias'

        const ambito: TargetActualidad['ambito'] =
          site === 'international'
            ? 'internacional'
            : site === 'blog-alumnos'
              ? 'antiguos-estudiantes'
              : famSlugs.length > 0
                ? 'familias'
                : 'escuela'

        const matchedPartner =
          site === 'international'
            ? partners.find((pt) => {
                const words = pt.nombre
                  .split(/\s+/)
                  .filter((w) => w.length > 5 && !/accademia|universit|school|college|instituto|belle/i.test(w))
                return words.some((w) => title.toLowerCase().includes(w.toLowerCase()))
              })
            : undefined

        const { video, enlaceExterno } = extractVideoAndExternalLink(p.content.rendered)
        const isAula03 = /aula\s*0[.,]3|sal[oó]n de actos/i.test(`${title} ${p.content.rendered}`)
        const externalVenue = title.match(
          /\b(MNAD|Museo Nacional de Artes Decorativas|Museo del Traje|Matadero|Medialab[- ]Prado|Calcograf[ií]a Nacional)\b/i,
        )

        const datosActividad: TargetActualidad['datosActividad'] =
          tipo === 'actividades' || tipo === 'exposiciones'
            ? {
                fechaInicio: pubIso,
                lugar: externalVenue
                  ? externalVenue[1]
                  : isAula03
                    ? 'Salón de actos · Aula 0.3'
                    : 'Escuela de Arte Número Diez',
                espacioSlug: !externalVenue && isAula03 ? 'salon-de-actos-aula-0-3' : undefined,
              }
            : undefined

        const yearNum = parseInt(pubIso.slice(0, 4), 10) || 2026
        const certamen = /extraordinario/i.test(title)
          ? 'Premios Extraordinarios de Artes Plásticas y Diseño (CAM)'
          : /laus/i.test(title)
            ? 'Premios ADG Laus'
            : /apim/i.test(title)
              ? 'Premios APIM de Ilustración'
              : /mestre/i.test(title)
                ? 'Premios Josep Albert Mestre (CEA)'
                : /aurelio blanco/i.test(title)
                  ? 'Premios Aurelio Blanco (CAM)'
                  : /cosentino/i.test(title)
                    ? 'Cosentino Design Challenge'
                    : /apila/i.test(title)
                      ? 'Premio Apila Primera Impresión'
                      : undefined

        const datosPremioConvocatoria: TargetActualidad['datosPremioConvocatoria'] =
          tipo === 'convocatorias-y-premios'
            ? {
                certamen: certamen ?? 'Convocatoria / Reconocimiento',
                anio: yearNum,
                premiados: /\b(premio|premiad|ganador|finalista)/i.test(title)
                  ? [
                      {
                        nombre: title.split(/[.:,-]/)[0]?.trim() || 'Estudiantes de Artediez',
                        perfil: site === 'blog-alumnos' ? 'antiguo-estudiante' : 'estudiante',
                      },
                    ]
                  : [],
              }
            : undefined

        const etiquetaTipo =
          tipo === 'convocatorias-y-premios' && /\b(premio|laus|apim|mestre|aurelio blanco)\b/i.test(title)
            ? 'Premios'
            : site === 'international'
              ? 'Internacional'
              : site === 'blog-alumnos'
                ? 'Antiguos estudiantes'
                : undefined

        const famColor =
          FAMILIAS_BASE.find((f) => f.slug === famSlugs[0])?.tokenColor ??
          (tipo === 'exposiciones' ? 'garnet' : tipo === 'actividades' ? 'sky' : 'orange')

        actualidad.push({
          slug,
          titulo: title,
          tipo,
          etiquetaTipo,
          ambito,
          extracto: excerpt,
          imagenUrl: imgUrl,
          contenidoHtml: p.content.rendered,
          video,
          enlaceExterno,
          datosActividad,
          datosPremioConvocatoria,
          cursoAcademico: cursoAcad,
          tokenColor: famColor,
          familiaSlugs: famSlugs,
          programaSlugs: progSlugs,
          partnerSlug: matchedPartner?.slug,
          etiquetaSlugs: seriesTags,
          destacadoPortada: Boolean(imgUrl) && pubIso >= '2020-01-01',
          publishedAt: pubIso,
          provenance: baseProv,
        })
        addRedirect(origUrl, canon, rule)
        ledger.push({
          sourceKey: baseProv.sourceKey,
          wpSite: site,
          kind: 'post',
          wpId: p.id,
          originalUrl: origUrl,
          title,
          disposition: 'transformed',
          targetCollection: 'actualidad',
          targetSlug: slug,
          canonicalUrl: canon,
          rule,
        })
      }
    }
  }

  // Defensive IA v1.5 family redirects (both WP slugs and v4 report shorthand paths)
  for (const [alias, target] of [
    ['/oferta-educativa/diseno-producto', '/estudios?familia=diseno-producto'],
    ['/oferta-educativa/diseno-interiores', '/estudios?familia=diseno-interiores'],
    ['/oferta-educativa/diseno-moda', '/estudios?familia=diseno-moda'],
    ['/oferta-educativa/artes-del-libro', '/estudios?familia=artes-del-libro'],
    ['/estudios/comunicacion-grafica', '/estudios?familia=comunicacion-grafica'],
    ['/estudios/artes-del-libro', '/estudios?familia=artes-del-libro'],
    ['/estudios/diseno-producto', '/estudios?familia=diseno-producto'],
    ['/estudios/diseno-interiores', '/estudios?familia=diseno-interiores'],
    ['/estudios/diseno-moda', '/estudios?familia=diseno-moda'],
  ] as const) {
    addRedirect(alias, target, 'alias:v4-familia->estudios-filtro')
  }

  /* -------------------------------------------------------------- 12. Academic Years sorted */
  const cursosAcademicos: TargetCursoAcademico[] = [...usedAcademicYears]
    .sort()
    .map((nombre) => {
      const startYear = parseInt(nombre.slice(0, 4), 10)
      return {
        nombre,
        inicio: `${startYear}-09-01T00:00:00.000Z`,
        fin: `${startYear + 1}-08-31T23:59:59.000Z`,
        estado: nombre === '2026-27' ? 'vigente' : nombre > '2026-27' ? 'en-preparacion' : 'historico',
      }
    })

  return {
    generatedAt: new Date().toISOString(),
    cursosAcademicos,
    familias,
    departamentos,
    etiquetas: [...etiquetasMap.values()].sort((a, b) => a.slug.localeCompare(b.slug)),
    personal,
    espacios,
    programasReglados,
    modulos,
    guiasDocentes,
    cursosCortos,
    gruposHorarios,
    hitosCalendario,
    documentos: [...documentosMap.values()],
    tramites,
    avisos,
    actualidad,
    publicaciones,
    proyectos,
    partners,
    capitulosHistoria: capitulosHistoria.sort((a, b) => a.orden - b.orden),
    pages,
    redirects: [...redirectsMap.values()].sort((a, b) => a.from.localeCompare(b.from)),
    ledger,
  }
}
