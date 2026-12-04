import type { CollectionSlug, ServerProps } from 'payload'
import Link from 'next/link'
import type { User } from '@/payload-types'
import './index.scss'

/* ------------------------------------------------------------------ helpers */

const TZ = 'Europe/Madrid'
const DAY = 24 * 60 * 60 * 1000

const greeting = (now: Date) => {
  const h = Number(new Intl.DateTimeFormat('es-ES', { hour: 'numeric', hour12: false, timeZone: TZ }).format(now))
  return h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'
}

const rtf = new Intl.RelativeTimeFormat('es', { numeric: 'auto' })
const relative = (iso: string, now: number) => {
  const diff = (new Date(iso).getTime() - now) / 1000
  const abs = Math.abs(diff)
  if (abs < 60) return 'ahora mismo'
  if (abs < 3600) return rtf.format(Math.round(diff / 60), 'minute')
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), 'hour')
  return rtf.format(Math.round(diff / 86400), 'day')
}

const fmtDate = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: TZ }).format(new Date(iso))

const LABELS: Partial<Record<CollectionSlug, string>> = {
  posts: 'Noticia',
  pages: 'Página',
  ciclos: 'Ciclo',
  proyectos: 'Proyecto',
  tramites: 'Trámite',
  documentos: 'Documento',
}

type Plazo = { tramite: string; id: number; descripcion: string; inicio: string; fin: string; abierto: boolean; progreso: number }

/* ------------------------------------------------------------------ component */

export async function Dashboard({ payload, user: rawUser, permissions }: ServerProps) {
  const user = rawUser as unknown as User | undefined
  if (!user) return null

  const admin = payload.config.routes.admin
  const now = new Date()
  const nowMs = now.getTime()
  const weekAgo = new Date(nowMs - 7 * DAY).toISOString()
  const canRead = (slug: CollectionSlug) => Boolean(permissions?.collections?.[slug]?.read)
  const q = { user, overrideAccess: false } as const

  const count = async (slug: CollectionSlug, where?: Parameters<typeof payload.count>[0]['where']) =>
    canRead(slug) ? (await payload.count({ collection: slug, where, ...q })).totalDocs : null

  /* ---- metrics ---- */
  const [publicadas, borradores, ciclos, envios, candidaturas, documentos] = await Promise.all([
    count('posts', { _status: { equals: 'published' } }),
    count('posts', { _status: { equals: 'draft' } }),
    count('ciclos', { _status: { equals: 'published' } }),
    count('form-submissions', { createdAt: { greater_than: weekAgo } }),
    count('candidaturas', { createdAt: { greater_than: weekAgo } }),
    count('documentos'),
  ])

  /* ---- procedure deadlines (open now or opening within 30 days) ---- */
  let plazos: Plazo[] = []
  if (canRead('tramites')) {
    const { docs } = await payload.find({
      collection: 'tramites',
      where: { _status: { equals: 'published' } },
      limit: 200,
      depth: 0,
      select: { titulo: true, plazos: true },
      ...q,
    })
    plazos = docs
      .flatMap((t) =>
        (t.plazos ?? []).map((p) => {
          const ini = new Date(p.inicio).getTime()
          const fin = new Date(p.fin).getTime() + DAY - 1
          return {
            tramite: t.titulo,
            id: t.id,
            descripcion: p.descripcion,
            inicio: p.inicio,
            fin: p.fin,
            abierto: ini <= nowMs && nowMs <= fin,
            progreso: Math.min(100, Math.max(0, ((nowMs - ini) / (fin - ini)) * 100)),
            _ini: ini,
            _fin: fin,
          }
        }),
      )
      .filter((p) => p._fin >= nowMs && p._ini <= nowMs + 30 * DAY)
      .sort((a, b) => Number(b.abierto) - Number(a.abierto) || a._fin - b._fin)
      .slice(0, 6)
  }

  /* ---- pending drafts ---- */
  const drafts = canRead('posts')
    ? (
        await payload.find({
          collection: 'posts',
          where: { _status: { equals: 'draft' } },
          sort: '-updatedAt',
          limit: 5,
          depth: 1,
          select: { titulo: true, updatedAt: true, autor: true, blog: true },
          ...q,
        })
      ).docs
    : []

  /* ---- recent activity ---- */
  const feedSlugs = (['posts', 'pages', 'ciclos', 'proyectos', 'tramites', 'documentos'] as const).filter(canRead)
  const feed = (
    await Promise.all(
      feedSlugs.map(async (slug) => {
        const { docs } = await payload.find({
          collection: slug,
          sort: '-updatedAt',
          limit: 5,
          depth: 0,
          ...q,
        })
        return docs.map((d) => {
          const doc = d as { id: number; updatedAt: string; titulo?: string; nombre?: string; filename?: string; _status?: string }
          return {
            slug,
            id: doc.id,
            title: doc.titulo ?? doc.nombre ?? doc.filename ?? `#${doc.id}`,
            updatedAt: doc.updatedAt,
            status: doc._status,
          }
        })
      }),
    )
  )
    .flat()
    .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
    .slice(0, 8)

  /* ---- courses per area ---- */
  const areas = canRead('areas')
    ? (await payload.find({ collection: 'areas', limit: 20, depth: 0, sort: 'nombre', select: { nombre: true, color: true, slug: true }, ...q })).docs
    : []
  const ciclosPorArea = canRead('ciclos')
    ? await Promise.all(areas.map((a) => count('ciclos', { area: { equals: a.id } })))
    : []

  const ajustes = await payload.findGlobal({ slug: 'ajustes', depth: 1 })
  const curso = typeof ajustes.cursoVigente === 'object' ? ajustes.cursoVigente?.nombre : null

  const nombre = user.nombre?.split(' ')[0] || user.email.split('@')[0]
  const fechaRaw = new Intl.DateTimeFormat('es-ES', { weekday: 'long', day: 'numeric', month: 'long', timeZone: TZ }).format(now)
  const fecha = fechaRaw.charAt(0).toUpperCase() + fechaRaw.slice(1)
  const stripe = areas.map((a) => a.color).filter(Boolean) as string[]

  const stats = [
    { label: 'Noticias publicadas', value: publicadas, href: `${admin}/collections/posts?where[_status][equals]=published` },
    { label: 'Borradores', value: borradores, href: `${admin}/collections/posts?where[_status][equals]=draft`, warn: (borradores ?? 0) > 0 },
    { label: 'Ciclos publicados', value: ciclos, href: `${admin}/collections/ciclos` },
    { label: 'Documentos', value: documentos, href: `${admin}/collections/documentos` },
    { label: 'Envíos · 7 días', value: envios, href: `${admin}/collections/form-submissions` },
    { label: 'Candidaturas · 7 días', value: candidaturas, href: `${admin}/collections/candidaturas` },
  ].filter((s) => s.value !== null)

  const actions = [
    canRead('posts') && permissions?.collections?.posts?.create && { label: 'Nueva noticia', href: `${admin}/collections/posts/create` },
    canRead('documentos') && permissions?.collections?.documentos?.create && { label: 'Subir PDF', href: `${admin}/collections/documentos/create` },
    canRead('tramites') && permissions?.collections?.tramites?.create && { label: 'Nuevo trámite', href: `${admin}/collections/tramites/create` },
    canRead('pages') && permissions?.collections?.pages?.create && { label: 'Nueva página', href: `${admin}/collections/pages/create` },
  ].filter(Boolean) as { label: string; href: string }[]

  return (
    <div className="adz-dash">
      {/* ---------------- HERO ---------------- */}
      <section className="adz-hero">
        <div className="adz-hero__ten" aria-hidden>
          10
        </div>
        <div className="adz-hero__body">
          <p className="adz-hero__date">{fecha}</p>
          <h1 className="adz-hero__title">
            {greeting(now)}, <span>{nombre}</span>
          </h1>
          <div className="adz-hero__meta">
            {curso && <span className="adz-chip adz-chip--solid">Curso {curso}</span>}
            {user.roles?.map((r) => (
              <span key={r} className="adz-chip">
                {r}
              </span>
            ))}
          </div>
          <div className="adz-hero__actions">
            {actions.map((a) => (
              <Link key={a.href} href={a.href} className="adz-btn adz-btn--primary">
                + {a.label}
              </Link>
            ))}
            <a href="/" target="_blank" rel="noreferrer" className="adz-btn">
              Ver la web ↗
            </a>
          </div>
        </div>
        <div className="adz-hero__stripe" aria-hidden>
          {stripe.map((c) => (
            <span key={c} style={{ background: c }} />
          ))}
        </div>
      </section>

      {/* ---------------- STATS ---------------- */}
      <section className="adz-stats">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className={`adz-stat${s.warn ? ' adz-stat--warn' : ''}`}>
            <span className="adz-stat__value">{s.value}</span>
            <span className="adz-stat__label">{s.label}</span>
          </Link>
        ))}
      </section>

      {/* ---------------- PANELS ---------------- */}
      <section className="adz-grid">
        {canRead('tramites') && (
          <article className="adz-panel">
            <header className="adz-panel__head">
              <h2>Plazos de Secretaría</h2>
              <Link href={`${admin}/collections/tramites`}>Ver trámites →</Link>
            </header>
            {plazos.length === 0 ? (
              <p className="adz-empty">No hay plazos abiertos ni próximos (30 días).</p>
            ) : (
              <ul className="adz-plazos">
                {plazos.map((p, i) => (
                  <li key={`${p.id}-${i}`}>
                    <Link href={`${admin}/collections/tramites/${p.id}`} className="adz-plazo">
                      <div className="adz-plazo__top">
                        <strong>{p.tramite}</strong>
                        <span className={`adz-badge ${p.abierto ? 'adz-badge--open' : 'adz-badge--soon'}`}>
                          {p.abierto ? 'Abierto' : `Abre ${fmtDate(p.inicio)}`}
                        </span>
                      </div>
                      <div className="adz-plazo__sub">
                        {p.descripcion} · hasta {fmtDate(p.fin)}
                      </div>
                      {p.abierto && (
                        <div className="adz-bar">
                          <span style={{ width: `${p.progreso}%` }} />
                        </div>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </article>
        )}

        {canRead('posts') && (
          <article className="adz-panel">
            <header className="adz-panel__head">
              <h2>Borradores pendientes</h2>
              <Link href={`${admin}/collections/posts?where[_status][equals]=draft`}>Ver todos →</Link>
            </header>
            {drafts.length === 0 ? (
              <p className="adz-empty">Todo publicado. ✨</p>
            ) : (
              <ul className="adz-list">
                {drafts.map((d) => (
                  <li key={d.id}>
                    <Link href={`${admin}/collections/posts/${d.id}`}>
                      <span className="adz-list__title">{d.titulo}</span>
                      <span className="adz-list__meta">
                        {typeof d.autor === 'object' && d.autor ? (d.autor.nombre ?? d.autor.email) : '—'}
                        {typeof d.blog === 'object' && d.blog ? ` · ${d.blog.nombre}` : ''} · {relative(d.updatedAt, nowMs)}
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </article>
        )}

        <article className="adz-panel adz-panel--wide">
          <header className="adz-panel__head">
            <h2>Actividad reciente</h2>
          </header>
          {feed.length === 0 ? (
            <p className="adz-empty">Sin actividad todavía.</p>
          ) : (
            <ul className="adz-feed">
              {feed.map((f) => (
                <li key={`${f.slug}-${f.id}`}>
                  <Link href={`${admin}/collections/${f.slug}/${f.id}`}>
                    <span className={`adz-dot adz-dot--${f.slug}`} />
                    <span className="adz-feed__type">{LABELS[f.slug]}</span>
                    <span className="adz-feed__title">{f.title}</span>
                    {f.status === 'draft' && <span className="adz-badge adz-badge--draft">borrador</span>}
                    <span className="adz-feed__time">{relative(f.updatedAt, nowMs)}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </article>

        {areas.length > 0 && (
          <article className="adz-panel adz-panel--wide">
            <header className="adz-panel__head">
              <h2>Oferta por áreas</h2>
              <Link href={`${admin}/collections/ciclos`}>Ver ciclos →</Link>
            </header>
            <div className="adz-areas">
              {areas.map((a, i) => (
                <Link
                  key={a.id}
                  href={`${admin}/collections/ciclos?where[area][equals]=${a.id}`}
                  className="adz-area"
                  style={{ ['--area' as string]: a.color ?? 'var(--theme-elevation-400)' }}
                >
                  <span className="adz-area__count">{ciclosPorArea[i] ?? 0}</span>
                  <span className="adz-area__name">{a.nombre}</span>
                </Link>
              ))}
            </div>
          </article>
        )}
      </section>

      <h2 className="adz-section-title">Colecciones</h2>
    </div>
  )
}
