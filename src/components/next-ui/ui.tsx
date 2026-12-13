/* eslint-disable @next/next/no-html-link-for-pages */
import { type JSXConvertersFunction, RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Locale } from '@/lib/i18n'
import { imgSrc, relUrl } from '@/lib/urls'
import { find, titleOf, urlOf, type Doc, type RelGroup } from '@/lib/next-ui/data'

export const u = (path: string, locale: Locale) => {
  if (/^(https?:|mailto:|#)/.test(path) || path.startsWith('/api/') || path.startsWith('/documentos/')) {
    return path
  }
  const base = `/next-ui${locale === 'en' ? '/en' : ''}`
  if (path === '/') return base
  if (path.startsWith('/?') || path.startsWith('/#')) return `${base}${path.slice(1)}`
  return `${base}${path}`
}

export const TYPE_LABEL: Record<string, string> = {
  familias: 'Familia profesional',
  departamentos: 'Departamento',
  'programas-reglados': 'Ciclo formativo',
  modulos: 'Asignatura / Módulo',
  'guias-docentes': 'Guía docente',
  'cursos-cortos': 'Curso corto',
  'grupos-horarios': 'Horario de grupo',
  'hitos-calendario': 'Hito calendario',
  personal: 'Profesorado y personal',
  espacios: 'Espacio / Taller',
  tramites: 'Trámite (/acceso-y-tramites)',
  avisos: 'Aviso del Tablón (/tablon)',
  actualidad: 'Actualidad (/actualidad)',
  publicaciones: 'Publicación',
  proyectos: 'Proyecto de estudiante',
  partners: 'Centro asociado Erasmus+',
  pages: 'Página institucional',
  'capitulos-historia': 'Capítulo de Historia (/escuela)',
  documentos: 'Documento PDF',
  media: 'Imagen',
  etiquetas: 'Etiqueta',
  'cursos-academicos': 'Curso académico',
  redirects: 'Redirección 308',
  link: 'Enlace',
}

export const fecha = (iso?: string | null) =>
  iso
    ? new Date(iso).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' })
    : '—'

type NavItem = { label: string; href: string; count?: number }

export async function Shell({
  locale,
  path,
  children,
}: {
  locale: Locale
  path: string
  children: React.ReactNode
}) {
  const counts = async (c: Parameters<typeof find>[0]) =>
    (await find(c, locale, {}, { limit: 1, depth: 0 })).totalDocs

  const [
    nProgs,
    nModulos,
    nGuias,
    nCursosCortos,
    nHorarios,
    nHitos,
    nPersonal,
    nEspacios,
    nTramites,
    nAvisos,
    nActualidad,
    nPub,
    nProy,
    nPartners,
    nHist,
    nPages,
    nDocs,
    nRedir,
  ] = await Promise.all([
    counts('programas-reglados'),
    counts('modulos'),
    counts('guias-docentes'),
    counts('cursos-cortos'),
    counts('grupos-horarios'),
    counts('hitos-calendario'),
    counts('personal'),
    counts('espacios'),
    counts('tramites'),
    counts('avisos'),
    counts('actualidad'),
    counts('publicaciones'),
    counts('proyectos'),
    counts('partners'),
    counts('capitulos-historia'),
    counts('pages'),
    counts('documentos'),
    counts('redirects'),
  ])

  const sections: [string, NavItem[]][] = [
    ['', [{ label: 'Portada global', href: '/' }, { label: 'Buscar', href: '/buscar' }]],
    [
      'Menú principal IA v1.5 (7 entradas)',
      [
        { label: '01 · Estudios (5 familias · 14 ciclos)', href: '/estudios', count: nProgs },
        { label: '02 · Acceso y trámites', href: '/acceso-y-tramites', count: nTramites },
        { label: '03 · Estudiantes', href: '/estudiantes' },
        { label: '↳ Tablón', href: '/tablon', count: nAvisos },
        { label: '04 · Proyectos (provisional)', href: '/proyectos', count: nProy },
        { label: '05 · Actualidad (4 tipos)', href: '/actualidad', count: nActualidad },
        { label: '06 · Escuela (narrativa + 9 capítulos)', href: '/escuela', count: nHist },
        { label: '07 · Internacional', href: '/internacional', count: nPartners },
      ],
    ],
    [
      'Colecciones académicas y escolares',
      [
        { label: 'Asignaturas / Módulos (10×3)', href: '/_/modulos', count: nModulos },
        { label: 'Guías docentes', href: '/_/guias-docentes', count: nGuias },
        { label: 'Grupos y horarios', href: '/_/grupos-horarios', count: nHorarios },
        { label: 'Calendario académico', href: '/_/hitos-calendario', count: nHitos },
        { label: 'Profesorado y personal', href: '/_/personal', count: nPersonal },
        { label: 'Espacios y talleres', href: '/_/espacios', count: nEspacios },
        { label: 'Cursos cortos', href: '/cursos', count: nCursosCortos },
      ],
    ],
    [
      'Institución, medios y sistema',
      [
        { label: 'Empresas (pie legal)', href: '/empresas' },
        { label: 'Publicaciones (Paperback…)', href: '/publicaciones', count: nPub },
        { label: 'Páginas institucionales', href: '/_/pages', count: nPages },
        { label: 'Documentos e impresos PDF', href: '/_/documentos', count: nDocs },
        { label: 'Redirecciones 308', href: '/_/redirects', count: nRedir },
      ],
    ],
  ]

  const active = (href: string) =>
    href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`)

  return (
    <div className="nx">
      <aside className="nx-side">
        <a className="nx-brand" href={u('/', locale)}>
          <span className="nx-logo">A10</span>
          <span>
            <strong>artediez · IA v1.5</strong>
            <small>explorador de arquitectura</small>
          </span>
        </a>
        <nav>
          {sections.map(([title, items]) => (
            <div key={title || 'top'} className="nx-navgroup">
              {title && <div className="nx-navtitle">{title}</div>}
              {items.map((i) => (
                <a
                  key={i.href}
                  href={u(i.href, locale)}
                  className={active(i.href) ? 'is-active' : undefined}
                >
                  <span>{i.label}</span>
                  {i.count !== undefined && <span className="nx-count">{i.count}</span>}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="nx-side-foot">
          <a href="/admin">Abrir Payload Admin ↗</a>
        </div>
      </aside>
      <div className="nx-main">
        <header className="nx-top">
          <Crumbs path={path} locale={locale} />
          <form action={u('/buscar', locale)} className="nx-search">
            <input name="q" placeholder="Buscar en todas las colecciones…" aria-label="Buscar" />
          </form>
          <div className="nx-lang" role="group" aria-label="Idioma">
            <a href={u(path, 'es')} className={locale === 'es' ? 'is-on' : undefined}>
              ES
            </a>
            <a href={u(path, 'en')} className={locale === 'en' ? 'is-on' : undefined}>
              EN
            </a>
          </div>
          <a className="nx-ghost" href="/admin">
            CMS Admin
          </a>
        </header>
        <main className="nx-content">{children}</main>
      </div>
    </div>
  )
}

function Crumbs({ path, locale }: { path: string; locale: Locale }) {
  const seg = path.split('/').filter(Boolean)
  return (
    <ol className="nx-crumbs">
      <li>
        <a href={u('/', locale)}>{locale === 'en' ? 'en' : 'es'}</a>
      </li>
      {seg.map((s, i) => (
        <li key={i}>
          <a href={u(`/${seg.slice(0, i + 1).join('/')}`, locale)}>{decodeURIComponent(s)}</a>
        </li>
      ))}
    </ol>
  )
}

export function PageHead({
  type,
  title,
  sub,
  chips = [],
  actions,
}: {
  type: string
  title: string
  sub?: React.ReactNode
  chips?: { label: string; tone?: 'ok' | 'warn' | 'bad' | 'info' }[]
  actions?: React.ReactNode
}) {
  return (
    <div className="nx-head">
      <div>
        <div className="nx-eyebrow">{type}</div>
        <h1>{title}</h1>
        {sub && <div className="nx-sub">{sub}</div>}
        {!!chips.length && (
          <div className="nx-chips">
            {chips.map((c) => (
              <span key={c.label} className={`nx-chip nx-chip--${c.tone ?? 'info'}`}>
                {c.label}
              </span>
            ))}
          </div>
        )}
      </div>
      {actions && <div className="nx-actions">{actions}</div>}
    </div>
  )
}

export function Card({
  title,
  children,
  extra,
}: {
  title?: string
  children: React.ReactNode
  extra?: React.ReactNode
}) {
  return (
    <section className="nx-card">
      {(title || extra) && (
        <header>
          <h2>{title}</h2>
          {extra}
        </header>
      )}
      <div className="nx-card-body">{children}</div>
    </section>
  )
}

const HIDDEN = new Set([
  'id',
  'layout',
  'contenido',
  'descripcion',
  'requisitos',
  'quePasaDespues',
  'breadcrumbs',
  'meta',
  '_status',
  'sizes',
  'galeria',
  'titulo',
  'nombre',
])

const REL_FIELD: Record<string, string> = {
  familia: 'familias',
  familias: 'familias',
  familiaVinculada: 'familias',
  programa: 'programas-reglados',
  programas: 'programas-reglados',
  modulo: 'modulos',
  departamento: 'departamentos',
  departamentos: 'departamentos',
  cursoAcademico: 'cursos-academicos',
  cursoVigente: 'cursos-academicos',
  tramiteRelacionado: 'tramites',
  tramitesRelacionados: 'tramites',
  partnerRelacionado: 'partners',
  espacioEscuela: 'espacios',
  docente: 'personal',
  tutor: 'personal',
  jefaturaDepartamento: 'personal',
  adjuntos: 'documentos',
  impresos: 'documentos',
  impresosCaso: 'documentos',
  normativa: 'documentos',
  documentosInstitucionales: 'documentos',
  decretoBocm: 'documentos',
  folleto: 'documentos',
  guiaPfc: 'documentos',
  parent: 'pages',
  etiquetas: 'etiquetas',
}

function Value({ v, locale, k }: { v: unknown; locale: Locale; k: string }): React.ReactNode {
  if (v === null || v === undefined || v === '') return <span className="nx-muted">—</span>
  if (typeof v === 'boolean') return v ? 'Sí' : 'No'
  if (typeof v === 'number') return v.toLocaleString('es-ES')
  if (typeof v === 'string') {
    if (/^\d{4}-\d{2}-\d{2}T/.test(v)) return fecha(v)
    if (/^#[0-9a-f]{3,8}$/i.test(v))
      return (
        <span className="nx-swatch">
          <i style={{ background: v }} /> {v}
        </span>
      )
    if (/^https?:/.test(v))
      return (
        <a href={v} target="_blank" rel="noreferrer">
          {v}
        </a>
      )
    return v
  }
  if (Array.isArray(v)) {
    if (!v.length) return <span className="nx-muted">—</span>
    return (
      <span className="nx-inline-list">
        {v.map((x, i) => (
          <Value key={i} v={x} locale={locale} k={k} />
        ))}
      </span>
    )
  }
  if (typeof v === 'object') {
    const o = v as Doc
    if (o.relationTo && o.value) return <Value v={o.value} locale={locale} k={o.relationTo} />
    if (o.mimeType) {
      const src = imgSrc(o, 'thumbnail')
      return o.mimeType.startsWith('image') && src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="nx-thumb" src={src} alt={o.alt ?? ''} />
      ) : (
        <a href={relUrl(o.url)}>{o.titulo ?? o.filename}</a>
      )
    }
    if (o.id !== undefined) {
      const coll = REL_FIELD[k] ?? k
      return (
        <a className="nx-ref" href={u(urlOf(coll, o), locale)}>
          {titleOf(o)}
        </a>
      )
    }
    return <code className="nx-json">{JSON.stringify(o)}</code>
  }
  return String(v)
}

export function Properties({
  doc,
  locale,
  extra = [],
}: {
  doc: Doc
  locale: Locale
  extra?: [string, React.ReactNode][]
}) {
  const entries = Object.entries(doc).filter(([k]) => !HIDDEN.has(k))
  return (
    <dl className="nx-props">
      {extra.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
      {entries.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>
            <Value v={v} locale={locale} k={k} />
          </dd>
        </div>
      ))}
    </dl>
  )
}

export function Relations({ groups, locale }: { groups: RelGroup[]; locale: Locale }) {
  if (!groups.length) return <p className="nx-muted nx-pad">Sin relaciones.</p>
  return (
    <div className="nx-rels">
      {groups.map((g) => (
        <section key={g.label} className="nx-rel">
          <h3>
            {g.label}
            <span className="nx-count">{g.total ?? g.items.length}</span>
          </h3>
          <ul>
            {g.items.map((i, n) => {
              const ext = /^https?:/.test(i.href)
              return (
                <li key={`${i.href}-${n}`}>
                  <a
                    href={ext ? i.href : u(i.href, locale)}
                    {...(ext ? { target: '_blank', rel: 'noreferrer' } : {})}
                  >
                    {i.type && (
                      <span
                        className={`nx-dot nx-dot--${i.type}`}
                        title={TYPE_LABEL[i.type] ?? i.type}
                      />
                    )}
                    <span className="nx-rel-title">{i.title}</span>
                  </a>
                  {i.meta && <span className="nx-rel-meta">{i.meta}</span>}
                </li>
              )
            })}
          </ul>
        </section>
      ))}
    </div>
  )
}

export function RichText({ data, locale }: { data?: unknown; locale: Locale }) {
  if (!data || typeof data !== 'object') return null
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    upload: ({ node }) => {
      const doc = (node as { value?: unknown }).value as Doc | undefined
      if (!doc || typeof doc !== 'object') return <span className="nx-missing">[archivo]</span>
      if (!doc.mimeType?.startsWith('image')) return <a href={relUrl(doc.url)}>{doc.filename}</a>
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="nx-rt-img"
          src={imgSrc(doc, 'card') ?? relUrl(doc.url)}
          alt={doc.alt ?? ''}
          loading="lazy"
        />
      )
    },
    link: ({ node, nodesToJSX }) => {
      const url = node.fields.url ?? '#'
      const external = /^https?:/.test(url)
      return (
        <a
          href={external ? url : u(url, locale)}
          className={external ? 'nx-ext' : undefined}
          {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}
        >
          {nodesToJSX({ nodes: node.children })}
        </a>
      )
    },
  })
  return (
    <LexicalRichText data={data as SerializedEditorState} className="nx-rt" converters={converters} />
  )
}

export function Table({
  head,
  rows,
  empty = 'Sin elementos.',
}: {
  head: string[]
  rows: React.ReactNode[][]
  empty?: string
}) {
  if (!rows.length) return <p className="nx-muted nx-pad">{empty}</p>
  return (
    <div className="nx-table-wrap">
      <table className="nx-table">
        <thead>
          <tr>
            {head.map((h) => (
              <th key={h}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              {r.map((c, j) => (
                <td key={j}>{c}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export function Pager({
  page,
  pages,
  href,
}: {
  page: number
  pages: number
  href: (p: number) => string
}) {
  if (pages <= 1) return null
  return (
    <nav className="nx-pager">
      {page > 1 ? <a href={href(page - 1)}>← Anterior</a> : <span />}
      <span className="nx-muted">
        Página {page} de {pages}
      </span>
      {page < pages ? <a href={href(page + 1)}>Siguiente →</a> : <span />}
    </nav>
  )
}
