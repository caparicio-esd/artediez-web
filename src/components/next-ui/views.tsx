/* eslint-disable @next/next/no-html-link-for-pages */
import type { CollectionSlug, Where } from 'payload'
import type { Locale } from '@/lib/i18n'
import { imgSrc, relUrl } from '@/lib/urls'
import { MOMENTOS_CURSO } from '@/collections/secretaria'
import {
  filterOpenTramites,
  find,
  hasEnglish,
  payload,
  relationsOf,
  titleOf,
  urlOf,
  type Doc,
} from '@/lib/next-ui/data'
import {
  Card,
  fecha,
  PageHead,
  Pager,
  Properties,
  Relations,
  RichText,
  Table,
  TYPE_LABEL,
  u,
} from './ui'

type Q = Record<string, string | undefined>
const A = ({
  href,
  locale,
  children,
}: {
  href: string
  locale: Locale
  children: React.ReactNode
}) => <a href={u(href, locale)}>{children}</a>

const rel = (coll: string, d: unknown, locale: Locale) =>
  d && typeof d === 'object' ? (
    <A href={urlOf(coll, d as Doc)} locale={locale}>
      {titleOf(d as Doc)}
    </A>
  ) : (
    <span className="nx-muted">—</span>
  )

/* ------------------------------------------------------------------ Home Overview */

export async function HomeView({ locale }: { locale: Locale }) {
  const p = await payload()
  const [header, portada, familias, programas, avisos, actualidad] = await Promise.all([
    p.findGlobal({ slug: 'header', locale, depth: 1 }) as Promise<Doc>,
    p.findGlobal({ slug: 'portada', locale, depth: 1 }) as Promise<Doc>,
    find('familias', locale, {}, { limit: 10, sort: 'orden', depth: 0 }),
    find('programas-reglados', locale, {}, { limit: 50, depth: 0 }),
    find('avisos', locale, {}, { limit: 6, sort: '-publishedAt', depth: 0 }),
    find('actualidad', locale, {}, { limit: 6, sort: '-publishedAt', depth: 0 }),
  ])

  const kpis: [CollectionSlug, string][] = [
    ['programas-reglados', '/estudios'],
    ['modulos', '/_/modulos'],
    ['grupos-horarios', '/_/grupos-horarios'],
    ['tramites', '/acceso-y-tramites'],
    ['avisos', '/tablon'],
    ['actualidad', '/actualidad'],
    ['proyectos', '/proyectos'],
    ['partners', '/_/partners'],
  ]
  const counts = await Promise.all(
    kpis.map(async ([c, h]) => [c, h, (await find(c, locale, {}, { limit: 1, depth: 0 })).totalDocs] as const),
  )

  return (
    <>
      <PageHead
        type="Arquitectura IA v1.5 · Informe v4"
        title={`${portada?.hero?.linea1 ?? 'Aquí se aprende'} ${portada?.hero?.linea2 ?? 'el oficio de diseñar'} · desde ${portada?.hero?.anioOrigen ?? '1907'}`}
        sub="Explorador vivo de las 7 entradas del menú principal, rutas de máximo 3 niveles y relaciones cruzadas sobre artediez_v2."
        actions={
          <a className="nx-btn" href="/admin">
            Ir a Payload Admin ↗
          </a>
        }
      />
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
        <Card
          title="02 — Cinco familias, catorce ciclos (/estudios/{ciclo})"
          extra={<A href="/estudios" locale={locale}>Ver portada de Estudios</A>}
        >
          <ul className="nx-tree">
            {familias.docs.map((f, idx) => (
              <li key={f.id}>
                <span className="nx-tree-row">
                  <span className="nx-swatch">
                    <i style={{ background: f.color ?? '#ff9f8a' }} />
                    <A href={urlOf('familias', f)} locale={locale}>
                      <strong>
                        0{idx + 1} · {f.nombre}
                      </strong>
                    </A>
                  </span>
                  <code>{f.tokenColor}</code>
                </span>
                <ul>
                  {programas.docs
                    .filter((pr) => pr.familia === f.id)
                    .map((pr) => (
                      <li key={pr.id}>
                        <span className="nx-tree-row">
                          <A href={urlOf('programas-reglados', pr)} locale={locale}>
                            {pr.nombre}
                          </A>
                          <code>
                            {pr.plan} · {pr.turnoEtiqueta}
                          </code>
                        </span>
                      </li>
                    ))}
                </ul>
              </li>
            ))}
          </ul>
        </Card>

        <div className="nx-stack">
          <Card title="03 — Tablón (/tablon)" extra={<A href="/tablon" locale={locale}>Ver tablón</A>}>
            <Table
              head={['Aviso', 'Tipo', 'Curso', 'Fecha']}
              rows={avisos.docs.map((d) => [
                rel('avisos', d, locale),
                d.tipo,
                d.cursoDirigido,
                fecha(d.publishedAt),
              ])}
            />
          </Card>

          <Card
            title="04 — Lo que pasa en la escuela (/actualidad)"
            extra={<A href="/actualidad" locale={locale}>Ver actualidad</A>}
          >
            <Table
              head={['Entrada', 'Tipo', 'Fecha']}
              rows={actualidad.docs.map((d) => [
                rel('actualidad', d, locale),
                d.tipo,
                fecha(d.publishedAt),
              ])}
            />
          </Card>

          <Card title="Menú principal por intención (7 entradas)" extra={<span className="nx-muted">global header</span>}>
            <ul className="nx-tree">
              {(header.nav ?? []).map((sec: Doc, idx: number) => (
                <li key={sec.id ?? idx}>
                  <A href={sec.url ?? '/'} locale={locale}>
                    <strong>
                      0{idx + 1} · {sec.label}
                    </strong>
                  </A>{' '}
                  <span className="nx-muted">
                    ({sec.url}){sec.esProvisionalArchive ? ' · provisional Archive' : ''}
                  </span>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ Estudios (/estudios) */

export async function FamiliasView({ locale, q = {} }: { locale: Locale; q?: Q }) {
  const [familias, programas] = await Promise.all([
    find('familias', locale, {}, { sort: 'orden', depth: 0 }),
    find('programas-reglados', locale, {}, { limit: 50, depth: 0 }),
  ])

  const turnoFilter = q.turno === 'manana' || q.turno === 'tarde' ? q.turno : undefined
  const familiaFilter = q.familia

  const nTodos = programas.docs.length
  const nManana = programas.docs.filter((p) => (p.turnos ?? []).includes('manana')).length
  const nTarde = programas.docs.filter((p) => (p.turnos ?? []).includes('tarde')).length

  return (
    <>
      <PageHead
        type="01 · Estudios"
        title="Cinco familias profesionales, catorce ciclos"
        sub={
          <>
            Las familias agrupan los ciclos en <code>/estudios</code> sin generar página propia. Filtro por turno:{' '}
            <A href="/estudios" locale={locale}>
              <strong>Todos ({nTodos})</strong>
            </A>{' '}
            ·{' '}
            <A href="/estudios?turno=manana" locale={locale}>
              Mañana ({nManana})
            </A>{' '}
            ·{' '}
            <A href="/estudios?turno=tarde" locale={locale}>
              Tarde ({nTarde})
            </A>
          </>
        }
      />
      <div className="nx-cards">
        {familias.docs
          .filter((f) => !familiaFilter || f.slug === familiaFilter)
          .map((f, idx) => {
            const progs = programas.docs.filter(
              (p) =>
                p.familia === f.id &&
                (!turnoFilter || (Array.isArray(p.turnos) && p.turnos.includes(turnoFilter))),
            )
            return (
              <section
                key={f.id}
                className="nx-card nx-card--accent"
                style={{ '--accent': f.color ?? '#ff9f8a' } as React.CSSProperties}
              >
                <header>
                  <h2>
                    <A href={`/estudios?familia=${f.slug}`} locale={locale}>
                      0{idx + 1} · {f.nombre}
                    </A>
                  </h2>
                  <span className="nx-count">{progs.length}</span>
                </header>
                <ul className="nx-list nx-card-body">
                  {progs.map((p) => (
                    <li key={p.id}>
                      <A href={urlOf('programas-reglados', p)} locale={locale}>
                        <strong>{p.nombre}</strong>
                      </A>
                      <span className="nx-muted">
                        {' '}
                        · {p.plan} · {p.duracionTexto || `${p.duracionHoras} h`}
                        {p.plan === 'LOE' && p.ectsTotales ? ` · ${p.ectsTotales} ECTS` : ''} · {p.turnoEtiqueta}
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ Acceso y trámites (/acceso-y-tramites) */

export async function TramitesIndexView({ locale }: { locale: Locale }) {
  const [tramites, impresos] = await Promise.all([
    find('tramites', locale, {}, { limit: 50, sort: 'orden', depth: 1 }),
    find(
      'documentos',
      locale,
      { tipo: { equals: 'impreso-secretaria' } },
      { limit: 50, sort: 'numeroImpreso', depth: 0 },
    ),
  ])

  const abiertos = filterOpenTramites(tramites.docs)

  return (
    <>
      <PageHead
        type="02 · Acceso y trámites"
        title="Índice de trámites por momento del curso e impresos numerados"
        sub={`${tramites.totalDocs} trámites activos · ${impresos.totalDocs} impresos oficiales numerados`}
        actions={
          <a className="nx-btn" href="/admin/collections/tramites">
            Gestionar en Admin ↗
          </a>
        }
      />

      {abiertos.length > 0 && (
        <Card title={`En estas fechas · Trámites con plazo abierto (${abiertos.length})`}>
          <Table
            head={['Trámite', 'Para quién', 'Plazos']}
            rows={abiertos.map((tr) => [
              rel('tramites', tr, locale),
              tr.paraQuien ?? '—',
              (tr.plazos ?? []).map((p: Doc) => `${p.supuesto}: ${p.textoPlazo}`).join(' · '),
            ])}
          />
        </Card>
      )}

      <div className="nx-stack" style={{ marginTop: '16px' }}>
        {MOMENTOS_CURSO.map((g) => {
          const items = tramites.docs.filter((t) => t.momentoCurso === g.value)
          return (
            <Card key={g.value} title={g.label} extra={<span className="nx-count">{items.length}</span>}>
              <Table
                head={['Trámite', 'Para quién', 'Plan', 'Canal / Asunto']}
                rows={items.map((tr) => [
                  rel('tramites', tr, locale),
                  tr.paraQuien ?? '—',
                  tr.regimenAplicable,
                  tr.comoPresentarlo?.asuntoCorreo ?? tr.comoPresentarlo?.canalPrincipal ?? '—',
                ])}
              />
            </Card>
          )
        })}

        <Card title="06 — Impresos numerados descargables (PDF)" extra={<span className="nx-count">{impresos.totalDocs}</span>}>
          <Table
            head={['Nº', 'Impreso', 'Alias permanente', 'Archivo']}
            rows={impresos.docs.map((doc) => [
              doc.numeroImpreso ?? '—',
              <A key={`t-${doc.id}`} href={`/_/documentos/${doc.id}`} locale={locale}>
                {doc.titulo}
              </A>,
              doc.codigoPermanente ? (
                <a key={`a-${doc.id}`} href={`/documentos/vigente/${doc.codigoPermanente}`}>
                  <code>/documentos/vigente/{doc.codigoPermanente}</code>
                </a>
              ) : (
                '—'
              ),
              doc.url ? (
                <a key={`f-${doc.id}`} href={relUrl(doc.url)}>
                  Descargar PDF
                </a>
              ) : (
                '—'
              ),
            ])}
          />
        </Card>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ Página narrativa Escuela (/escuela) */

export async function EscuelaView({ locale }: { locale: Locale }) {
  const p = await payload()
  const [escuela, capitulos, subpaginas] = await Promise.all([
    p.findGlobal({ slug: 'escuela', locale, depth: 1 }) as Promise<Doc>,
    find('capitulos-historia', locale, {}, { limit: 20, sort: 'orden', depth: 1 }),
    find('pages', locale, { seccionMenu: { equals: 'escuela' } }, { limit: 20, depth: 0 }),
  ])

  const docsInst: Doc[] = (escuela?.documentosInstitucionales ?? []).filter(
    (x: unknown) => typeof x === 'object' && x,
  )

  return (
    <>
      <PageHead
        type="06 · Página narrativa Escuela (/escuela)"
        title="La Escuela Artediez · Desde 1871"
        sub={escuela?.fraseApertura}
        actions={
          <a className="nx-btn" href="/admin/globals/escuela">
            Editar global Escuela ↗
          </a>
        }
      />

      <div className="nx-grid">
        <Card title="Tres datos institucionales fijos">
          <dl className="nx-props nx-props--wide">
            {(escuela?.datosInstitucionales ?? []).map((item: Doc, i: number) => (
              <div key={i}>
                <dt>{item.etiqueta}</dt>
                <dd>{item.valor}</dd>
              </div>
            ))}
          </dl>
        </Card>

        <Card title="Subpáginas de /escuela">
          <ul className="nx-list">
            {subpaginas.docs.map((pg) => (
              <li key={pg.id}>
                <A href={urlOf('pages', pg)} locale={locale}>
                  <strong>{pg.titulo}</strong>
                </A>{' '}
                <code className="nx-muted">{urlOf('pages', pg)}</code>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="nx-stack" style={{ marginTop: '16px' }}>
        <Card title={`#historia · Lectura continua en 9 capítulos (${capitulos.totalDocs})`}>
          <div className="nx-stack">
            {capitulos.docs.map((ch) => (
              <section
                key={ch.id}
                id={`historia-${ch.slug}`}
                className="nx-block"
                style={{ borderLeft: '4px solid #181817', paddingLeft: '14px' }}
              >
                <div className="nx-eyebrow">
                  {ch.anioEtiqueta} · {ch.capituloEtiqueta} · Placa: <code>{ch.placaCalle}</code> · Fondo:{' '}
                  <code>{ch.tokenColorEpoca}</code>
                  {ch.palabraRedaction ? ` · Redaction: «${ch.palabraRedaction}»` : ''}
                </div>
                <h3 style={{ margin: '4px 0 8px' }}>{ch.titulo}</h3>
                {ch.pieImagen && <p className="nx-muted">{ch.pieImagen}</p>}
                <RichText data={ch.contenido} locale={locale} />
              </section>
            ))}
          </div>
        </Card>

        <Card title={`05 — Documentos institucionales (${docsInst.length})`}>
          <Table
            head={['Documento', 'Alias permanente', 'Descarga']}
            rows={docsInst.map((doc) => [
              <A key={`dt-${doc.id}`} href={`/_/documentos/${doc.id}`} locale={locale}>
                {doc.titulo}
              </A>,
              doc.codigoPermanente ? (
                <a key={`da-${doc.id}`} href={`/documentos/vigente/${doc.codigoPermanente}`}>
                  <code>/documentos/vigente/{doc.codigoPermanente}</code>
                </a>
              ) : (
                '—'
              ),
              doc.url ? (
                <a key={`df-${doc.id}`} href={relUrl(doc.url)}>
                  PDF
                </a>
              ) : (
                '—'
              ),
            ])}
          />
        </Card>
      </div>
    </>
  )
}

/* ------------------------------------------------------------------ Document Detail View */

const BILINGUAL_COLLECTIONS = new Set<string>([
  'familias',
  'departamentos',
  'programas-reglados',
  'modulos',
  'cursos-cortos',
  'espacios',
  'actualidad',
  'publicaciones',
  'proyectos',
  'pages',
  'capitulos-historia',
])

const TITLE_FIELD: Partial<Record<string, string>> = {
  familias: 'nombre',
  departamentos: 'nombre',
  'programas-reglados': 'nombre',
  modulos: 'nombre',
  espacios: 'nombre',
}

export async function DocView({
  collection,
  doc,
  locale,
  path,
}: {
  collection: CollectionSlug
  doc: Doc
  locale: Locale
  path: string
}) {
  const isBilingual = BILINGUAL_COLLECTIONS.has(collection)
  const [groups, en] = await Promise.all([
    relationsOf(collection, doc, locale),
    isBilingual
      ? hasEnglish(collection, doc.id, TITLE_FIELD[collection] ?? 'titulo')
      : Promise.resolve(null),
  ])

  const chips: { label: string; tone?: 'ok' | 'warn' | 'bad' | 'info' }[] = []
  if (doc._status) {
    chips.push({
      label: doc._status === 'published' ? 'Publicado' : 'Borrador',
      tone: doc._status === 'published' ? 'ok' : 'warn',
    })
  }
  if (en !== null) {
    chips.push({
      label: en ? 'Bilingüe (ES+EN)' : 'Fallback ES',
      tone: en ? 'ok' : 'info',
    })
  }
  if (doc.plan) chips.push({ label: String(doc.plan) })
  if (doc.momentoCurso) chips.push({ label: String(doc.momentoCurso) })
  if (doc.tipo) chips.push({ label: String(doc.tipo) })
  if (doc.tipoProyecto) chips.push({ label: doc.tipoProyecto })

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
          <a className="nx-btn" href={`/admin/collections/${collection}/${doc.id}`}>
            Editar en Admin ↗
          </a>
        }
      />
      <div className="nx-split">
        <div className="nx-stack">
          <Body collection={collection} doc={doc} locale={locale} />
          <Card title="Todos los campos estructurados">
            <Properties doc={doc} locale={locale} extra={[['id', String(doc.id)]]} />
          </Card>
        </div>
        <aside className="nx-aside">
          <Card title="Relaciones y trazabilidad">
            <Relations groups={groups} locale={locale} />
          </Card>
        </aside>
      </div>
    </>
  )
}

async function Body({
  collection,
  doc: d,
  locale,
}: {
  collection: CollectionSlug
  doc: Doc
  locale: Locale
}) {
  switch (collection) {
    case 'programas-reglados': {
      const mods = await find(
        'modulos',
        locale,
        { programa: { equals: d.id } },
        { limit: 40, sort: 'orden', depth: 1 },
      )
      const mosaico = mods.docs.filter((m) => !m.fueraDeMosaicoSemanal)
      const fueraMosaico = mods.docs.filter((m) => Boolean(m.fueraDeMosaicoSemanal))
      return (
        <>
          <Card title={`01 — Qué se aprende y Ficha (${d.plan})`}>
            {d.queSeAprende && <p className="nx-lead">{d.queSeAprende}</p>}
            <dl className="nx-props nx-props--wide">
              <div>
                <dt>Titulación</dt>
                <dd>{d.titulacionOficial}</dd>
              </div>
              <div>
                <dt>Plan</dt>
                <dd>{d.plan}</dd>
              </div>
              <div>
                <dt>Duración</dt>
                <dd>{d.duracionTexto ?? `${d.duracionHoras} h`}</dd>
              </div>
              {d.plan === 'LOE' && d.ectsTotales && (
                <div>
                  <dt>Créditos</dt>
                  <dd>{d.ectsTotales} ECTS</dd>
                </div>
              )}
              <div>
                <dt>Turno</dt>
                <dd>{d.turnoTexto || d.turnoEtiqueta}</dd>
              </div>
              <div>
                <dt>Prácticas / Proyecto</dt>
                <dd>
                  {d.culminacion?.textoPracticas} · {d.culminacion?.textoProyecto}
                </dd>
              </div>
            </dl>
          </Card>
          <Card title={`02 — Mosaico semanal 10 × 3 (${mosaico.length} asignaturas lectivas)`}>
            <Table
              head={['Curso', 'Asignatura', 'Horas/sem', 'Horas tot.', 'ECTS', 'Departamento']}
              rows={mosaico.map((m) => [
                `${m.curso}.º`,
                rel('modulos', m, locale),
                m.horasSemanales ? `${m.horasSemanales} h/sem` : '—',
                m.horasTotales ? `${m.horasTotales} h` : '—',
                m.ects ?? '—',
                titleOf(m.departamento) || '—',
              ])}
            />
          </Card>
          {fueraMosaico.length > 0 && (
            <Card title="Además, fuera del mosaico semanal (Prácticas y Proyecto)">
              <Table
                head={['Etapa', 'Módulo', 'Horas totales', 'ECTS']}
                rows={fueraMosaico.map((m) => [
                  m.curso === 'pfc' ? 'Al terminar' : `${m.curso}.º`,
                  rel('modulos', m, locale),
                  m.horasTotales ? `${m.horasTotales} h` : '—',
                  m.ects ?? '—',
                ])}
              />
            </Card>
          )}
          {d.descripcion && (
            <Card title="Descripción completa">
              <RichText data={d.descripcion} locale={locale} />
            </Card>
          )}
        </>
      )
    }
    case 'tramites':
      return (
        <>
          <Card title="Cabecera fija (Para quién + 3 datos clave)">
            {d.resumen && <p className="nx-lead">{d.resumen}</p>}
            <dl className="nx-props nx-props--wide">
              <div>
                <dt>Para quién</dt>
                <dd>{d.paraQuien ?? '—'}</dd>
              </div>
              {(d.datosClave ?? []).map((item: Doc, i: number) => (
                <div key={i}>
                  <dt>{item.etiqueta}</dt>
                  <dd>{item.valor}</dd>
                </div>
              ))}
            </dl>
            {d.aviso && (
              <p style={{ marginTop: '12px', padding: '10px', background: '#fff3e0', borderRadius: '6px' }}>
                <strong>Aviso:</strong> {d.aviso}
              </p>
            )}
          </Card>
          {!!d.casuisticas?.length && (
            <Card title={`01 — Según tu caso (${d.casuisticas.length} pestañas)`}>
              {d.casuisticas.map((c: Doc, idx: number) => (
                <details key={c.id ?? idx} style={{ marginBottom: '10px' }} open={idx === 0}>
                  <summary style={{ fontWeight: 600, cursor: 'pointer' }}>{c.titulo}</summary>
                  <RichText data={c.instrucciones} locale={locale} />
                </details>
              ))}
            </Card>
          )}
          {!!d.plazos?.length && (
            <Card title="02 — Plazos">
              <Table
                head={['Ámbito', 'Plazo', 'Apertura', 'Cierre']}
                rows={d.plazos.map((p: Doc) => [p.supuesto, p.textoPlazo, fecha(p.inicio), fecha(p.fin)])}
              />
            </Card>
          )}
          {d.requisitos && (
            <Card title="03 — Requisitos">
              <RichText data={d.requisitos} locale={locale} />
            </Card>
          )}
          {!!d.costes?.conceptos?.length && (
            <Card title="04 — Coste">
              <Table
                head={['Concepto', 'Importe']}
                rows={d.costes.conceptos.map((c: Doc) => [c.concepto, c.importe])}
              />
              {d.costes.formaPago && <p className="nx-muted">Forma de pago: {d.costes.formaPago}</p>}
              {d.costes.bonificaciones && <RichText data={d.costes.bonificaciones} locale={locale} />}
            </Card>
          )}
          {d.comoPresentarlo && (
            <Card title="06 — Cómo presentarlo (Esqueleto fijo)">
              <dl className="nx-props nx-props--wide">
                <div>
                  <dt>Canal principal</dt>
                  <dd>{d.comoPresentarlo.canalPrincipal}</dd>
                </div>
                {d.comoPresentarlo.emailDestino && (
                  <div>
                    <dt>Correo</dt>
                    <dd>{d.comoPresentarlo.emailDestino}</dd>
                  </div>
                )}
                {d.comoPresentarlo.asuntoCorreo && (
                  <div>
                    <dt>Asunto copiable</dt>
                    <dd>
                      <code>{d.comoPresentarlo.asuntoCorreo}</code>
                    </dd>
                  </div>
                )}
              </dl>
              {d.comoPresentarlo.instrucciones && (
                <RichText data={d.comoPresentarlo.instrucciones} locale={locale} />
              )}
            </Card>
          )}
          {d.quePasaDespues && (
            <Card title="07 — Qué pasa después">
              <RichText data={d.quePasaDespues} locale={locale} />
            </Card>
          )}
        </>
      )
    case 'avisos':
      return (
        <Card title="Cuerpo del aviso del Tablón">
          {d.nota && (
            <p style={{ marginBottom: '12px', padding: '10px', background: '#fff3e0', borderRadius: '6px' }}>
              <strong>Nota:</strong> {d.nota}
            </p>
          )}
          {d.resumen && <p className="nx-lead">{d.resumen}</p>}
          <RichText data={d.contenido} locale={locale} />
        </Card>
      )
    case 'actualidad':
      return (
        <Card title={`Actualidad · ${d.etiquetaTipo || d.tipo}`}>
          {d.imagen && typeof d.imagen === 'object' && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="nx-hero" src={imgSrc(d.imagen, 'card') ?? relUrl(d.imagen.url)} alt={d.imagen.alt ?? ''} />
          )}
          {d.extracto && <p className="nx-lead">{d.extracto}</p>}
          <RichText data={d.contenido} locale={locale} />
        </Card>
      )
    case 'proyectos':
      return (
        <Card title={`Proyecto (${d.orientacionImagen ?? '3:2'})`}>
          {d.imagenPrincipal && typeof d.imagenPrincipal === 'object' && (
            // eslint-disable-next-line @next/next/no-img-element
            <img className="nx-hero" src={imgSrc(d.imagenPrincipal, 'card') ?? relUrl(d.imagenPrincipal.url)} alt="" />
          )}
          {d.creditosTexto && <p><strong>Créditos:</strong> {d.creditosTexto}</p>}
          {d.resumen && <p className="nx-lead">{d.resumen}</p>}
          <RichText data={d.descripcion} locale={locale} />
        </Card>
      )
    case 'pages': {
      let extraBlock: React.ReactNode = null
      if (d.slug === 'horarios') {
        const horarios = await find('grupos-horarios', locale, {}, { limit: 60, sort: 'etiquetaGrupo', depth: 0 })
        extraBlock = (
          <Card title={`Grupos y horarios estructurados (${horarios.totalDocs})`}>
            <Table
              head={['Grupo', 'Turno', 'Estado', 'Celdas L–V']}
              rows={horarios.docs.map((h) => [
                <A key={h.id} href={`/_/grupos-horarios/${h.id}`} locale={locale}>
                  {h.etiquetaGrupo}
                </A>,
                h.turno,
                h.estadoPublicacion,
                h.celdas?.length ?? 0,
              ])}
            />
          </Card>
        )
      } else if (d.slug === 'calendario') {
        const hitos = await find('hitos-calendario', locale, {}, { limit: 40, sort: 'fechaInicio', depth: 0 })
        extraBlock = (
          <Card title={`Hitos del calendario académico (${hitos.totalDocs})`}>
            <Table
              head={['Hito', 'Categoría', 'Inicio', 'Fin']}
              rows={hitos.docs.map((h) => [
                <A key={h.id} href={`/_/hitos-calendario/${h.id}`} locale={locale}>
                  {h.titulo}
                </A>,
                h.categoriaHito,
                fecha(h.fechaInicio),
                fecha(h.fechaFin),
              ])}
            />
          </Card>
        )
      } else if (d.slug === 'centros-asociados') {
        const partners = await find('partners', locale, {}, { limit: 100, sort: 'pais', depth: 0 })
        extraBlock = (
          <Card title={`Centros asociados Erasmus+ (${partners.totalDocs})`}>
            <Table
              head={['Centro', 'País', 'Ciudad']}
              rows={partners.docs.map((pt) => [
                <A key={pt.id} href={`/_/partners/${pt.id}`} locale={locale}>
                  {pt.nombre}
                </A>,
                pt.pais,
                pt.ciudad ?? '—',
              ])}
            />
          </Card>
        )
      } else if (d.slug === 'instalaciones-y-talleres') {
        const espacios = await find('espacios', locale, {}, { limit: 50, sort: 'nombre', depth: 0 })
        extraBlock = (
          <Card title={`Talleres y espacios catalogados (${espacios.totalDocs})`}>
            <Table
              head={['Espacio', 'Tipo', 'Aula']}
              rows={espacios.docs.map((e) => [
                <A key={e.id} href={`/_/espacios/${e.id}`} locale={locale}>
                  {e.nombre}
                </A>,
                e.tipo,
                e.codigoAula ?? '—',
              ])}
            />
          </Card>
        )
      } else if (d.slug === 'equipo-y-departamentos') {
        const [deptos, personal] = await Promise.all([
          find('departamentos', locale, {}, { limit: 20, sort: 'orden', depth: 0 }),
          find('personal', locale, {}, { limit: 50, sort: 'apellidos', depth: 0 }),
        ])
        extraBlock = (
          <>
            <Card title={`Departamentos didácticos (${deptos.totalDocs})`}>
              <Table
                head={['Departamento', 'Tipo', 'Correo']}
                rows={deptos.docs.map((dp) => [dp.nombre, dp.tipo, dp.emailContacto ?? '—'])}
              />
            </Card>
            <Card title={`Profesorado y equipo (${personal.totalDocs})`}>
              <Table
                head={['Nombre', 'Especialidad']}
                rows={personal.docs.map((pe) => [
                  <A key={pe.id} href={`/_/personal/${pe.id}`} locale={locale}>
                    {pe.nombreCompleto ?? `${pe.nombre} ${pe.apellidos}`}
                  </A>,
                  pe.especialidadDocente ?? '—',
                ])}
              />
            </Card>
          </>
        )
      }
      return (
        <>
          <Card title="Bloques de contenido">
            {d.entradilla && <p className="nx-lead">{d.entradilla}</p>}
            {(d.layout ?? []).map((b: Doc, idx: number) => (
              <div key={b.id ?? idx} className="nx-block">
                <div className="nx-block-type">{b.blockType}</div>
                {b.blockType === 'textoRico' && <RichText data={b.contenido} locale={locale} />}
              </div>
            ))}
          </Card>
          {extraBlock}
        </>
      )
    }
    default: {
      const rich = d.contenido ?? d.descripcion ?? d.sumario ?? d.presentacion
      return rich ? (
        <Card title="Contenido">
          <RichText data={rich} locale={locale} />
        </Card>
      ) : null
    }
  }
}

/* ------------------------------------------------------------------ Generic & Typed Lists */

type Col = { head: string; cell: (d: Doc, l: Locale) => React.ReactNode }

const LISTS: Partial<
  Record<
    string,
    { title: string; sort?: string; search: string; cols: Col[]; depth?: number; limit?: number }
  >
> = {
  'programas-reglados': {
    title: 'Estudios reglados (14 ciclos)',
    sort: 'nombre',
    search: 'nombre',
    cols: [
      { head: 'Ciclo', cell: (d, l) => rel('programas-reglados', d, l) },
      { head: 'Familia', cell: (d, l) => rel('familias', d.familia, l) },
      { head: 'Plan', cell: (d) => <code>{d.plan}</code> },
      { head: 'Duración', cell: (d) => d.duracionTexto ?? `${d.duracionHoras} h` },
      { head: 'ECTS', cell: (d) => (d.plan === 'LOE' ? (d.ectsTotales ?? '—') : '—') },
      { head: 'Turno', cell: (d) => d.turnoEtiqueta ?? '—' },
    ],
  },
  modulos: {
    title: 'Asignaturas y módulos (Mosaico 10×3 + Prácticas/PFC)',
    sort: 'programa',
    search: 'nombre',
    cols: [
      { head: 'Asignatura', cell: (d, l) => <A href={`/_/modulos/${d.id}`} locale={l}>{d.nombre}</A> },
      { head: 'Ciclo', cell: (d, l) => rel('programas-reglados', d.programa, l) },
      { head: 'Curso', cell: (d) => (d.curso === 'pfc' ? 'PFC' : `${d.curso}.º`) },
      { head: 'Carga', cell: (d) => (d.horasSemanales ? `${d.horasSemanales} h/sem` : `${d.horasTotales} h`) },
      { head: 'Mosaico', cell: (d) => (d.fueraDeMosaicoSemanal ? 'Fuera (FCT/PFC)' : '10×3 semanal') },
    ],
  },
  'guias-docentes': {
    title: 'Guías docentes anuales',
    sort: '-updatedAt',
    search: 'tituloGuia',
    cols: [
      { head: 'Guía', cell: (d, l) => <A href={`/_/guias-docentes/${d.id}`} locale={l}>{titleOf(d)}</A> },
      { head: 'Ciclo', cell: (d, l) => rel('programas-reglados', d.programa, l) },
      { head: 'Estado flujo', cell: (d) => <code>{d.estadoFlujo}</code> },
    ],
  },
  'cursos-cortos': {
    title: 'Cursos cortos y escuelas estacionales',
    sort: '-fechaInicio',
    search: 'titulo',
    cols: [
      { head: 'Título', cell: (d, l) => rel('cursos-cortos', d, l) },
      { head: 'Modalidad', cell: (d) => d.modalidadCurso },
      { head: 'Curso', cell: (d) => titleOf(d.cursoAcademico) },
    ],
  },
  'grupos-horarios': {
    title: 'Grupos y horarios',
    sort: 'etiquetaGrupo',
    search: 'etiquetaGrupo',
    cols: [
      { head: 'Grupo', cell: (d, l) => <A href={`/_/grupos-horarios/${d.id}`} locale={l}>{d.etiquetaGrupo}</A> },
      { head: 'Turno', cell: (d) => d.turno },
      { head: 'Estado', cell: (d) => d.estadoPublicacion },
      { head: 'Celdas L–V', cell: (d) => d.celdas?.length ?? 0 },
    ],
  },
  'hitos-calendario': {
    title: 'Calendario académico y evaluaciones',
    sort: 'fechaInicio',
    search: 'titulo',
    cols: [
      { head: 'Hito', cell: (d, l) => <A href={`/_/hitos-calendario/${d.id}`} locale={l}>{d.titulo}</A> },
      { head: 'Tipo', cell: (d) => d.categoriaHito },
      { head: 'Ámbito', cell: (d) => d.alcanceRegimen },
      { head: 'Inicio', cell: (d) => fecha(d.fechaInicio) },
    ],
  },
  personal: {
    title: 'Profesorado y personal',
    sort: 'apellidos',
    search: 'nombreCompleto',
    cols: [
      { head: 'Nombre', cell: (d, l) => rel('personal', d, l) },
      { head: 'Especialidad', cell: (d) => d.especialidadDocente ?? '—' },
      { head: 'Activo', cell: (d) => (d.activo ? 'Sí' : 'No') },
    ],
  },
  espacios: {
    title: 'Espacios, talleres y servicios',
    sort: 'nombre',
    search: 'nombre',
    cols: [
      { head: 'Espacio', cell: (d, l) => rel('espacios', d, l) },
      { head: 'Tipo', cell: (d) => d.tipo },
      { head: 'Código', cell: (d) => d.codigoAula ?? '—' },
    ],
  },
  tramites: {
    title: 'Acceso y trámites',
    sort: 'orden',
    search: 'titulo',
    cols: [
      { head: 'Trámite', cell: (d, l) => rel('tramites', d, l) },
      { head: 'Momento', cell: (d) => <code>{d.momentoCurso}</code> },
      { head: 'Para quién', cell: (d) => d.paraQuien ?? '—' },
      { head: 'Casos', cell: (d) => d.casuisticas?.length ?? 0 },
    ],
  },
  avisos: {
    title: 'Tablón (Secretaría, Jefatura y Proyecto final)',
    sort: '-publishedAt',
    search: 'titulo',
    cols: [
      { head: 'Aviso', cell: (d, l) => rel('avisos', d, l) },
      { head: 'Tipo', cell: (d) => <code>{d.tipo}</code> },
      { head: 'Curso dirigido', cell: (d) => d.cursoDirigido },
      { head: 'Destacado', cell: (d) => (d.destacado ? 'Sí' : '—') },
      { head: 'Caduca', cell: (d) => fecha(d.caducaAt) },
    ],
  },
  actualidad: {
    title: 'Actualidad (Noticias, Actividades, Exposiciones, Convocatorias y premios)',
    sort: '-publishedAt',
    search: 'titulo',
    cols: [
      { head: 'Entrada', cell: (d, l) => rel('actualidad', d, l) },
      { head: 'Tipo', cell: (d) => <code>{d.tipo}</code> },
      { head: 'Ámbito', cell: (d) => d.ambito },
      { head: 'Fecha', cell: (d) => fecha(d.publishedAt) },
    ],
  },
  publicaciones: {
    title: 'Publicaciones (Paperback, GrapaDiez…)',
    sort: '-fechaPublicacion',
    search: 'titulo',
    cols: [
      { head: 'Título', cell: (d, l) => rel('publicaciones', d, l) },
      { head: 'Colección', cell: (d) => d.coleccionEditorial },
      { head: 'Fecha', cell: (d) => fecha(d.fechaPublicacion) },
    ],
  },
  proyectos: {
    title: 'Proyectos de estudiantes (provisional hasta Archive)',
    sort: '-publishedAt',
    search: 'titulo',
    cols: [
      { head: 'Proyecto', cell: (d, l) => rel('proyectos', d, l) },
      { head: 'Créditos', cell: (d) => d.creditosTexto ?? '—' },
      { head: 'Ciclo', cell: (d, l) => rel('programas-reglados', d.programa, l) },
      { head: 'Proporción', cell: (d) => <code>{d.orientacionImagen ?? '3:2'}</code> },
      { head: 'Salida', cell: (d) => d.salidaProfesionalClave ?? '—' },
    ],
  },
  partners: {
    title: 'Centros asociados Erasmus+',
    sort: 'pais',
    search: 'nombre',
    cols: [
      { head: 'Centro asociado', cell: (d, l) => <A href={`/_/partners/${d.id}`} locale={l}>{d.nombre}</A> },
      { head: 'País', cell: (d) => d.pais },
      { head: 'Ciudad', cell: (d) => d.ciudad ?? '—' },
    ],
  },
  'capitulos-historia': {
    title: 'Capítulos de Historia (/escuela#historia)',
    sort: 'orden',
    search: 'titulo',
    cols: [
      { head: '#', cell: (d) => d.orden },
      { head: 'Año', cell: (d) => <strong>{d.anioEtiqueta}</strong> },
      { head: 'Capítulo', cell: (d, l) => rel('capitulos-historia', d, l) },
      { head: 'Placa de calle', cell: (d) => <code>{d.placaCalle}</code> },
    ],
  },
  pages: {
    title: 'Páginas institucionales IA v1.5',
    sort: 'titulo',
    search: 'titulo',
    cols: [
      { head: 'Ruta', cell: (d, l) => <A href={urlOf('pages', d)} locale={l}><code>{urlOf('pages', d)}</code></A> },
      { head: 'Sección', cell: (d) => <code>{d.seccionMenu}</code> },
      { head: 'Título', cell: (d) => d.titulo },
    ],
  },
  documentos: {
    title: 'Documentos oficiales e impresos numerados (PDF)',
    sort: '-updatedAt',
    search: 'titulo',
    cols: [
      { head: 'Nº', cell: (d) => (d.numeroImpreso ? <code>{d.numeroImpreso}</code> : '—') },
      { head: 'Título', cell: (d, l) => <A href={`/_/documentos/${d.id}`} locale={l}>{d.titulo}</A> },
      { head: 'Alias permanente', cell: (d) => (d.codigoPermanente ? <a href={`/documentos/vigente/${d.codigoPermanente}`}><code>/documentos/vigente/{d.codigoPermanente}</code></a> : '—') },
      { head: 'Tipo', cell: (d) => d.tipo },
      { head: 'RGPD', cell: (d) => (d.esTablonRgpd ? 'Tablón RGPD' : 'Público') },
    ],
  },
  redirects: {
    title: 'Redirecciones 308 (WordPress → IA v1.5 Canónica)',
    sort: 'from',
    search: 'from',
    cols: [
      { head: 'URL heredada (from)', cell: (d) => <code>{d.from}</code> },
      { head: 'URL canónica IA v1.5 (to)', cell: (d, l) => <A href={d.to?.url ?? '/'} locale={l}><code>{d.to?.url}</code></A> },
    ],
  },
}

export async function ListView({
  collection,
  locale,
  q,
  path,
}: {
  collection: CollectionSlug
  locale: Locale
  q: Q
  path: string
}) {
  const cfg = LISTS[collection]
  const page = Number(q.p) || 1
  const searchField = cfg?.search ?? 'id'

  const clauses: Where[] = []
  if (q.q && cfg) clauses.push({ [searchField]: { like: q.q } })
  if ((collection === 'actualidad' || collection === 'avisos') && q.tipo) {
    clauses.push({ tipo: { equals: q.tipo } })
  }
  const where: Where = clauses.length > 1 ? { and: clauses } : (clauses[0] ?? {})

  const r = await find(collection, locale, where, {
    limit: cfg?.limit ?? 50,
    page,
    sort: cfg?.sort,
    depth: cfg?.depth ?? 1,
  })
  const qs = (p: number) =>
    `${u(path, locale)}?${new URLSearchParams({
      ...(q.q ? { q: q.q } : {}),
      ...(q.tipo ? { tipo: q.tipo } : {}),
      p: String(p),
    })}`

  return (
    <>
      <PageHead
        type="Colección"
        title={cfg?.title ?? TYPE_LABEL[collection] ?? collection}
        sub={
          <>
            {r.totalDocs.toLocaleString('es-ES')} documentos
            {collection === 'actualidad' && (
              <>
                {' '}
                · Filtros:{' '}
                <A href="/actualidad" locale={locale}>Todo</A> ·{' '}
                <A href="/actualidad?tipo=noticias" locale={locale}>Noticias</A> ·{' '}
                <A href="/actualidad?tipo=actividades" locale={locale}>Actividades</A> ·{' '}
                <A href="/actualidad?tipo=exposiciones" locale={locale}>Exposiciones</A> ·{' '}
                <A href="/actualidad?tipo=convocatorias-y-premios" locale={locale}>Convocatorias y premios</A>
              </>
            )}
            {collection === 'avisos' && (
              <>
                {' '}
                · Filtros:{' '}
                <A href="/tablon" locale={locale}>Todo</A> ·{' '}
                <A href="/tablon?tipo=secretaria" locale={locale}>Secretaría</A> ·{' '}
                <A href="/tablon?tipo=jefatura" locale={locale}>Jefatura</A> ·{' '}
                <A href="/tablon?tipo=proyecto-final" locale={locale}>Proyecto final</A>
              </>
            )}
          </>
        }
        actions={
          <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
            {cfg && (
              <form className="nx-filter">
                <input name="q" defaultValue={q.q} placeholder={`Filtrar por ${cfg.search}…`} />
              </form>
            )}
            <a className="nx-btn" href={`/admin/collections/${collection}`}>
              Ver en Admin ↗
            </a>
          </div>
        }
      />
      <Card>
        {cfg ? (
          <Table
            head={cfg.cols.map((c) => c.head)}
            rows={r.docs.map((d) => cfg.cols.map((c) => c.cell(d, locale)))}
          />
        ) : (
          <Table
            head={['ID', 'Documento', 'Actualizado']}
            rows={r.docs.map((d) => [
              d.id,
              <A key={d.id} href={`/_/${collection}/${d.id}`} locale={locale}>
                {titleOf(d)}
              </A>,
              fecha(d.updatedAt),
            ])}
          />
        )}
        <Pager page={page} pages={r.totalPages} href={qs} />
      </Card>
    </>
  )
}

export async function RecordView({
  collection,
  id,
  locale,
}: {
  collection: CollectionSlug
  id: number
  locale: Locale
}) {
  const p = await payload()
  const d = (await p
    .findByID({ collection, id, locale, depth: 2, draft: true })
    .catch(() => null)) as Doc | null
  if (!d) return <PageHead type="No encontrado" title={`${collection} #${id}`} />
  const groups = await relationsOf(collection, d, locale)
  return (
    <>
      <PageHead
        type={TYPE_LABEL[collection] ?? collection}
        title={titleOf(d)}
        actions={
          <a className="nx-btn" href={`/admin/collections/${collection}/${id}`}>
            Editar en Admin ↗
          </a>
        }
      />
      <div className="nx-split">
        <div className="nx-stack">
          <Body collection={collection} doc={d} locale={locale} />
          <Card title="Propiedades">
            <Properties doc={d} locale={locale} extra={[['id', String(d.id)]]} />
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

export async function SearchView({ q, locale }: { q: string; locale: Locale }) {
  const colls: [CollectionSlug, string][] = [
    ['programas-reglados', 'nombre'],
    ['modulos', 'nombre'],
    ['tramites', 'titulo'],
    ['avisos', 'titulo'],
    ['actualidad', 'titulo'],
    ['proyectos', 'titulo'],
    ['partners', 'nombre'],
    ['pages', 'titulo'],
    ['personal', 'nombreCompleto'],
    ['documentos', 'titulo'],
  ]
  const res = q
    ? await Promise.all(
        colls.map(
          async ([c, f]) => [c, await find(c, locale, { [f]: { like: q } }, { limit: 15 })] as const,
        ),
      )
    : []

  return (
    <>
      <PageHead
        type="Buscador Federado IA v1.5"
        title={q ? `Resultados para “${q}”` : 'Buscar por dominio'}
        actions={
          <form className="nx-filter">
            <input name="q" defaultValue={q} placeholder="Ej. fotografía, convalidaciones, horarios…" autoFocus />
          </form>
        }
      />
      <div className="nx-stack">
        {res.map(([c, r]) =>
          r.totalDocs ? (
            <Card key={c} title={TYPE_LABEL[c] ?? c} extra={<span className="nx-count">{r.totalDocs}</span>}>
              <ul className="nx-list">
                {r.docs.map((d) => (
                  <li key={d.id}>
                    <A href={urlOf(c, d)} locale={locale}>
                      {titleOf(d)}
                    </A>
                    <code className="nx-muted"> {urlOf(c, d)}</code>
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
