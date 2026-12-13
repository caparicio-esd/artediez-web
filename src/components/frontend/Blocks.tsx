import Link from 'next/link'
import React from 'react'
import {
  getCMS,
  localHref,
  resolveLinkField,
  type AnyDoc,
} from '@/lib/frontend-data'
import type { Locale } from '@/lib/i18n'
import { isDraft } from '@/lib/request'
import {
  actualidadUrl,
  avisoUrl,
  fechaCorta,
  imgSrc,
  programaUrl,
  tramiteUrl,
} from '@/lib/urls'
import { RichText } from './RichText'
import { Icon } from './SvgSprite'

function docDownloadHref(doc: AnyDoc): string {
  if (doc.codigoPermanente) return `/documentos/vigente/${doc.codigoPermanente}`
  return doc.url || '#'
}

export async function Blocks({
  blocks,
  locale,
}: {
  blocks: AnyDoc[] | null | undefined
  locale: Locale
}) {
  if (!Array.isArray(blocks) || blocks.length === 0) return null
  const payload = await getCMS()
  const draft = await isDraft()

  const rendered = await Promise.all(
    blocks.map(async (b, index) => {
      const key = b.id || `${b.blockType}-${index}`
      const numLabel = String(index + 1).padStart(2, '0')

      switch (b.blockType) {
        case 'hero': {
          const src = imgSrc(b.imagen, 'hero')
          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <span className="eyebrow dark rule">{numLabel}</span>
                </div>
                <div className="sec-ruled-main">
                  <h2 className="sec-h2">{b.titulo}</h2>
                  {b.subtitulo && <p className="page-lead">{b.subtitulo}</p>}
                  {src && (
                    <figure
                      style={{
                        marginTop: 28,
                        aspectRatio: '3 / 2',
                        overflow: 'hidden',
                        background: 'var(--tint)',
                        maxWidth: 840,
                      }}
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={src}
                        alt=""
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      />
                    </figure>
                  )}
                </div>
              </div>
            </section>
          )
        }

        case 'textoRico': {
          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <span className="eyebrow dark rule">{numLabel}</span>
                </div>
                <div className="sec-ruled-prose">
                  <RichText data={b.contenido} />
                </div>
              </div>
            </section>
          )
        }

        case 'fichaDatos': {
          const filas: AnyDoc[] = Array.isArray(b.filas) ? b.filas : []
          if (!filas.length) return null
          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">
                    {b.titulo || `${numLabel} — Datos`}
                  </h2>
                </div>
                <div className="sec-ruled-main">
                  <dl className="ficha ficha-inline">
                    {filas.map((f, fIdx) => (
                      <div key={f.id || fIdx}>
                        <dt className="mono">{f.etiqueta}</dt>
                        <dd>{f.valor}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              </div>
            </section>
          )
        }

        case 'listaDocumentos': {
          let docs: AnyDoc[] = []
          if (b.modo === 'manual' && Array.isArray(b.documentos)) {
            docs = b.documentos.filter((d: unknown) => d && typeof d === 'object')
          } else {
            const clauses: AnyDoc[] = []
            if (b.tipo) clauses.push({ tipo: { equals: b.tipo } })
            if (b.soloVigentes !== false) clauses.push({ esVigente: { equals: true } })
            const res = await payload.find({
              collection: 'documentos',
              locale,
              where: clauses.length > 1 ? { and: clauses } : (clauses[0] ?? {}),
              sort: 'numeroImpreso',
              limit: 40,
              depth: 0,
            })
            docs = res.docs
          }
          if (!docs.length) return null

          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">
                    {b.titulo || `${numLabel} — Documentos`}
                  </h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="doc-grid">
                    {docs.map((d) => (
                      <a key={d.id} className="doc-btn" href={docDownloadHref(d)}>
                        {d.numeroImpreso && (
                          <span className="mono doc-btn-num">Nº {d.numeroImpreso}</span>
                        )}
                        <Icon name="i-doc" className="ic" />
                        <span>{d.titulo}</span>
                      </a>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )
        }

        case 'listaActualidad': {
          const isAvisos = b.fuente === 'avisos'
          const limit = b.limite || 6
          if (isAvisos) {
            const nowIso = new Date().toISOString()
            const clauses: AnyDoc[] = [
              ...(draft ? [] : [{ _status: { equals: 'published' } }]),
              { or: [{ caducaAt: { greater_than_equal: nowIso } }, { caducaAt: { exists: false } }] },
            ]
            if (b.tipoTablon) clauses.push({ tipo: { equals: b.tipoTablon } })
            const res = await payload.find({
              collection: 'avisos',
              locale,
              draft,
              where: { and: clauses },
              sort: '-destacado,-publishedAt',
              limit,
              depth: 1,
            })
            if (!res.docs.length) return null
            return (
              <section key={key} className="sec-ruled">
                <div className="sec-ruled-grid">
                  <div className="sec-ruled-side">
                    <h2 className="eyebrow dark rule">
                      {b.titulo || `${numLabel} — Tablón`}
                    </h2>
                  </div>
                  <div className="sec-ruled-main">
                    <div className="ruled-list">
                      {res.docs.map((av: AnyDoc) => (
                        <Link
                          key={av.id}
                          href={localHref(avisoUrl(av as never), locale)}
                          className="ruled-row"
                        >
                          <span className="ruled-row-title">{av.titulo}</span>
                          <span className="mono muted">
                            {fechaCorta(av.publishedAt)} <Icon name="i-arr" className="ic" />
                          </span>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              </section>
            )
          }

          const clauses: AnyDoc[] = [...(draft ? [] : [{ _status: { equals: 'published' } }])]
          if (b.tipoActualidad) clauses.push({ tipo: { equals: b.tipoActualidad } })
          if (b.soloInternacional) clauses.push({ ambito: { equals: 'internacional' } })
          const famId = typeof b.familia === 'object' ? b.familia?.id : b.familia
          if (famId) clauses.push({ familias: { in: [famId] } })
          const res = await payload.find({
            collection: 'actualidad',
            locale,
            draft,
            where: clauses.length > 1 ? { and: clauses } : (clauses[0] ?? {}),
            sort: '-publishedAt',
            limit,
            depth: 2,
          })
          if (!res.docs.length) return null

          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">
                    {b.titulo || `${numLabel} — Actualidad`}
                  </h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {res.docs.map((ac: AnyDoc) => (
                      <Link
                        key={ac.id}
                        href={localHref(actualidadUrl(ac as never), locale)}
                        className="ruled-row"
                      >
                        <div>
                          <span className="ruled-row-title">{ac.titulo}</span>
                          {ac.extracto && <span className="ruled-row-sub">{ac.extracto}</span>}
                        </div>
                        <span className="mono muted" style={{ whiteSpace: 'nowrap' }}>
                          {fechaCorta(ac.publishedAt)} <Icon name="i-arr" className="ic" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )
        }

        case 'listaProgramas': {
          const famId = typeof b.familia === 'object' ? b.familia?.id : b.familia
          const clauses: AnyDoc[] = [...(draft ? [] : [{ _status: { equals: 'published' } }])]
          if (famId) clauses.push({ familia: { equals: famId } })
          const res = await payload.find({
            collection: 'programas-reglados',
            locale,
            draft,
            where: clauses.length > 1 ? { and: clauses } : (clauses[0] ?? {}),
            sort: 'nombre',
            limit: 30,
            depth: 1,
          })
          if (!res.docs.length) return null
          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">
                    {b.titulo || `${numLabel} — Ciclos`}
                  </h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {res.docs.map((c: AnyDoc) => (
                      <Link
                        key={c.id}
                        href={localHref(programaUrl(c as never), locale)}
                        className="ruled-row"
                      >
                        <span className="ruled-row-title">{c.nombre}</span>
                        <span className="mono muted">
                          {String(c.plan || c.regimenNormativo || 'LOE').toUpperCase()} ·{' '}
                          {c.duracionHoras || 2000} h <Icon name="i-arr" className="ic" />
                        </span>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )
        }

        case 'listaTramites': {
          const clauses: AnyDoc[] = [...(draft ? [] : [{ _status: { equals: 'published' } }])]
          if (b.momentoCurso) clauses.push({ momentoCurso: { equals: b.momentoCurso } })
          const res = await payload.find({
            collection: 'tramites',
            locale,
            draft,
            where: clauses.length > 1 ? { and: clauses } : (clauses[0] ?? {}),
            sort: 'orden',
            limit: 30,
            depth: 0,
          })
          if (!res.docs.length) return null
          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">
                    {b.titulo || `${numLabel} — Trámites`}
                  </h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {res.docs.map((tr: AnyDoc) => (
                      <Link
                        key={tr.id}
                        href={localHref(tramiteUrl(tr as never), locale)}
                        className="ruled-row"
                      >
                        <div>
                          <span className="ruled-row-title">{tr.titulo}</span>
                          {tr.resumen && <span className="ruled-row-sub">{tr.resumen}</span>}
                        </div>
                        <Icon name="i-arr" className="ic" />
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )
        }

        case 'galeria': {
          const imgs: AnyDoc[] = Array.isArray(b.imagenes)
            ? b.imagenes.filter((m: unknown) => m && typeof m === 'object')
            : []
          if (!imgs.length) return null
          return (
            <section key={key} className="sec-ruled">
              <div className="by" style={{ paddingInline: 0 }}>
                {imgs.map((m, mIdx) => {
                  const src = imgSrc(m, 'card')
                  if (!src) return null
                  return (
                    <div key={m.id || mIdx} className="by-item">
                      <figure data-pixel>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={src} alt={m.alt || ''} loading="lazy" />
                      </figure>
                      {m.caption && <p className="by-author">{m.caption}</p>}
                    </div>
                  )
                })}
              </div>
            </section>
          )
        }

        case 'acordeon': {
          const items: AnyDoc[] = Array.isArray(b.items) ? b.items : []
          if (!items.length) return null
          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <span className="eyebrow dark rule">{numLabel} — Preguntas</span>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {items.map((it, itIdx) => (
                      <details
                        key={it.id || itIdx}
                        style={{ padding: '18px 0', borderBottom: '1px solid var(--line)' }}
                      >
                        <summary
                          style={{
                            cursor: 'pointer',
                            fontSize: 20,
                            fontWeight: 500,
                            listStyle: 'none',
                            display: 'flex',
                            justifyContent: 'space-between',
                            gap: 16,
                          }}
                        >
                          <span>{it.pregunta}</span>
                          <span className="mono">+</span>
                        </summary>
                        <div style={{ marginTop: 14 }}>
                          <RichText data={it.respuesta} />
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )
        }

        case 'enlaces': {
          const items: AnyDoc[] = Array.isArray(b.items) ? b.items : []
          if (!items.length) return null
          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">
                    {b.titulo || `${numLabel} — Enlaces`}
                  </h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {items.map((it, itIdx) => {
                      const href = resolveLinkField(it, locale)
                      const ext = Boolean(it.nuevaPestana) || /^https?:/.test(href)
                      const inner = (
                        <>
                          <div>
                            <span className="ruled-row-title">{it.label}</span>
                            {it.descripcion && (
                              <span className="ruled-row-sub">{it.descripcion}</span>
                            )}
                          </div>
                          <Icon name={ext ? 'i-arr-ne' : 'i-arr'} className="ic" />
                        </>
                      )
                      return ext ? (
                        <a
                          key={it.id || itIdx}
                          href={href}
                          target="_blank"
                          rel="noreferrer"
                          className="ruled-row"
                        >
                          {inner}
                        </a>
                      ) : (
                        <Link key={it.id || itIdx} href={href} className="ruled-row">
                          {inner}
                        </Link>
                      )
                    })}
                  </div>
                </div>
              </div>
            </section>
          )
        }

        case 'listaPartners': {
          const res = await payload.find({
            collection: 'partners',
            locale,
            where: { activo: { equals: true } },
            sort: 'pais',
            limit: 120,
            depth: 0,
          })
          if (!res.docs.length) return null
          return (
            <section key={key} className="sec-ruled">
              <div className="sec-ruled-grid">
                <div className="sec-ruled-side">
                  <h2 className="eyebrow dark rule">
                    {b.titulo || `${numLabel} — Centros asociados`}
                  </h2>
                </div>
                <div className="sec-ruled-main">
                  <div className="ruled-list">
                    {res.docs.map((p: AnyDoc) => (
                      <div key={p.id} className="ruled-row">
                        <div>
                          <span className="ruled-row-title">{p.institucion}</span>
                          <span className="ruled-row-sub">
                            {[p.ciudad, p.pais, p.codigoErasmus].filter(Boolean).join(' · ')}
                          </span>
                        </div>
                        {p.web && (
                          <a
                            href={p.web}
                            target="_blank"
                            rel="noreferrer"
                            className="mono"
                          >
                            Web <Icon name="i-arr-ne" className="ic" />
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )
        }

        default:
          return null
      }
    }),
  )

  return <>{rendered}</>
}
