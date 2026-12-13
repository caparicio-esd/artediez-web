import type { CollectionSlug, ServerProps } from 'payload'
import Link from 'next/link'
import type { User } from '@/payload-types'
import { formatRole } from '../labels'
import { EditorialCharts, type BlogSlice, type EditorialChartData } from './Charts'
import './index.scss'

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
  'programas-reglados': 'Ciclo',
  modulos: 'Asignatura',
  'guias-docentes': 'Guía docente',
  'grupos-horarios': 'Horario',
  tramites: 'Trámite',
  avisos: 'Tablón',
  actualidad: 'Actualidad',
  publicaciones: 'Publicación',
  proyectos: 'Proyecto',
  partners: 'Partner',
  pages: 'Página',
  'capitulos-historia': 'Historia',
  documentos: 'Documento',
}

const SLICE_DEFS: {
  key: string
  slug: CollectionSlug
  tipo?: string
  label: string
  color: string
  darkColor: string
}[] = [
  { key: 'proyectos', slug: 'proyectos', label: 'Proyectos de estudiantes', color: '#d97706', darkColor: '#fbbf24' },
  { key: 'act-noticias', slug: 'actualidad', tipo: 'noticias', label: 'Actualidad · Noticias', color: '#e4572e', darkColor: '#fb923c' },
  { key: 'act-actividades', slug: 'actualidad', tipo: 'actividades', label: 'Actualidad · Actividades', color: '#be185d', darkColor: '#f472b6' },
  { key: 'act-expos', slug: 'actualidad', tipo: 'exposiciones', label: 'Actualidad · Exposiciones', color: '#2563eb', darkColor: '#60a5fa' },
  { key: 'act-premios', slug: 'actualidad', tipo: 'convocatorias-y-premios', label: 'Actualidad · Convocatorias y premios', color: '#7c3aed', darkColor: '#a78bfa' },
  { key: 'avisos', slug: 'avisos', label: 'Tablón (Secretaría y Jefatura)', color: '#0d9488', darkColor: '#2dd4bf' },
]

type PlazoTramite = {
  tramite: string
  id: number
  supuesto: string
  textoPlazo: string
  inicio?: string | null
  fin?: string | null
  abierto: boolean
}

export async function Dashboard({ payload, user: rawUser, permissions }: ServerProps) {
  const user = rawUser as unknown as User | undefined
  if (!user) return null

  const admin = payload.config.routes.admin
  const now = new Date()
  const nowMs = now.getTime()
  const canRead = (slug: CollectionSlug) => Boolean(permissions?.collections?.[slug]?.read)
  const q = { user, overrideAccess: false } as const

  const count = async (
    slug: CollectionSlug,
    where?: Parameters<typeof payload.count>[0]['where'],
  ) => (canRead(slug) ? (await payload.count({ collection: slug, where, ...q })).totalDocs : null)

  /* ---- top KPI metrics ---- */
  const [nCiclos, nModulos, nProyectos, nActualidad, nTramites, nAvisos] = await Promise.all([
    count('programas-reglados', { _status: { equals: 'published' } }),
    count('modulos'),
    count('proyectos', { _status: { equals: 'published' } }),
    count('actualidad', { _status: { equals: 'published' } }),
    count('tramites', { _status: { equals: 'published' } }),
    count('avisos', { _status: { equals: 'published' } }),
  ])

  /* ---- catalogue: every collection and global grouped by domain ---- */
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

  /* ---- open-deadline procedures («En estas fechas · Trámites con plazo abierto») ---- */
  let plazosTramites: PlazoTramite[] = []
  if (canRead('tramites')) {
    const { docs } = await payload.find({
      collection: 'tramites',
      where: { _status: { equals: 'published' } },
      limit: 30,
      sort: 'orden',
      depth: 0,
      ...q,
    })
    plazosTramites = docs
      .flatMap((tr) =>
        (tr.plazos ?? []).map((p) => {
          const ini = p.inicio ? new Date(p.inicio).getTime() : null
          const fin = p.fin ? new Date(p.fin).getTime() + DAY - 1 : null
          const abierto = Boolean(ini && fin && ini <= nowMs && nowMs <= fin)
          return {
            tramite: tr.titulo,
            id: tr.id,
            supuesto: p.supuesto,
            textoPlazo: p.textoPlazo,
            inicio: p.inicio,
            fin: p.fin,
            abierto,
          }
        }),
      )
      .sort((a, b) => Number(b.abierto) - Number(a.abierto))
      .slice(0, 6)
  }

  /* ---- syllabi workflow queue ---- */
  const guiasPendientes = canRead('guias-docentes')
    ? (
        await payload.find({
          collection: 'guias-docentes',
          where: { estadoFlujo: { in: ['borrador', 'en-revision-departamento', 'devuelta-correccion'] } },
          sort: '-updatedAt',
          limit: 6,
          depth: 0,
          ...q,
        })
      ).docs
    : []

  /* ---- recent activity across IA v1.5 domains ---- */
  const feedSlugs = (
    [
      'avisos',
      'actualidad',
      'proyectos',
      'programas-reglados',
      'tramites',
      'pages',
    ] as const
  ).filter(canRead)
  const feed = (
    await Promise.all(
      feedSlugs.map(async (slug) => {
        const { docs } = await payload.find({
          collection: slug,
          sort: '-updatedAt',
          limit: 4,
          depth: 0,
          ...q,
        })
        return docs.map((d) => {
          const doc = d as {
            id: number
            updatedAt: string
            titulo?: string
            nombre?: string
            _status?: string
          }
          return {
            slug,
            id: doc.id,
            title: doc.titulo ?? doc.nombre ?? `#${doc.id}`,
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

  /* ---- multi-domain historical analytics (Actualidad 4 types + Proyectos + Tablón) ---- */
  let chartData: EditorialChartData | null = null
  const readableSlugs = Array.from(new Set(SLICE_DEFS.map((s) => s.slug))).filter(canRead)
  if (readableSlugs.length > 0) {
    const docsBySlug = new Map<CollectionSlug, Record<string, unknown>[]>()
    await Promise.all(
      readableSlugs.map(async (slug) => {
        const res = await payload.find({
          collection: slug,
          limit: 2000,
          pagination: false,
          depth: 0,
          ...q,
        })
        docsBySlug.set(slug, res.docs as unknown as Record<string, unknown>[])
      }),
    )

    const parsed: { year: number; month: number; key: string }[] = []
    let minYear = Infinity
    let maxYear = -Infinity

    for (const def of SLICE_DEFS) {
      const docs = docsBySlug.get(def.slug) ?? []
      for (const d of docs) {
        if (def.tipo && d.tipo !== def.tipo) continue
        const iso = (d.publishedAt as string | undefined) ?? (d.createdAt as string | undefined)
        if (!iso) continue
        const dt = new Date(iso)
        if (Number.isNaN(dt.getTime())) continue
        const year = dt.getUTCFullYear()
        if (year < 2010 || year > 2035) continue
        const month = dt.getUTCMonth()
        if (year < minYear) minYear = year
        if (year > maxYear) maxYear = year
        parsed.push({ year, month, key: def.key })
      }
    }

    if (parsed.length > 0 && Number.isFinite(minYear) && Number.isFinite(maxYear)) {
      const years: number[] = []
      for (let y = minYear; y <= maxYear; y++) years.push(y)
      const byYear = new Array<number>(years.length).fill(0)
      const byMonth = new Array<number>(12).fill(0)
      const sliceMap = new Map<string, BlogSlice>()

      for (const def of SLICE_DEFS) {
        sliceMap.set(def.key, {
          id: def.key,
          slug: def.slug,
          label: def.label,
          color: def.color,
          darkColor: def.darkColor,
          count: 0,
          byYear: new Array<number>(years.length).fill(0),
          byMonth: new Array<number>(12).fill(0),
        })
      }

      for (const item of parsed) {
        const yi = item.year - minYear
        byYear[yi] += 1
        byMonth[item.month] += 1
        const slice = sliceMap.get(item.key)
        if (slice) {
          slice.count += 1
          slice.byYear[yi] += 1
          slice.byMonth[item.month] += 1
        }
      }

      chartData = {
        total: parsed.length,
        years,
        byYear,
        byMonth,
        blogs: [...sliceMap.values()].filter((x) => x.count > 0).sort((a, b) => b.count - a.count),
      }
    }
  }

  /* ---- 5 Familias de estudios (01..05) ---- */
  const familias = canRead('familias')
    ? (
        await payload.find({
          collection: 'familias',
          limit: 10,
          depth: 0,
          sort: 'orden',
          ...q,
        })
      ).docs
    : []
  const ciclosPorFamilia = canRead('programas-reglados')
    ? await Promise.all(familias.map((f) => count('programas-reglados', { familia: { equals: f.id } })))
    : []
  const famCounts = ciclosPorFamilia.map((c) => c ?? 0)
  const totalFamCiclos = famCounts.reduce((a, b) => a + b, 0)
  const maxFamCiclos = Math.max(1, ...famCounts)

  const ajustes = await payload.findGlobal({ slug: 'ajustes', depth: 1 }).catch(() => null)
  const curso =
    ajustes && typeof ajustes.cursoVigente === 'object' ? ajustes.cursoVigente?.nombre : null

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
      icon: 'ciclos',
      label: 'Estudios (14 ciclos)',
      value: nCiclos,
      href: `${admin}/collections/programas-reglados`,
      tone: 'default' as const,
    },
    {
      icon: 'grid',
      label: 'Asignaturas / Módulos',
      value: nModulos,
      href: `${admin}/collections/modulos`,
      tone: 'default' as const,
    },
    {
      icon: 'clock',
      label: 'Acceso y trámites',
      value: nTramites,
      href: `${admin}/collections/tramites`,
      tone: 'default' as const,
    },
    {
      icon: 'documentos',
      label: 'Avisos del Tablón',
      value: nAvisos,
      href: `${admin}/collections/avisos`,
      tone: 'default' as const,
    },
    {
      icon: 'activity',
      label: 'Actualidad (4 tipos)',
      value: nActualidad,
      href: `${admin}/collections/actualidad`,
      tone: 'default' as const,
    },
    {
      icon: 'posts',
      label: 'Proyectos estudiantes',
      value: nProyectos,
      href: `${admin}/collections/proyectos`,
      tone: 'default' as const,
    },
  ].filter((s): s is typeof s & { value: number } => s.value !== null)

  const actions = [
    canRead('avisos') &&
      permissions?.collections?.avisos?.create && {
        icon: 'plus',
        label: 'Nuevo aviso del Tablón',
        href: `${admin}/collections/avisos/create`,
      },
    canRead('actualidad') &&
      permissions?.collections?.actualidad?.create && {
        icon: 'plus',
        label: 'Nueva entrada en Actualidad',
        href: `${admin}/collections/actualidad/create`,
      },
    canRead('proyectos') &&
      permissions?.collections?.proyectos?.create && {
        icon: 'plus',
        label: 'Nuevo proyecto',
        href: `${admin}/collections/proyectos/create`,
      },
    canRead('documentos') &&
      permissions?.collections?.documentos?.create && {
        icon: 'upload',
        label: 'Subir PDF / impreso',
        href: `${admin}/collections/documentos/create`,
      },
  ].filter(Boolean) as { icon: string; label: string; href: string }[]

  return (
    <div className="adz-dash">
      {/* ---------------- HEADER ---------------- */}
      <header className="adz-head">
        <div className="adz-head__intro">
          <h1 className="adz-head__title">Panel de control · Arquitectura IA v1.5</h1>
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
          <a href="/next-ui" target="_blank" rel="noreferrer" className="adz-btn adz-btn--ghost">
            Explorador IA (/next-ui)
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

      {/* ---------------- ANALYTICS ---------------- */}
      {chartData && <EditorialCharts data={chartData} adminRoute={admin} />}

      {/* ---------------- OPERATIONAL PANELS ---------------- */}
      <section className="adz-grid">
        {canRead('tramites') && (
          <article className="adz-panel">
            <header className="adz-panel__head">
              <h2>
                <span className="adz-ico adz-ico--clock" aria-hidden />
                Trámites y plazos configurados
                {plazosTramites.filter((p) => p.abierto).length > 0 && (
                  <span className="adz-count-pill">
                    {plazosTramites.filter((p) => p.abierto).length} abiertos
                  </span>
                )}
              </h2>
              <Link href={`${admin}/collections/tramites`}>Ver trámites →</Link>
            </header>
            {plazosTramites.length === 0 ? (
              <div className="adz-empty">
                <span className="adz-empty__icon" aria-hidden>
                  <span className="adz-ico adz-ico--clock" />
                </span>
                <span>Sin plazos configurados en trámites.</span>
              </div>
            ) : (
              <ul className="adz-plazos">
                {plazosTramites.map((p, i) => (
                  <li key={`${p.id}-${i}`}>
                    <Link href={`${admin}/collections/tramites/${p.id}`} className="adz-plazo">
                      <div className="adz-plazo__top">
                        <strong>{p.tramite}</strong>
                        <span
                          className={`adz-badge ${p.abierto ? 'adz-badge--open' : 'adz-badge--soon'}`}
                        >
                          {p.abierto ? 'Plazo abierto' : p.inicio ? fmtDate(p.inicio) : 'Anual'}
                        </span>
                      </div>
                      <div className="adz-plazo__sub">
                        {p.supuesto} · {p.textoPlazo}
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </article>
        )}

        {canRead('guias-docentes') && (
          <article className="adz-panel">
            <header className="adz-panel__head">
              <h2>
                <span className="adz-ico adz-ico--draft" aria-hidden />
                Guías docentes en flujo
                {guiasPendientes.length > 0 && (
                  <span className="adz-count-pill adz-count-pill--warn">{guiasPendientes.length}</span>
                )}
              </h2>
              <Link href={`${admin}/collections/guias-docentes`}>Ver todas →</Link>
            </header>
            {guiasPendientes.length === 0 ? (
              <div className="adz-empty">
                <span className="adz-empty__icon adz-empty__icon--ok" aria-hidden>
                  <span className="adz-ico adz-ico--check" />
                </span>
                <span>No hay guías pendientes de validación.</span>
              </div>
            ) : (
              <ul className="adz-list">
                {guiasPendientes.map((g) => (
                  <li key={g.id}>
                    <Link href={`${admin}/collections/guias-docentes/${g.id}`}>
                      <div className="adz-list__main">
                        <span className="adz-list__title">{g.tituloGuia ?? `Guía #${g.id}`}</span>
                        <span className="adz-list__meta">{g.estadoFlujo}</span>
                      </div>
                      <span className="adz-list__time" title={fmtFullDate(g.updatedAt)}>
                        {relative(g.updatedAt, nowMs)}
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
            <div className="adz-empty">
              <span>Sin actividad reciente.</span>
            </div>
          ) : (
            <ul className="adz-feed">
              {feed.map((f) => (
                <li key={`${f.slug}-${f.id}`}>
                  <Link href={`${admin}/collections/${f.slug}/${f.id}`}>
                    <span className="adz-feed__kind">
                      <span className={`adz-dot adz-dot--${f.slug}`} aria-hidden />
                      {LABELS[f.slug] ?? f.slug}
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

        {familias.length > 0 && (
          <article className="adz-panel adz-panel--wide">
            <header className="adz-panel__head">
              <h2>
                <span className="adz-ico adz-ico--areas" aria-hidden />
                Cinco familias profesionales (01..05)
                <span className="adz-count-pill">{totalFamCiclos} ciclos</span>
              </h2>
              <Link href={`${admin}/collections/programas-reglados`}>Ver ciclos →</Link>
            </header>
            <div className="adz-areas">
              {familias.map((f, i) => {
                const n = famCounts[i] ?? 0
                const pct = n > 0 ? Math.max(12, Math.round((n / maxFamCiclos) * 100)) : 0
                return (
                  <Link
                    key={f.id}
                    href={`${admin}/collections/programas-reglados?where[familia][equals]=${f.id}`}
                    className="adz-area"
                    style={{ ['--area' as string]: f.color ?? '#ff9f8a' }}
                  >
                    <div className="adz-area__top">
                      <span className="adz-area__swatch" aria-hidden />
                      <span className="adz-area__name">{f.nombre}</span>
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
      <section className="adz-catalog-wrap" aria-label="Catálogo de dominios">
        <div className="adz-section-head">
          <h2>
            <span className="adz-ico adz-ico--grid" aria-hidden />
            Dominios del Backend
          </h2>
          <span>
            {catalog.length} dominios · {totalSections} colecciones y globales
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
