import type { CollectionSlug, ServerProps } from 'payload'
import Link from 'next/link'
import type { User } from '@/payload-types'
import { formatRole } from '../labels'
import { EditorialCharts, type BlogSlice, type EditorialChartData } from './Charts'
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
  isGlobal?: boolean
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

const fmtFullDate = (iso: string) =>
  new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: TZ,
  }).format(new Date(iso))

const fmtNumber = (n: number) => new Intl.NumberFormat('es-ES').format(n)

const LABELS: Partial<Record<CollectionSlug, string>> = {
  posts: 'Noticia',
  pages: 'Página',
  ciclos: 'Ciclo',
  proyectos: 'Proyecto',
  tramites: 'Trámite',
  documentos: 'Documento',
}

/** Curated light/dark swatch pairs for blogs without an area colour and dark-mode lifts. */
const BLOG_PALETTE: Record<string, [light: string, dark: string]> = {
  general: ['#1d6fb8', '#56aaf0'],
  internacional: ['#29335c', '#6b84cf'],
  alumnos: ['#7c63a8', '#a88ee0'],
}

const DARK_COLOR_LIFT: Record<string, string> = {
  '#29335c': '#6b84cf',
  '#e4572e': '#f06e48',
  '#f3a712': '#f7b838',
  '#669bbc': '#7eb4d4',
  '#a8c686': '#b6d494',
}

const FALLBACK_SWATCHES: [string, string][] = [
  ['#2a9d8f', '#4ec4b5'],
  ['#64748b', '#94a3b8'],
  ['#c05621', '#ed8936'],
  ['#4f46e5', '#818cf8'],
]

const blogColors = (slug: string, areaColor: string | null | undefined, idx: number) => {
  if (areaColor) {
    const clean = areaColor.trim()
    return { color: clean, darkColor: DARK_COLOR_LIFT[clean.toLowerCase()] ?? clean }
  }
  const preset = BLOG_PALETTE[slug] ?? FALLBACK_SWATCHES[idx % FALLBACK_SWATCHES.length]
  return { color: preset[0], darkColor: preset[1] }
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
          isGlobal: true,
        })
      }),
  ])

  // Preserve the sidebar's order: groups and items as declared in payload.config.ts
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
  const totalSections = catalog.reduce((sum, g) => sum + g.items.length, 0)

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

  /* ---- editorial analytics (published posts by year, month and blog) ---- */
  let chartData: EditorialChartData | null = null
  if (canRead('posts')) {
    const [postsRes, blogsRes] = await Promise.all([
      payload.find({
        collection: 'posts',
        where: { _status: { equals: 'published' } },
        limit: 5000,
        pagination: false,
        depth: 0,
        select: { publishedAt: true, createdAt: true, blog: true },
        ...q,
      }),
      canRead('blogs')
        ? payload.find({
            collection: 'blogs',
            limit: 50,
            depth: 1,
            select: { nombre: true, slug: true, area: true },
            ...q,
          })
        : Promise.resolve({ docs: [] }),
    ])

    const blogMeta = new Map<
      string,
      { id: number | string; slug: string; label: string; color: string; darkColor: string }
    >()
    blogsRes.docs.forEach((b, i) => {
      const areaColor = typeof b.area === 'object' && b.area ? b.area.color : null
      const { color, darkColor } = blogColors(b.slug, areaColor, i)
      blogMeta.set(String(b.id), {
        id: b.id,
        slug: b.slug,
        label: b.nombre,
        color,
        darkColor,
      })
    })

    const parsed: { year: number; month: number; blogKey: string }[] = []
    let minYear = Infinity
    let maxYear = -Infinity

    for (const p of postsRes.docs) {
      const iso = p.publishedAt ?? p.createdAt
      if (!iso) continue
      const dt = new Date(iso)
      if (Number.isNaN(dt.getTime())) continue
      const year = dt.getUTCFullYear()
      const month = dt.getUTCMonth()
      if (year < minYear) minYear = year
      if (year > maxYear) maxYear = year
      const rawBlog = p.blog
      const blogKey =
        rawBlog && typeof rawBlog === 'object' ? String(rawBlog.id) : String(rawBlog ?? 'otros')
      parsed.push({ year, month, blogKey })
    }

    if (parsed.length > 0 && Number.isFinite(minYear) && Number.isFinite(maxYear)) {
      const years: number[] = []
      for (let y = minYear; y <= maxYear; y++) years.push(y)
      const byYear = new Array<number>(years.length).fill(0)
      const byMonth = new Array<number>(12).fill(0)
      const sliceMap = new Map<string, BlogSlice>()

      for (const item of parsed) {
        const yi = item.year - minYear
        byYear[yi] += 1
        byMonth[item.month] += 1

        let slice = sliceMap.get(item.blogKey)
        if (!slice) {
          const meta = blogMeta.get(item.blogKey)
          slice = {
            id: meta?.id ?? item.blogKey,
            slug: meta?.slug ?? item.blogKey,
            label: meta?.label ?? 'Otros',
            color: meta?.color ?? '#64748b',
            darkColor: meta?.darkColor ?? '#94a3b8',
            count: 0,
            byYear: new Array<number>(years.length).fill(0),
            byMonth: new Array<number>(12).fill(0),
          }
          sliceMap.set(item.blogKey, slice)
        }
        slice.count += 1
        slice.byYear[yi] += 1
        slice.byMonth[item.month] += 1
      }

      chartData = {
        total: parsed.length,
        years,
        byYear,
        byMonth,
        blogs: [...sliceMap.values()].sort((a, b) => b.count - a.count),
      }
    }
  }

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
  const areaCounts = ciclosPorArea.map((c) => c ?? 0)
  const totalAreaCiclos = areaCounts.reduce((a, b) => a + b, 0)
  const maxAreaCiclos = Math.max(1, ...areaCounts)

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
      tone: 'default' as const,
    },
    {
      icon: 'draft',
      label: 'Borradores',
      value: borradores,
      href: `${admin}/collections/posts?where[_status][equals]=draft`,
      tone: (borradores ?? 0) > 0 ? ('warn' as const) : ('default' as const),
    },
    {
      icon: 'ciclos',
      label: 'Ciclos publicados',
      value: ciclos,
      href: `${admin}/collections/ciclos`,
      tone: 'default' as const,
    },
    {
      icon: 'documentos',
      label: 'Documentos',
      value: documentos,
      href: `${admin}/collections/documentos`,
      tone: 'default' as const,
    },
    {
      icon: 'form-submissions',
      label: 'Envíos · 7 d',
      title: 'Envíos de formularios en los últimos 7 días',
      value: envios,
      href: `${admin}/collections/form-submissions`,
      tone: (envios ?? 0) > 0 ? ('info' as const) : ('default' as const),
    },
    {
      icon: 'candidaturas',
      label: 'Candidaturas · 7 d',
      title: 'Candidaturas recibidas en los últimos 7 días',
      value: candidaturas,
      href: `${admin}/collections/candidaturas`,
      tone: (candidaturas ?? 0) > 0 ? ('info' as const) : ('default' as const),
    },
  ].filter((s): s is typeof s & { value: number } => s.value !== null)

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
        <div className="adz-head__intro">
          <h1 className="adz-head__title">Panel de control</h1>
          <p className="adz-head__meta">
            <span>{fecha}</span>
            <span>
              {greeting(now)}, {nombre}
            </span>
            {curso && <span className="adz-chip">Curso {curso}</span>}
            {user.roles?.map((r) => (
              <span key={r} className="adz-chip adz-chip--muted">
                {formatRole(r)}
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
      {stats.length > 0 && (
        <section
          className="adz-stats"
          aria-label="Resumen de contenidos"
          style={{ ['--adz-stat-count' as string]: Math.min(stats.length, 6) }}
        >
          {stats.map((s) => (
            <Link
              key={s.label}
              href={s.href}
              title={s.title ?? s.label}
              className={`adz-stat${s.tone !== 'default' ? ` adz-stat--${s.tone}` : ''}`}
            >
              <div className="adz-stat__top">
                <span className="adz-stat__label">{s.label}</span>
                <span className="adz-stat__icon" aria-hidden>
                  <span className={`adz-ico adz-ico--${s.icon}`} />
                </span>
              </div>
              <div className="adz-stat__bottom">
                <span className="adz-stat__value">{fmtNumber(s.value)}</span>
                <span className="adz-stat__arrow" aria-hidden>
                  →
                </span>
              </div>
            </Link>
          ))}
        </section>
      )}

      {/* ---------------- EDITORIAL ANALYTICS ---------------- */}
      {chartData && <EditorialCharts data={chartData} adminRoute={admin} />}

      {/* ---------------- OPERATIONAL PANELS ---------------- */}
      <section className="adz-grid">
        {canRead('tramites') && (
          <article className="adz-panel">
            <header className="adz-panel__head">
              <h2>
                <span className="adz-ico adz-ico--clock" aria-hidden />
                Plazos de Secretaría
                {plazos.length > 0 && <span className="adz-count-pill">{plazos.length}</span>}
              </h2>
              <Link href={`${admin}/collections/tramites`}>Ver trámites →</Link>
            </header>
            {plazos.length === 0 ? (
              <div className="adz-empty">
                <span className="adz-empty__icon" aria-hidden>
                  <span className="adz-ico adz-ico--clock" />
                </span>
                <span>Sin plazos abiertos ni previstos en los próximos 30 días.</span>
              </div>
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
                {drafts.length > 0 && (
                  <span className="adz-count-pill adz-count-pill--warn">{drafts.length}</span>
                )}
              </h2>
              <Link href={`${admin}/collections/posts?where[_status][equals]=draft`}>
                Ver todos →
              </Link>
            </header>
            {drafts.length === 0 ? (
              <div className="adz-empty">
                <span className="adz-empty__icon adz-empty__icon--ok" aria-hidden>
                  <span className="adz-ico adz-ico--check" />
                </span>
                <span>Todo al día: no hay borradores pendientes de publicación.</span>
              </div>
            ) : (
              <ul className="adz-list">
                {drafts.map((d) => (
                  <li key={d.id}>
                    <Link href={`${admin}/collections/posts/${d.id}`}>
                      <div className="adz-list__main">
                        <span className="adz-list__title">{d.titulo}</span>
                        <span className="adz-list__meta">
                          {typeof d.autor === 'object' && d.autor
                            ? (d.autor.nombre ?? d.autor.email)
                            : 'Sin autor'}
                          {typeof d.blog === 'object' && d.blog ? ` · ${d.blog.nombre}` : ''}
                        </span>
                      </div>
                      <span className="adz-list__time" title={fmtFullDate(d.updatedAt)}>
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
            {feed.length > 0 && (
              <span className="adz-panel__hint">Últimos {feed.length} cambios</span>
            )}
          </header>
          {feed.length === 0 ? (
            <div className="adz-empty">
              <span className="adz-empty__icon" aria-hidden>
                <span className="adz-ico adz-ico--activity" />
              </span>
              <span>Todavía no se ha registrado actividad en el panel.</span>
            </div>
          ) : (
            <ul className="adz-feed">
              {feed.map((f) => (
                <li key={`${f.slug}-${f.id}`}>
                  <Link href={`${admin}/collections/${f.slug}/${f.id}`}>
                    <span className="adz-feed__kind">
                      <span className={`adz-dot adz-dot--${f.slug}`} aria-hidden />
                      {LABELS[f.slug]}
                    </span>
                    <span className="adz-feed__title">{f.title}</span>
                    {f.status === 'draft' && (
                      <span className="adz-badge adz-badge--draft">Borrador</span>
                    )}
                    <span className="adz-feed__time" title={fmtFullDate(f.updatedAt)}>
                      {relative(f.updatedAt, nowMs)}
                    </span>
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
                <span className="adz-count-pill">{totalAreaCiclos}</span>
              </h2>
              <Link href={`${admin}/collections/ciclos`}>Ver ciclos →</Link>
            </header>
            <div className="adz-areas">
              {areas.map((a, i) => {
                const n = areaCounts[i] ?? 0
                const pct = n > 0 ? Math.max(8, Math.round((n / maxAreaCiclos) * 100)) : 0
                return (
                  <Link
                    key={a.id}
                    href={`${admin}/collections/ciclos?where[area][equals]=${a.id}`}
                    className="adz-area"
                    style={{ ['--area' as string]: a.color ?? 'var(--theme-elevation-400)' }}
                  >
                    <div className="adz-area__top">
                      <span className="adz-area__swatch" aria-hidden />
                      <span className="adz-area__name">{a.nombre}</span>
                      <span className="adz-area__count">{n}</span>
                    </div>
                    <div className="adz-area__meter" aria-hidden>
                      <span style={{ width: `${pct}%` }} />
                    </div>
                  </Link>
                )
              })}
            </div>
          </article>
        )}
      </section>

      {/* ---------------- CATALOGUE ---------------- */}
      <section className="adz-catalog-wrap" aria-label="Catálogo de contenidos">
        <div className="adz-section-head">
          <h2>
            <span className="adz-ico adz-ico--grid" aria-hidden />
            Catálogo de contenidos
          </h2>
          <span>
            {catalog.length} grupos · {totalSections} secciones
          </span>
        </div>

        <div className="adz-catalog">
          {catalog.map((g) => (
            <article key={g.name} className="adz-panel adz-catalog__group">
              <header className="adz-panel__head">
                <h3>{g.name}</h3>
                <span className="adz-count-pill">{g.items.length}</span>
              </header>
              <ul className="adz-catalog__list">
                {g.items.map((it) => (
                  <li key={it.key}>
                    <Link href={it.href} className="adz-catalog__item" title={it.label}>
                      <span
                        className={`adz-catalog__icon adz-ico adz-ico--${it.icon}`}
                        aria-hidden
                      />
                      <span className="adz-catalog__label">{it.label}</span>
                      <span
                        className="adz-catalog__meta"
                        title={it.updatedAt ? fmtFullDate(it.updatedAt) : undefined}
                      >
                        {it.updatedAt ? relative(it.updatedAt, nowMs) : '—'}
                      </span>
                      {it.isGlobal ? (
                        <span className="adz-catalog__global">Global</span>
                      ) : (
                        <span className="adz-catalog__count">
                          {it.count !== undefined ? fmtNumber(it.count) : ''}
                        </span>
                      )}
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
        </div>
      </section>
    </div>
  )
}
