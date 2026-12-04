import type { CollectionSlug, ServerProps } from 'payload'
import Link from 'next/link'
import type { User } from '@/payload-types'
import './index.scss'

/* ------------------------------------------------------------------ helpers */

/** A label from the config: plain string, or one per language. */
const text = (v: unknown, fallback: string): string =>
  typeof v === 'string'
    ? v
    : v && typeof v === 'object'
      ? String((v as Record<string, string>).es ?? Object.values(v)[0] ?? fallback)
      : fallback

type CatalogItem = {
  key: string
  icon: string
  label: string
  href: string
  createHref?: string
  count?: number
  updatedAt?: string
}

const TZ = 'Europe/Madrid'
const DAY = 24 * 60 * 60 * 1000

const greeting = (now: Date) => {
  const h = Number(
    new Intl.DateTimeFormat('es-ES', { hour: 'numeric', hour12: false, timeZone: TZ }).format(now),
  )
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
  new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', timeZone: TZ }).format(
    new Date(iso),
  )

const LABELS: Partial<Record<CollectionSlug, string>> = {
  posts: 'Noticia',
  pages: 'Página',
  ciclos: 'Ciclo',
  proyectos: 'Proyecto',
  tramites: 'Trámite',
  documentos: 'Documento',
}

type Plazo = {
  tramite: string
  id: number
  descripcion: string
  inicio: string
  fin: string
  abierto: boolean
  progreso: number
}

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

  const count = async (
    slug: CollectionSlug,
    where?: Parameters<typeof payload.count>[0]['where'],
  ) => (canRead(slug) ? (await payload.count({ collection: slug, where, ...q })).totalDocs : null)

  /* ---- metrics ---- */
  const [publicadas, borradores, ciclos, envios, candidaturas, documentos] = await Promise.all([
    count('posts', { _status: { equals: 'published' } }),
    count('posts', { _status: { equals: 'draft' } }),
    count('ciclos', { _status: { equals: 'published' } }),
    count('form-submissions', { createdAt: { greater_than: weekAgo } }),
    count('candidaturas', { createdAt: { greater_than: weekAgo } }),
    count('documentos'),
  ])

  /* ---- catalogue: every collection and global, grouped like the sidebar ---- */
  const groups = new Map<string, CatalogItem[]>()
  const push = (group: unknown, item: CatalogItem) => {
    const g = text(group, 'Otros')
    groups.set(g, [...(groups.get(g) ?? []), item])
  }
  const isHidden = (h: unknown) => (typeof h === 'function' ? h({ user }) : Boolean(h))
  await Promise.all([
    ...payload.config.collections
      .filter((c) => !c.slug.startsWith('payload-') && !isHidden(c.admin?.hidden))
      .filter((c) => canRead(c.slug as CollectionSlug))
      .map(async (c) => {
        const slug = c.slug as CollectionSlug
        const res = await payload.find({
          collection: slug,
          limit: 1,
          depth: 0,
          sort: '-updatedAt',
          select: { updatedAt: true },
          ...q,
        })
        push(c.admin?.group, {
          key: slug,
          icon: slug,
          label: text(c.labels?.plural, slug),
          href: `${admin}/collections/${slug}`,
          createHref: permissions?.collections?.[slug]?.create
            ? `${admin}/collections/${slug}/create`
            : undefined,
          count: res.totalDocs,
          updatedAt: (res.docs[0] as { updatedAt?: string } | undefined)?.updatedAt,
        })
      }),
    ...payload.config.globals
      .filter((g) => !isHidden(g.admin?.hidden) && permissions?.globals?.[g.slug]?.read)
      .map(async (g) => {
        const doc = (await payload.findGlobal({ slug: g.slug as never, depth: 0, ...q })) as {
          updatedAt?: string
        }
        push(g.admin?.group, {
          key: `global-${g.slug}`,
          icon: g.slug,
          label: text(g.label, g.slug),
          href: `${admin}/globals/${g.slug}`,
          updatedAt: doc.updatedAt,
        })
      }),
  ])
  // keep the sidebar's order: groups and items as they appear in the config
  const order = [
    ...payload.config.collections.map((c) => c.slug),
    ...payload.config.globals.map((g) => `global-${g.slug}`),
  ]
  const groupOrder = [
    ...payload.config.collections.map((c) => text(c.admin?.group, 'Otros')),
    ...payload.config.globals.map((g) => text(g.admin?.group, 'Otros')),
  ]
  const catalog = [...groups.entries()]
    .sort(([a], [b]) => groupOrder.indexOf(a) - groupOrder.indexOf(b))
    .map(([name, items]) => ({
      name,
      items: items.sort((a, b) => order.indexOf(a.key) - order.indexOf(b.key)),
    }))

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
  const feedSlugs = (
    ['posts', 'pages', 'ciclos', 'proyectos', 'tramites', 'documentos'] as const
  ).filter(canRead)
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
          const doc = d as {
            id: number
            updatedAt: string
            titulo?: string
            nombre?: string
            filename?: string
            _status?: string
          }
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
    ? (
        await payload.find({
          collection: 'areas',
          limit: 20,
          depth: 0,
          sort: 'nombre',
          select: { nombre: true, color: true, slug: true },
          ...q,
        })
      ).docs
    : []
  const ciclosPorArea = canRead('ciclos')
    ? await Promise.all(areas.map((a) => count('ciclos', { area: { equals: a.id } })))
    : []

  const ajustes = await payload.findGlobal({ slug: 'ajustes', depth: 1 })
  const curso = typeof ajustes.cursoVigente === 'object' ? ajustes.cursoVigente?.nombre : null

  const nombre = user.nombre?.split(' ')[0] || user.email.split('@')[0]
  const fechaRaw = new Intl.DateTimeFormat('es-ES', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    timeZone: TZ,
  }).format(now)
  const fecha = fechaRaw.charAt(0).toUpperCase() + fechaRaw.slice(1)

  const stats = [
    {
      icon: 'posts',
      label: 'Noticias publicadas',
      value: publicadas,
      href: `${admin}/collections/posts?where[_status][equals]=published`,
    },
    {
      icon: 'draft',
      label: 'Borradores',
      value: borradores,
      href: `${admin}/collections/posts?where[_status][equals]=draft`,
      warn: (borradores ?? 0) > 0,
    },
    {
      icon: 'ciclos',
      label: 'Ciclos publicados',
      value: ciclos,
      href: `${admin}/collections/ciclos`,
    },
    {
      icon: 'documentos',
      label: 'Documentos',
      value: documentos,
      href: `${admin}/collections/documentos`,
    },
    {
      icon: 'form-submissions',
      label: 'Envíos · 7 días',
      value: envios,
      href: `${admin}/collections/form-submissions`,
    },
    {
      icon: 'candidaturas',
      label: 'Candidaturas · 7 días',
      value: candidaturas,
      href: `${admin}/collections/candidaturas`,
    },
  ].filter((s) => s.value !== null)

  const actions = [
    canRead('posts') &&
      permissions?.collections?.posts?.create && {
        icon: 'plus',
        label: 'Nueva noticia',
        href: `${admin}/collections/posts/create`,
      },
    canRead('documentos') &&
      permissions?.collections?.documentos?.create && {
        icon: 'upload',
        label: 'Subir PDF',
        href: `${admin}/collections/documentos/create`,
      },
    canRead('tramites') &&
      permissions?.collections?.tramites?.create && {
        icon: 'plus',
        label: 'Nuevo trámite',
        href: `${admin}/collections/tramites/create`,
      },
    canRead('pages') &&
      permissions?.collections?.pages?.create && {
        icon: 'plus',
        label: 'Nueva página',
        href: `${admin}/collections/pages/create`,
      },
  ].filter(Boolean) as { icon: string; label: string; href: string }[]

  return (
    <div className="adz-dash">
      {/* ---------------- HEADER ---------------- */}
      <header className="adz-head">
        <div>
          <h1 className="adz-head__title">Panel de control</h1>
          <p className="adz-head__meta">
            <span>{fecha}</span>
            <span>
              {greeting(now)}, {nombre}
            </span>
            {curso && <span className="adz-chip">Curso {curso}</span>}
            {user.roles?.map((r) => (
              <span key={r} className="adz-chip adz-chip--muted">
                {r}
              </span>
            ))}
          </p>
        </div>
        <div className="adz-head__actions">
          {actions.map((a, i) => (
            <Link
              key={a.href}
              href={a.href}
              className={`adz-btn${i === 0 ? ' adz-btn--primary' : ''}`}
            >
              <span className={`adz-ico adz-ico--${a.icon}`} aria-hidden />
              {a.label}
            </Link>
          ))}
          <a href="/" target="_blank" rel="noreferrer" className="adz-btn adz-btn--ghost">
            Ver la web
            <span className="adz-ico adz-ico--external" aria-hidden />
          </a>
        </div>
      </header>

      {/* ---------------- STATS ---------------- */}
      <section className="adz-stats">
        {stats.map((s) => (
          <Link
            key={s.label}
            href={s.href}
            className={`adz-stat${s.warn ? ' adz-stat--warn' : ''}`}
          >
            <span className="adz-stat__value">{s.value}</span>
            <span className="adz-stat__label">
              <span className={`adz-ico adz-ico--${s.icon}`} aria-hidden />
              {s.label}
            </span>
          </Link>
        ))}
      </section>

      {/* ---------------- PANELS ---------------- */}
      <section className="adz-grid">
        {canRead('tramites') && (
          <article className="adz-panel">
            <header className="adz-panel__head">
              <h2>
                <span className="adz-ico adz-ico--clock" aria-hidden />
                Plazos de Secretaría
              </h2>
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
                        <span
                          className={`adz-badge ${p.abierto ? 'adz-badge--open' : 'adz-badge--soon'}`}
                        >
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
              <h2>
                <span className="adz-ico adz-ico--draft" aria-hidden />
                Borradores pendientes
              </h2>
              <Link href={`${admin}/collections/posts?where[_status][equals]=draft`}>
                Ver todos →
              </Link>
            </header>
            {drafts.length === 0 ? (
              <p className="adz-empty">No hay borradores pendientes.</p>
            ) : (
              <ul className="adz-list">
                {drafts.map((d) => (
                  <li key={d.id}>
                    <Link href={`${admin}/collections/posts/${d.id}`}>
                      <span className="adz-list__title">{d.titulo}</span>
                      <span className="adz-list__meta">
                        {typeof d.autor === 'object' && d.autor
                          ? (d.autor.nombre ?? d.autor.email)
                          : '—'}
                        {typeof d.blog === 'object' && d.blog ? ` · ${d.blog.nombre}` : ''} ·{' '}
                        {relative(d.updatedAt, nowMs)}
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
            <h2>
              <span className="adz-ico adz-ico--activity" aria-hidden />
              Actividad reciente
            </h2>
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
                    {f.status === 'draft' && (
                      <span className="adz-badge adz-badge--draft">borrador</span>
                    )}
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
              <h2>
                <span className="adz-ico adz-ico--areas" aria-hidden />
                Oferta por áreas
              </h2>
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

      {/* ---------------- CATALOGUE ---------------- */}
      <section className="adz-catalog" aria-label="Colecciones">
        {catalog.map((g) => (
          <article key={g.name} className="adz-panel adz-catalog__group">
            <header className="adz-panel__head">
              <h2>{g.name}</h2>
            </header>
            <ul className="adz-catalog__list">
              {g.items.map((it) => (
                <li key={it.key}>
                  <Link href={it.href} className="adz-catalog__item">
                    <span className={`adz-catalog__icon adz-ico adz-ico--${it.icon}`} aria-hidden />
                    <span className="adz-catalog__label">{it.label}</span>
                    <span className="adz-catalog__meta">
                      {it.updatedAt ? relative(it.updatedAt, nowMs) : '—'}
                    </span>
                    <span className="adz-catalog__count">{it.count ?? ''}</span>
                  </Link>
                  {it.createHref && (
                    <Link
                      href={it.createHref}
                      className="adz-catalog__add"
                      title={`Crear en ${it.label}`}
                      aria-label={`Crear en ${it.label}`}
                    >
                      <span className="adz-ico adz-ico--plus" aria-hidden />
                    </Link>
                  )}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </section>
    </div>
  )
}
