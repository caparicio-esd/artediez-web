/**
 * Site locales. Spanish is the default and lives at the root (`/blog/…`); English is served
 * under `/en` (`/en/blog/…`). Internally every front-end route sits under `app/(frontend)/[lang]`:
 * `src/proxy.ts` rewrites unprefixed URLs to `/es/…`, so `/es/…` never appears in public links.
 *
 * Safe to import from client components (no server-only APIs here).
 */
export const LOCALES = ['es', 'en'] as const
export type Locale = (typeof LOCALES)[number]
export const DEFAULT_LOCALE: Locale = 'es'

export const isLocale = (v: unknown): v is Locale => LOCALES.includes(v as Locale)

/** Public path for a locale: `/blog/x` → `/en/blog/x` in English, unchanged in Spanish. External URLs pass through. */
export const localePath = (href: string, locale: Locale): string => {
  if (locale === DEFAULT_LOCALE || !href.startsWith('/') || href.startsWith('//')) return href
  if (href === '/en' || href.startsWith('/en/') || href.startsWith('/en?')) return href
  if (href.startsWith('/api/')) return href // media and file URLs are not localized
  return href === '/' ? '/en' : `/en${href}`
}

/**
 * Strips the locale prefix from a path: `/en/blog/x` → `/blog/x`. `/es/…` is stripped too: on
 * prerendered pages usePathname() returns the internal path the proxy rewrote to (`/es/blog/x`).
 */
export const stripLocale = (path: string): string => path.replace(/^\/(?:en|es)(?=\/|$|\?)/, '') || '/'

/** Interface strings of the public site (content itself is localized in the CMS). */
const dict = {
  es: {
    search: 'Buscar',
    searchPlaceholder: 'Buscar',
    searchBlog: 'Buscar en el blog',
    openMenu: 'Abrir menú',
    blogOf: (name: string) => `Blog de ${name.toLowerCase()}`,
    switchTo: 'EN',
    switchToLabel: 'English',
    previewBanner: 'Estás viendo borradores sin publicar.',
    exitPreview: 'Salir de la vista previa',
    dateLocale: 'es-ES',
    home: 'Inicio',
    breadcrumbs: 'Migas de pan',
    mainNav: 'Principal',
    news: 'Noticias',
    noPosts: 'Todavía no hay entradas.',
    noPostsInCategory: 'Todavía no hay entradas en esta categoría.',
    results: (n: number, q: string) => `${n} resultado${n === 1 ? '' : 's'} para «${q}»`,
    courses: 'Oferta Educativa',
    other: 'Otros',
    cycles: 'Ciclos',
    areaCycles: 'Ciclos del área',
    areaLead:
      'Ciclos formativos de grado superior de Artes Plásticas y Diseño. Dos cursos, 2000 horas y 120 ECTS, con proyecto integrado y formación práctica en empresas.',
    seeCycle: 'Ver ciclo →',
    noCycles: 'No hay ciclos publicados en esta área.',
    areaNews: 'Noticias del área',
    qualification: 'Titulación:',
    duration: 'Duración:',
    hours: (n: number) => `${n} horas`,
    years: (n: number) => `${n} años`,
    shift: 'Turno:',
    placements: 'Formación práctica en empresas:',
    careers: 'Salidas profesionales:',
    cycleProjects: 'Muestra de proyectos finales de alumnos',
    studyPlan: 'Plan de estudios',
    hoursBySubject: 'Horas por Materia',
    year1: '1º',
    year2: '2º',
    totalHours: 'Horas totales',
    projects: 'Muestra de proyectos finales',
    filterByCycle: 'Filtrar por ciclo',
    all: 'Todos',
    projectsOf: (name: string) => `Proyectos de ${name}`,
    noProjects: (filtered: boolean) => `Todavía no hay proyectos publicados${filtered ? ' de este ciclo' : ''}.`,
    authors: 'Autoría',
    cycle: 'Ciclo',
    academicYear: 'Curso',
    downloadReport: 'Descargar memoria (PDF)',
    pagination: 'Paginación',
    newer: '‹ Entradas más recientes',
    older: 'Entradas anteriores ›',
    pageOf: (p: number, total: number) => `Página ${p} de ${total}`,
    writtenBy: 'Escrito por',
    on: 'el',
    readMore: 'Seguir leyendo →',
    school: 'Escuela',
    registry: 'Secretaría',
    section: 'Sección',
    whoCanApply: '¿Quién puede solicitarlo?',
    deadlines: 'Plazos',
    open: 'Abierto',
    closed: 'Cerrado',
    requirements: 'Requisitos',
    howToApply: 'Cómo se solicita',
    forms: 'Impresos',
    applyOnline: 'Ir a la tramitación online ↗',
    noDocuments: 'No hay documentos publicados.',
    centre: 'Centro',
    country: 'País',
    city: 'Ciudad',
    followUs: 'Síguenos',
    prev: 'Anterior',
    next: 'Siguiente',
    carousel: 'carrusel',
    tramiteCategories: {
      matricula: 'Matrícula',
      becas: 'Becas',
      evaluacion: 'Evaluación',
      'titulos-certificados': 'Títulos y certificados',
      expediente: 'Expediente',
      acceso: 'Acceso',
    } as Record<string, string>,
  },
  en: {
    search: 'Search',
    searchPlaceholder: 'Search',
    searchBlog: 'Search the blog',
    openMenu: 'Open menu',
    blogOf: (name: string) => `${name} blog`,
    switchTo: 'ES',
    switchToLabel: 'Español',
    previewBanner: 'You are viewing unpublished drafts.',
    exitPreview: 'Exit preview',
    dateLocale: 'en-GB',
    home: 'Home',
    breadcrumbs: 'Breadcrumb',
    mainNav: 'Main',
    news: 'News',
    noPosts: 'No posts yet.',
    noPostsInCategory: 'No posts in this category yet.',
    results: (n: number, q: string) => `${n} result${n === 1 ? '' : 's'} for “${q}”`,
    courses: 'Courses',
    other: 'Other',
    cycles: 'Programmes',
    areaCycles: 'Programmes in this area',
    areaLead:
      'Higher-level vocational programmes in Plastic Arts and Design: two years, 2,000 hours and 120 ECTS, with an integrated project and a work placement.',
    seeCycle: 'View programme →',
    noCycles: 'No programmes published in this area.',
    areaNews: 'News from this area',
    qualification: 'Qualification:',
    duration: 'Duration:',
    hours: (n: number) => `${n} hours`,
    years: (n: number) => `${n} years`,
    shift: 'Schedule:',
    placements: 'Work placement:',
    careers: 'Career paths:',
    cycleProjects: 'Students’ final projects',
    studyPlan: 'Study plan',
    hoursBySubject: 'Hours per subject',
    year1: '1st',
    year2: '2nd',
    totalHours: 'Total hours',
    projects: 'Final projects',
    filterByCycle: 'Filter by programme',
    all: 'All',
    projectsOf: (name: string) => `Projects: ${name}`,
    noProjects: (filtered: boolean) => `No projects published${filtered ? ' for this programme' : ''} yet.`,
    authors: 'Authors',
    cycle: 'Programme',
    academicYear: 'Academic year',
    downloadReport: 'Download report (PDF)',
    pagination: 'Pagination',
    newer: '‹ Newer posts',
    older: 'Older posts ›',
    pageOf: (p: number, total: number) => `Page ${p} of ${total}`,
    writtenBy: 'Written by',
    on: 'on',
    readMore: 'Continue reading →',
    school: 'School',
    registry: 'Registry office',
    section: 'Section',
    whoCanApply: 'Who can apply?',
    deadlines: 'Deadlines',
    open: 'Open',
    closed: 'Closed',
    requirements: 'Requirements',
    howToApply: 'How to apply',
    forms: 'Forms',
    applyOnline: 'Apply online ↗',
    noDocuments: 'No documents published.',
    centre: 'Institution',
    country: 'Country',
    city: 'City',
    followUs: 'Follow us',
    prev: 'Previous',
    next: 'Next',
    carousel: 'carousel',
    tramiteCategories: {
      matricula: 'Enrolment',
      becas: 'Grants',
      evaluacion: 'Assessment',
      'titulos-certificados': 'Diplomas and certificates',
      expediente: 'Academic record',
      acceso: 'Admissions',
    } as Record<string, string>,
  },
}

export type Dict = (typeof dict)['es']
const _check: Record<Locale, Dict> = dict // both locales must define the same keys
void _check
export const t = (locale: Locale): Dict => dict[locale]
