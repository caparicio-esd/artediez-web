/* eslint-disable @next/next/no-html-link-for-pages -- /next-ui has its own root layout: links to the
   admin and the public site are full page loads by design, so plain <a> is correct. */
import { type JSXConvertersFunction, RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import type { Locale } from '@/lib/i18n'
import { imgSrc, relUrl } from '@/lib/urls'
import { find, titleOf, urlOf, type Doc, type RelGroup } from '@/lib/next-ui/data'

/** Path inside the explorer: /next-ui[/en]/<same path as the public site>. */
export const u = (path: string, locale: Locale) =>
  /^(https?:|mailto:|#)/.test(path) || path.startsWith('/api/') ? path : `/next-ui${locale === 'en' ? '/en' : ''}${path === '/' ? '' : path}`

export const TYPE_LABEL: Record<string, string> = {
  pages: 'Página',
  posts: 'Noticia',
  ciclos: 'Ciclo',
  areas: 'Área',
  blogs: 'Blog',
  categorias: 'Categoría',
  tramites: 'Trámite',
  proyectos: 'Proyecto',
  documentos: 'Documento',
  partners: 'Partner',
  media: 'Imagen',
  menu: 'Menú',
  link: 'Enlace',
}

export const fecha = (iso?: string | null) =>
  iso ? new Date(iso).toLocaleDateString('es-ES', { year: 'numeric', month: 'short', day: 'numeric' }) : '—'

/* ------------------------------------------------------------------ shell */

type NavItem = { label: string; href: string; count?: number }

export async function Shell({ locale, path, children }: { locale: Locale; path: string; children: React.ReactNode }) {
  const counts = async (c: Parameters<typeof find>[0]) => (await find(c, locale, {}, { limit: 1, depth: 0 })).totalDocs
  const [blogs, nPages, nPosts, nCiclos, nAreas, nProy, nTram, nDocs, nPartners, nCats, nMedia] = await Promise.all([
    find('blogs', locale, {}, { limit: 20, depth: 0, sort: 'nombre' }),
    counts('pages'),
    counts('posts'),
    counts('ciclos'),
    counts('areas'),
    counts('proyectos'),
    counts('tramites'),
    counts('documentos'),
    counts('partners'),
    counts('categorias'),
    counts('media'),
  ])
  const sections: [string, NavItem[]][] = [
    ['', [{ label: 'Inicio', href: '/' }, { label: 'Buscar', href: '/buscar' }]],
    ['Estructura', [{ label: 'Páginas', href: '/_/pages', count: nPages }]],
    [
      'Oferta educativa',
      [
        { label: 'Áreas', href: '/oferta-educativa', count: nAreas },
        { label: 'Ciclos', href: '/_/ciclos', count: nCiclos },
        { label: 'Proyectos finales', href: '/proyectos', count: nProy },
      ],
    ],
    [
      'Comunicación',
      [
        { label: 'Noticias', href: '/_/posts', count: nPosts },
        { label: 'Categorías', href: '/_/categorias', count: nCats },
        ...blogs.docs.map((b) => ({ label: b.nombre, href: urlOf('blogs', b) })),
      ],
    ],
    [
      'Secretaría',
      [
        { label: 'Trámites', href: '/_/tramites', count: nTram },
        { label: 'Documentos', href: '/_/documentos', count: nDocs },
      ],
    ],
    ['Internacional', [{ label: 'Partners', href: '/_/partners', count: nPartners }]],
    ['Recursos', [{ label: 'Imágenes', href: '/_/media', count: nMedia }]],
  ]
  const active = (href: string) => (href === '/' ? path === '/' : path === href || path.startsWith(`${href}/`))

  return (
    <div className="nx">
      <aside className="nx-side">
        <a className="nx-brand" href={u('/', locale)}>
          <span className="nx-logo">A10</span>
          <span>
            <strong>artediez</strong>
            <small>explorador de contenido</small>
          </span>
        </a>
        <nav>
          {sections.map(([title, items]) => (
            <div key={title || 'top'} className="nx-navgroup">
              {title && <div className="nx-navtitle">{title}</div>}
              {items.map((i) => (
                <a key={i.href} href={u(i.href, locale)} className={active(i.href) ? 'is-active' : undefined}>
                  <span>{i.label}</span>
                  {i.count !== undefined && <span className="nx-count">{i.count}</span>}
                </a>
              ))}
            </div>
          ))}
        </nav>
        <div className="nx-side-foot">
          <a href="/admin">Admin ↗</a>
        </div>
      </aside>
      <div className="nx-main">
        <header className="nx-top">
          <Crumbs path={path} locale={locale} />
          <form action={u('/buscar', locale)} className="nx-search">
            <input name="q" placeholder="Buscar títulos…" aria-label="Buscar" />
          </form>
          <div className="nx-lang" role="group" aria-label="Idioma">
            <a href={u(path, 'es')} className={locale === 'es' ? 'is-on' : undefined}>
              ES
            </a>
            <a href={u(path, 'en')} className={locale === 'en' ? 'is-on' : undefined}>
              EN
            </a>
          </div>
          <a className="nx-ghost" href={locale === 'en' ? `/en${path === '/' ? '' : path}` : path} title="Abrir esta ruta en la web pública">
            Ver en web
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

/* ------------------------------------------------------------------ building blocks */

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

export function Card({ title, children, extra }: { title?: string; children: React.ReactNode; extra?: React.ReactNode }) {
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
  'id', 'layout', 'contenido', 'descripcion', 'requisitos', 'procedimiento', 'modulos', 'salidas', 'plazos', 'horarios',
  'breadcrumbs', 'meta', '_status', 'proyectos', 'posts', 'ciclos', 'sizes', 'menu', 'galeria', 'autores', 'titulo', 'nombre',
])

/** Value of a field as UI: relations become links, uploads thumbnails, dates formatted. */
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

/** Field name → collection, for relationship fields whose name is not the collection slug. */
const REL_FIELD: Record<string, string> = {
  blog: 'blogs',
  area: 'areas',
  ciclo: 'ciclos',
  categorias: 'categorias',
  areas: 'areas',
  parent: 'pages',
  adjuntos: 'documentos',
  formularios: 'documentos',
  planEstudios: 'documentos',
  folleto: 'documentos',
  memoria: 'documentos',
  documento: 'documentos',
  curso: 'cursos-academicos',
  autor: 'users',
}

export function Properties({ doc, locale, extra = [] }: { doc: Doc; locale: Locale; extra?: [string, React.ReactNode][] }) {
  const entries = Object.entries(doc).filter(([k]) => !HIDDEN.has(k))
  return (
    <dl className="nx-props">
      {extra.map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
      {entries.map(([k, v]) =>
        v && typeof v === 'object' && !Array.isArray(v) && !('id' in v) && !('mimeType' in v) && !('relationTo' in v) ? (
          Object.entries(v as Doc).map(([k2, v2]) => (
            <div key={`${k}.${k2}`}>
              <dt>
                {k}.{k2}
              </dt>
              <dd>
                <Value v={v2} locale={locale} k={k2} />
              </dd>
            </div>
          ))
        ) : (
          <div key={k}>
            <dt>{k}</dt>
            <dd>
              <Value v={v} locale={locale} k={k} />
            </dd>
          </div>
        ),
      )}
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
            {g.items.map((i, n) => (
              <li key={`${i.href}-${n}`}>
                <a href={i.href === '#' ? undefined : u(i.href, locale)}>
                  {i.type && <span className={`nx-dot nx-dot--${i.type}`} title={TYPE_LABEL[i.type] ?? i.type} />}
                  <span className="nx-rel-title">{i.title}</span>
                </a>
                {i.meta && <span className="nx-rel-meta">{i.meta}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}

/** Rich text with links kept inside the explorer. */
export function RichText({ data, locale }: { data?: unknown; locale: Locale }) {
  if (!data || typeof data !== 'object') return null
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    upload: ({ node }) => {
      const doc = (node as { value?: unknown }).value as Doc | undefined
      if (!doc || typeof doc !== 'object') return <span className="nx-missing">[imagen no disponible]</span>
      if (!doc.mimeType?.startsWith('image')) return <a href={relUrl(doc.url)}>{doc.filename}</a>
      // eslint-disable-next-line @next/next/no-img-element
      return <img className="nx-rt-img" src={imgSrc(doc, 'card') ?? relUrl(doc.url)} alt={doc.alt ?? ''} loading="lazy" />
    },
    link: ({ node, nodesToJSX }) => {
      const url = node.fields.url ?? '#'
      const external = /^https?:/.test(url)
      return (
        <a href={external ? url : u(url, locale)} className={external ? 'nx-ext' : undefined} {...(external ? { target: '_blank', rel: 'noreferrer' } : {})}>
          {nodesToJSX({ nodes: node.children })}
        </a>
      )
    },
  })
  return <LexicalRichText data={data as SerializedEditorState} className="nx-rt" converters={converters} />
}

export function Table({ head, rows, empty = 'Sin elementos.' }: { head: string[]; rows: React.ReactNode[][]; empty?: string }) {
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

export function Pager({ page, pages, href }: { page: number; pages: number; href: (p: number) => string }) {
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
