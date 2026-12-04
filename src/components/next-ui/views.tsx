import type { CollectionSlug, Where } from 'payload'
import type { Locale } from '@/lib/i18n'
import { imgSrc, relUrl } from '@/lib/urls'
import { find, hasEnglish, payload, relationsOf, titleOf, urlOf, type Doc } from '@/lib/next-ui/data'
import { Card, fecha, PageHead, Pager, Properties, Relations, RichText, Table, TYPE_LABEL, u } from './ui'

type Q = Record<string, string | undefined>
const A = ({ href, locale, children }: { href: string; locale: Locale; children: React.ReactNode }) => <a href={u(href, locale)}>{children}</a>
const rel = (coll: string, d: unknown, locale: Locale) =>
  d && typeof d === 'object' ? (
    <A href={urlOf(coll, d as Doc)} locale={locale}>
      {titleOf(d as Doc)}
    </A>
  ) : (
    <span className="nx-muted">—</span>
  )
const many = (coll: string, v: unknown, locale: Locale) =>
  Array.isArray(v) && v.length ? (
    <span className="nx-inline-list">
      {v.filter((x) => typeof x === 'object').map((x: Doc) => (
        <span key={x.id} className="nx-tag">
          {rel(coll, x, locale)}
        </span>
      ))}
    </span>
  ) : (
    <span className="nx-muted">—</span>
  )

/* ------------------------------------------------------------------ home */

export async function HomeView({ locale }: { locale: Locale }) {
  const p = await payload()
  const [header, footer, posts, areas, ciclos] = await Promise.all([
    p.findGlobal({ slug: 'header', locale, depth: 1 }) as Promise<Doc>,
    p.findGlobal({ slug: 'footer', locale, depth: 1 }) as Promise<Doc>,
    find('posts', locale, {}, { limit: 8, sort: '-publishedAt', depth: 1 }),
    find('areas', locale, {}, { limit: 20, sort: 'nombre' }),
    find('ciclos', locale, {}, { limit: 100, depth: 0 }),
  ])
  const counts: [string, string, number][] = await Promise.all(
    (
      [
        ['pages', '/_/pages'],
        ['posts', '/_/posts'],
        ['ciclos', '/_/ciclos'],
        ['areas', '/oferta-educativa'],
        ['proyectos', '/proyectos'],
        ['documentos', '/_/documentos'],
        ['categorias', '/_/categorias'],
        ['media', '/_/media'],
      ] as const
    ).map(async ([c, h]) => [c, h, (await find(c, locale, {}, { limit: 1, depth: 0 })).totalDocs] as [string, string, number]),
  )
  const linkOf = (l: Doc) => (l.tipo === 'interno' && l.referencia?.value ? urlOf(l.referencia.relationTo, l.referencia.value) : l.url || '')

  return (
    <>
      <PageHead type="Resumen" title="Arquitectura de la información" sub="Todo lo que hay en la base de datos, con las mismas rutas que la web pública." />
      <div className="nx-stats">
        {counts.map(([c, h, n]) => (
          <a key={c} href={u(h, locale)} className="nx-stat">
            <span className={`nx-dot nx-dot--${c}`} />
            <strong>{n.toLocaleString('es-ES')}</strong>
            <span>{TYPE_LABEL[c] ?? c}</span>
          </a>
        ))}
      </div>
      <div className="nx-grid">
        <Card title="Menú principal" extra={<span className="nx-muted">global header</span>}>
          <ul className="nx-tree">
            {(header.nav ?? []).map((top: Doc) => (
              <li key={top.id}>
                <span className="nx-tree-row">
                  {linkOf(top) ? <A href={linkOf(top)} locale={locale}>{top.label}</A> : <strong>{top.label}</strong>}
                  <code>{linkOf(top) || 'sin enlace'}</code>
                </span>
                {!!top.children?.length && (
                  <ul>
                    {top.children.map((c: Doc) => (
                      <li key={c.id}>
                        <span className="nx-tree-row">
                          <A href={linkOf(c)} locale={locale}>
                            {c.label}
                          </A>
                          <code>{linkOf(c)}</code>
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
        </Card>
        <div className="nx-stack">
          <Card title="Oferta educativa">
            <ul className="nx-tree">
              {areas.docs.map((a) => (
                <li key={a.id}>
                  <span className="nx-tree-row">
                    <span className="nx-swatch">
                      <i style={{ background: a.color ?? '#ccc' }} />
                      <A href={urlOf('areas', a)} locale={locale}>
                        {a.nombre}
                      </A>
                    </span>
                  </span>
                  <ul>
                    {ciclos.docs
                      .filter((c) => c.area === a.id)
                      .map((c) => (
                        <li key={c.id}>
                          <A href={urlOf('ciclos', { ...c, area: a })} locale={locale}>
                            {c.nombre}
                          </A>
                        </li>
                      ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Card>
          <Card title="Últimas noticias" extra={<A href="/_/posts" locale={locale}>Ver todas</A>}>
            <Table
              head={['Título', 'Blog', 'Fecha']}
              rows={posts.docs.map((d) => [rel('posts', d, locale), rel('blogs', d.blog, locale), fecha(d.publishedAt)])}
            />
          </Card>
          <Card title="Pie de página">
            <ul className="nx-tree">
              {(footer.columnas ?? []).map((c: Doc) => (
                <li key={c.id}>
                  <strong>{c.titulo}</strong>
                  <ul>
                    {(c.enlaces ?? []).map((l: Doc) => (
                      <li key={l.id}>
                        <span className="nx-tree-row">
                          <A href={linkOf(l)} locale={locale}>
                            {l.label}
                          </A>
                          <code>{linkOf(l)}</code>
                        </span>
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ document */

const TITLE_FIELD: Partial<Record<string, string>> = { ciclos: 'nombre', areas: 'nombre', blogs: 'nombre', categorias: 'nombre' }

export async function DocView({ collection, doc, locale, path }: { collection: CollectionSlug; doc: Doc; locale: Locale; path: string }) {
  const localized = !['proyectos', 'partners'].includes(collection)
  const [groups, en] = await Promise.all([
    relationsOf(collection, doc, locale),
    localized ? hasEnglish(collection, doc.id, TITLE_FIELD[collection] ?? 'titulo') : Promise.resolve(null),
  ])
  const chips: { label: string; tone?: 'ok' | 'warn' | 'bad' | 'info' }[] = []
  if (doc._status) chips.push({ label: doc._status === 'published' ? 'Publicado' : 'Borrador', tone: doc._status === 'published' ? 'ok' : 'warn' })
  if (en !== null) chips.push({ label: en ? 'Tiene EN' : 'Sin EN (muestra ES)', tone: en ? 'ok' : 'warn' })
  if (doc.esEvento) chips.push({ label: 'Evento' })
  if (doc.destacado) chips.push({ label: 'Destacado' })

  return (
    <>
      <PageHead
        type={TYPE_LABEL[collection] ?? collection}
        title={titleOf(doc)}
        sub={
          <>
            <code>{path}</code> · actualizado {fecha(doc.updatedAt)}
          </>
        }
        chips={chips}
        actions={
          <>
            <a className="nx-btn" href={`/admin/collections/${collection}/${doc.id}`}>
              Editar
            </a>
          </>
        }
      />
      <div className="nx-split">
        <div className="nx-stack">
          <Body collection={collection} doc={doc} locale={locale} />
          <Card title="Propiedades">
            <Properties doc={doc} locale={locale} extra={[['id', String(doc.id)]]} />
          </Card>
        </div>
        <aside className="nx-aside">
          <Card title="Relaciones">
            <Relations groups={groups} locale={locale} />
          </Card>
        </aside>
      </div>
    </>
  )
}

/** Collection-specific content: rich text, blocks, tables. */
async function Body({ collection, doc: d, locale }: { collection: CollectionSlug; doc: Doc; locale: Locale }) {
  switch (collection) {
    case 'pages':
      return (
        <Card title="Contenido" extra={<span className="nx-muted">{d.layout?.length ?? 0} bloques</span>}>
          {(d.layout ?? []).length === 0 && <p className="nx-muted">Página sin bloques.</p>}
          {(d.layout ?? []).map((b: Doc) => (
            <div key={b.id} className="nx-block">
              <div className="nx-block-type">{b.blockType}</div>
              {b.blockType === 'textoRico' && <RichText data={b.contenido} locale={locale} />}
              {b.blockType === 'hero' && (
                <div>
                  <strong>{b.titulo}</strong>
                  <p>{b.subtitulo}</p>
                </div>
              )}
              {b.blockType === 'acordeon' &&
                (b.items ?? []).map((i: Doc) => (
                  <details key={i.id}>
                    <summary>{i.titulo}</summary>
                    <RichText data={i.contenido} locale={locale} />
                  </details>
                ))}
              {b.blockType === 'enlaces' && (
                <ul>
                  {(b.items ?? []).map((i: Doc) => (
                    <li key={i.id}>
                      <A href={i.url ?? '#'} locale={locale}>
                        {i.label ?? i.titulo ?? i.url}
                      </A>
                    </li>
                  ))}
                </ul>
              )}
              {b.blockType.startsWith('lista') && <p className="nx-muted">Listado dinámico: su contenido aparece en Relaciones.</p>}
              {b.blockType === 'galeria' && <Gallery items={b.imagenes} />}
            </div>
          ))}
        </Card>
      )
    case 'posts':
      return (
        <Card title="Contenido">
          {d.imagenDestacada && typeof d.imagenDestacada === 'object' && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="nx-hero" src={imgSrc(d.imagenDestacada, 'card') ?? ''} alt="" />
          )}
          {d.extracto && <p className="nx-lead">{d.extracto}</p>}
          <RichText data={d.contenido} locale={locale} />
        </Card>
      )
    case 'ciclos': {
      const mods: Doc[] = d.modulos ?? []
      const total = (c: string) => mods.filter((m) => m.curso === c).reduce((s, m) => s + (m.horas ?? 0), 0)
      return (
        <>
          <Card title="Ficha">
            <dl className="nx-props nx-props--wide">
              {[
                ['Titulación', d.titulacion],
                ['Nivel', d.nivel],
                ['Duración', d.duracionHoras ? `${d.duracionHoras} h · ${d.cursos ?? 2} cursos` : null],
                ['ECTS', d.ects],
                ['Turno', d.turno],
                ['Prácticas', d.practicas],
              ].map(([k, v]) => (
                <div key={k}>
                  <dt>{k}</dt>
                  <dd>{v ?? <span className="nx-muted">—</span>}</dd>
                </div>
              ))}
            </dl>
            {d.resumen && <p className="nx-lead">{d.resumen}</p>}
          </Card>
          <Card title="Módulos (cuadro horario)" extra={<span className="nx-muted">1º: {total('1')} h · 2º: {total('2')} h</span>}>
            <Table head={['Curso', 'Módulo', 'Horas', 'Tipo']} rows={mods.map((m) => [m.curso ? `${m.curso}º` : '—', m.nombre, m.horas ?? '—', m.tipo ?? '—'])} />
          </Card>
          {!!d.salidas?.length && (
            <Card title="Salidas profesionales">
              <ul className="nx-list">
                {d.salidas.map((s: Doc) => (
                  <li key={s.id}>{s.texto}</li>
                ))}
              </ul>
            </Card>
          )}
          {d.descripcion && (
            <Card title="Descripción">
              <RichText data={d.descripcion} locale={locale} />
            </Card>
          )}
        </>
      )
    }
    case 'tramites':
      return (
        <>
          {d.resumen && (
            <Card title="Resumen">
              <p>{d.resumen}</p>
              {d.destinatarios && <p className="nx-muted">Destinatarios: {d.destinatarios}</p>}
            </Card>
          )}
          <Card title="Plazos">
            <Table head={['Descripción', 'Inicio', 'Fin']} rows={(d.plazos ?? []).map((p: Doc) => [p.descripcion, fecha(p.inicio), fecha(p.fin)])} />
          </Card>
          {d.requisitos && (
            <Card title="Requisitos">
              <RichText data={d.requisitos} locale={locale} />
            </Card>
          )}
          {d.procedimiento && (
            <Card title="Procedimiento">
              <RichText data={d.procedimiento} locale={locale} />
            </Card>
          )}
        </>
      )
    case 'proyectos':
      return (
        <Card title="Proyecto">
          {(d.autores ?? []).length > 0 && <p className="nx-lead">{d.autores.map((a: Doc) => a.nombre).join(', ')}</p>}
          <Gallery items={[d.imagenPrincipal, ...(d.galeria ?? [])]} />
          <RichText data={d.descripcion} locale={locale} />
        </Card>
      )
    case 'blogs':
      return <BlogPosts blog={d} locale={locale} page={1} />
    case 'categorias': {
      const r = await find('posts', locale, { categorias: { in: [d.id] } }, { limit: 50, sort: '-publishedAt' })
      return (
        <Card title="Entradas" extra={<span className="nx-muted">{r.totalDocs}</span>}>
          <Table head={['Título', 'Blog', 'Fecha']} rows={r.docs.map((p) => [rel('posts', p, locale), rel('blogs', p.blog, locale), fecha(p.publishedAt)])} />
        </Card>
      )
    }
    default:
      return null
  }
}

function Gallery({ items }: { items?: unknown[] }) {
  const imgs = (items ?? []).filter((x): x is Doc => Boolean(x && typeof x === 'object'))
  if (!imgs.length) return null
  return (
    <div className="nx-gallery">
      {imgs.map((m) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={m.id} src={imgSrc(m, 'thumbnail') ?? relUrl(m.url)} alt={m.alt ?? ''} loading="lazy" />
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ blogs */

async function BlogPosts({ blog, locale, page }: { blog: Doc; locale: Locale; page: number }) {
  const r = await find('posts', locale, { blog: { equals: blog.id } }, { limit: 25, page, sort: '-publishedAt', depth: 1 })
  return (
    <Card title="Entradas" extra={<span className="nx-muted">{r.totalDocs}</span>}>
      <Table
        head={['Título', 'Categorías', 'Fecha']}
        rows={r.docs.map((p) => [rel('posts', p, locale), many('categorias', p.categorias, locale), fecha(p.publishedAt)])}
      />
      <Pager page={page} pages={r.totalPages} href={(n) => u(`${urlOf('blogs', blog)}/page/${n}`, locale)} />
    </Card>
  )
}

export async function BlogView({ blog, page, locale }: { blog: Doc; page: number; locale: Locale }) {
  const groups = await relationsOf('blogs', blog, locale)
  return (
    <>
      <PageHead type="Blog" title={blog.nombre} sub={blog.descripcion} chips={[{ label: blog.ruta ? `/${blog.ruta}` : 'Blog principal' }]} />
      <div className="nx-split">
        <div className="nx-stack">
          <BlogPosts blog={blog} locale={locale} page={page} />
          <Card title="Propiedades">
            <Properties doc={blog} locale={locale} />
          </Card>
        </div>
        <aside className="nx-aside">
          <Card title="Relaciones">
            <Relations groups={groups} locale={locale} />
          </Card>
        </aside>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ lists */

export async function AreasView({ locale }: { locale: Locale }) {
  const [areas, ciclos] = await Promise.all([find('areas', locale, {}, { sort: 'nombre' }), find('ciclos', locale, {}, { limit: 100, depth: 0 })])
  return (
    <>
      <PageHead type="Oferta educativa" title="Áreas y ciclos" sub={`${areas.totalDocs} áreas · ${ciclos.totalDocs} ciclos`} />
      <div className="nx-cards">
        {areas.docs.map((a) => {
          const cs = ciclos.docs.filter((c) => c.area === a.id)
          return (
            <section key={a.id} className="nx-card nx-card--accent" style={{ '--accent': a.color ?? '#94a3b8' } as React.CSSProperties}>
              <header>
                <h2>
                  <A href={urlOf('areas', a)} locale={locale}>
                    {a.nombre}
                  </A>
                </h2>
                <span className="nx-count">{cs.length}</span>
              </header>
              <ul className="nx-list nx-card-body">
                {cs.map((c) => (
                  <li key={c.id}>
                    <A href={urlOf('ciclos', { ...c, area: a })} locale={locale}>
                      {c.nombre}
                    </A>
                    <span className="nx-muted"> · {c.nivel ?? ''} {c.duracionHoras ? `${c.duracionHoras} h` : ''}</span>
                  </li>
                ))}
                {!cs.length && <li className="nx-muted">Sin ciclos</li>}
              </ul>
            </section>
          )
        })}
      </div>
    </>
  )
}

type Col = { head: string; cell: (d: Doc, l: Locale) => React.ReactNode }
const LISTS: Partial<Record<string, { title: string; sort?: string; search: string; cols: Col[]; depth?: number; limit?: number }>> = {
  pages: {
    title: 'Páginas',
    sort: 'titulo',
    search: 'titulo',
    limit: 0,
    depth: 0,
    cols: [
      { head: 'Ruta', cell: (d, l) => <A href={urlOf('pages', d)} locale={l}><code style={{ paddingLeft: `${((d.breadcrumbs?.length ?? 1) - 1) * 14}px` }}>{urlOf('pages', d)}</code></A> },
      { head: 'Título', cell: (d) => d.titulo },
      { head: 'Bloques', cell: (d) => (d.layout ?? []).map((b: Doc) => b.blockType).join(', ') || '—' },
      { head: 'Actualizada', cell: (d) => fecha(d.updatedAt) },
    ],
  },
  posts: {
    title: 'Noticias',
    sort: '-publishedAt',
    search: 'titulo',
    cols: [
      { head: 'Título', cell: (d, l) => rel('posts', d, l) },
      { head: 'Blog', cell: (d, l) => rel('blogs', d.blog, l) },
      { head: 'Categorías', cell: (d, l) => many('categorias', d.categorias, l) },
      { head: 'Fecha', cell: (d) => fecha(d.publishedAt) },
    ],
  },
  ciclos: {
    title: 'Ciclos',
    sort: 'nombre',
    search: 'nombre',
    cols: [
      { head: 'Ciclo', cell: (d, l) => rel('ciclos', d, l) },
      { head: 'Área', cell: (d, l) => rel('areas', d.area, l) },
      { head: 'Nivel', cell: (d) => d.nivel ?? '—' },
      { head: 'Horas', cell: (d) => d.duracionHoras ?? '—' },
      { head: 'ECTS', cell: (d) => d.ects ?? '—' },
      { head: 'Módulos', cell: (d) => d.modulos?.length ?? 0 },
      { head: 'Plan PDF', cell: (d) => (d.planEstudios ? 'Sí' : '—') },
    ],
  },
  categorias: {
    title: 'Categorías',
    sort: 'nombre',
    search: 'nombre',
    limit: 0,
    cols: [
      { head: 'Categoría', cell: (d, l) => rel('categorias', d, l) },
      { head: 'Slug', cell: (d) => <code>{d.slug}</code> },
    ],
  },
  tramites: {
    title: 'Trámites',
    sort: 'orden',
    search: 'titulo',
    cols: [
      { head: 'Trámite', cell: (d, l) => rel('tramites', d, l) },
      { head: 'Categoría', cell: (d) => d.categoria ?? '—' },
      { head: 'Plazos', cell: (d) => d.plazos?.length ?? 0 },
    ],
  },
  documentos: {
    title: 'Documentos',
    sort: '-updatedAt',
    search: 'titulo',
    cols: [
      { head: 'Título', cell: (d, l) => <A href={`/_/documentos/${d.id}`} locale={l}>{d.titulo}</A> },
      { head: 'Tipo', cell: (d) => d.tipo ?? '—' },
      { head: 'Curso', cell: (d) => titleOf(d.curso) || '—' },
      { head: 'Archivo', cell: (d) => <a href={relUrl(d.url)}>{d.filename}</a> },
    ],
  },
  partners: {
    title: 'Partners',
    sort: 'pais',
    search: 'nombre',
    cols: [
      { head: 'Nombre', cell: (d, l) => <A href={`/_/partners/${d.id}`} locale={l}>{d.nombre}</A> },
      { head: 'País', cell: (d) => d.pais },
      { head: 'Ciudad', cell: (d) => d.ciudad ?? '—' },
      { head: 'Áreas', cell: (d, l) => many('areas', d.areas, l) },
    ],
  },
  media: {
    title: 'Imágenes',
    sort: '-createdAt',
    search: 'filename',
    depth: 0,
    cols: [
      // eslint-disable-next-line @next/next/no-img-element
      { head: '', cell: (d) => <img className="nx-thumb" src={imgSrc(d, 'thumbnail') ?? ''} alt="" loading="lazy" /> },
      { head: 'Archivo', cell: (d, l) => <A href={`/_/media/${d.id}`} locale={l}>{d.filename}</A> },
      { head: 'Alt', cell: (d) => d.alt || <span className="nx-muted">sin alt</span> },
      { head: 'Tamaño', cell: (d) => (d.width ? `${d.width}×${d.height}` : '—') },
    ],
  },
  proyectos: {
    title: 'Proyectos finales',
    sort: '-updatedAt',
    search: 'titulo',
    cols: [
      { head: 'Proyecto', cell: (d, l) => rel('proyectos', d, l) },
      { head: 'Ciclo', cell: (d, l) => rel('ciclos', d.ciclo, l) },
      { head: 'Curso', cell: (d) => titleOf(d.curso) || '—' },
      { head: 'Autores', cell: (d) => (d.autores ?? []).map((a: Doc) => a.nombre).join(', ') || '—' },
    ],
  },
}

export async function ListView({ collection, locale, q, path }: { collection: CollectionSlug; locale: Locale; q: Q; path: string }) {
  const cfg = LISTS[collection]
  if (!cfg) return <PageHead type="Colección" title={collection} sub="Esta colección no se muestra en el explorador." />
  const page = Number(q.p) || 1
  const where: Where = q.q ? { [cfg.search]: { like: q.q } } : {}
  const r = await find(collection, locale, where, { limit: cfg.limit ?? 50, page, sort: cfg.sort, depth: cfg.depth ?? 1 })
  const docs = collection === 'pages' ? [...r.docs].sort((a, b) => urlOf('pages', a).localeCompare(urlOf('pages', b))) : r.docs
  const qs = (p: number) => `${u(path, locale)}?${new URLSearchParams({ ...(q.q ? { q: q.q } : {}), p: String(p) })}`
  return (
    <>
      <PageHead
        type="Colección"
        title={cfg.title}
        sub={`${r.totalDocs.toLocaleString('es-ES')} documentos`}
        actions={
          <form className="nx-filter">
            <input name="q" defaultValue={q.q} placeholder={`Filtrar por ${cfg.search}…`} />
          </form>
        }
      />
      <Card>
        <Table head={cfg.cols.map((c) => c.head)} rows={docs.map((d) => cfg.cols.map((c) => c.cell(d, locale)))} />
        <Pager page={page} pages={r.totalPages} href={qs} />
      </Card>
    </>
  )
}

/** Any document by id (collections without a public page: documentos, partners, media). */
export async function RecordView({ collection, id, locale }: { collection: CollectionSlug; id: number; locale: Locale }) {
  const p = await payload()
  const d = (await p.findByID({ collection, id, locale, depth: 1 }).catch(() => null)) as Doc | null
  if (!d) return <PageHead type="No encontrado" title={`${collection} #${id}`} />
  // Where this record is used
  const uses: { label: string; c: CollectionSlug; where: Where }[] =
    collection === 'documentos'
      ? [
          { label: 'Adjunto en noticias', c: 'posts', where: { adjuntos: { in: [id] } } },
          { label: 'Plan de estudios / folleto de', c: 'ciclos', where: { or: [{ planEstudios: { equals: id } }, { folleto: { equals: id } }, { 'horarios.documento': { equals: id } }] } },
          { label: 'Formulario de trámites', c: 'tramites', where: { formularios: { in: [id] } } },
          { label: 'Memoria de proyectos', c: 'proyectos', where: { memoria: { equals: id } } },
        ]
      : collection === 'media'
        ? [
            { label: 'Imagen destacada de', c: 'posts', where: { imagenDestacada: { equals: id } } },
            { label: 'Imagen de ciclo', c: 'ciclos', where: { imagen: { equals: id } } },
            { label: 'Imagen de proyecto', c: 'proyectos', where: { or: [{ imagenPrincipal: { equals: id } }, { galeria: { in: [id] } }] } },
          ]
        : []
  const groups = (
    await Promise.all(
      uses.map(async (x) => ({
        label: x.label,
        items: (await find(x.c, locale, x.where, { limit: 30, depth: 1 })).docs.map((doc) => ({ title: titleOf(doc), href: urlOf(x.c, doc), type: x.c })),
      })),
    )
  ).filter((g) => g.items.length)
  return (
    <>
      <PageHead
        type={TYPE_LABEL[collection] ?? collection}
        title={titleOf(d)}
        actions={
          <a className="nx-btn" href={`/admin/collections/${collection}/${id}`}>
            Editar
          </a>
        }
      />
      <div className="nx-split">
        <div className="nx-stack">
          {d.mimeType?.startsWith('image') && (
            <Card>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img className="nx-hero" src={imgSrc(d, 'card') ?? relUrl(d.url)} alt={d.alt ?? ''} />
            </Card>
          )}
          <Card title="Propiedades">
            <Properties doc={d} locale={locale} extra={[['id', String(d.id)]]} />
          </Card>
        </div>
        <aside className="nx-aside">
          <Card title="Usado en">
            <Relations groups={groups} locale={locale} />
          </Card>
        </aside>
      </div>
    </>
  )
}

export async function SearchView({ q, locale }: { q: string; locale: Locale }) {
  const colls: [CollectionSlug, string][] = [
    ['pages', 'titulo'],
    ['ciclos', 'nombre'],
    ['posts', 'titulo'],
    ['tramites', 'titulo'],
    ['proyectos', 'titulo'],
    ['documentos', 'titulo'],
  ]
  const res = q ? await Promise.all(colls.map(async ([c, f]) => [c, await find(c, locale, { [f]: { like: q } }, { limit: 20 })] as const)) : []
  return (
    <>
      <PageHead
        type="Buscar"
        title={q ? `“${q}”` : 'Buscar'}
        actions={
          <form className="nx-filter">
            <input name="q" defaultValue={q} placeholder="Buscar en títulos…" autoFocus />
          </form>
        }
      />
      <div className="nx-stack">
        {res.map(([c, r]) =>
          r.totalDocs ? (
            <Card key={c} title={TYPE_LABEL[c]} extra={<span className="nx-count">{r.totalDocs}</span>}>
              <ul className="nx-list">
                {r.docs.map((d) => (
                  <li key={d.id}>
                    <A href={c === 'documentos' ? `/_/documentos/${d.id}` : urlOf(c, d)} locale={locale}>
                      {titleOf(d)}
                    </A>
                    <code className="nx-muted"> {c === 'documentos' ? '' : urlOf(c, d)}</code>
                  </li>
                ))}
              </ul>
            </Card>
          ) : null,
        )}
        {q && res.every(([, r]) => !r.totalDocs) && <p className="nx-muted">Sin resultados.</p>}
      </div>
    </>
  )
}
