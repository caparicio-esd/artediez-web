import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import { CopyTextButton } from '@/components/frontend/ClientInteractive'
import { RichText } from '@/components/frontend/RichText'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  asDocs,
  getActualidadDetailData,
  localHref,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { actualidadUrl, familiaUrl, fechaCorta, imgSrc } from '@/lib/urls'

const TIPO_LABEL: Record<string, string> = {
  noticias: 'Noticias',
  actividades: 'Actividades',
  exposiciones: 'Exposiciones',
  'convocatorias-y-premios': 'Convocatorias y premios',
}

function toEmbedUrl(raw?: string | null): string | null {
  if (!raw) return null
  const yt = raw.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{8,})/)
  if (yt?.[1]) return `https://www.youtube-nocookie.com/embed/${yt[1]}`
  const vm = raw.match(/vimeo\.com\/(\d+)/)
  if (vm?.[1]) return `https://player.vimeo.com/video/${vm[1]}`
  if (raw.includes('/embed/') || raw.includes('player.vimeo.com')) return raw
  return null
}

function docHref(doc: AnyDoc): string {
  if (doc.codigoPermanente) return `/documentos/vigente/${doc.codigoPermanente}`
  return doc.url || '#'
}

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/actualidad/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params
  const locale = isLocale(lang) ? lang : 'es'
  const data = await getActualidadDetailData(slug, locale)
  if (!data) return { title: 'Entrada no encontrada' }
  return {
    title: `${data.entry.titulo} — Actualidad`,
    description: data.entry.extracto || undefined,
  }
}

export default async function ActualidadDetailPage({
  params,
}: PageProps<'/[lang]/actualidad/[slug]'>) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()

  const data = await getActualidadDetailData(slug, lang)
  if (!data) notFound()

  const { entry, relacionadas } = data
  const mainImg = imgSrc(entry.imagen, 'hero')
  const familias = asDocs(entry.familias)
  const adjuntos = asDocs(entry.adjuntos)
  const galeria = asDocs(entry.galeria)

  const act: AnyDoc = entry.datosActividad ?? {}
  const hasActividad =
    Boolean(act.fechaInicio) || Boolean(act.lugar) || Boolean(act.horarioTexto)

  const prem: AnyDoc = entry.datosPremioConvocatoria ?? {}
  const premiados: AnyDoc[] = Array.isArray(prem.premiados) ? prem.premiados : []
  const hasPremio =
    Boolean(prem.certamen) || Boolean(prem.fechaLimite) || premiados.length > 0

  const embedVideoUrl = toEmbedUrl(entry.video?.url)

  return (
    <>
      <article>
        {/* Header (Figma 486:7009) */}
        <header className="page-top" data-hero>
          <p className="crumb mono" data-hero-fade>
            <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
            <span aria-hidden="true">/</span>
            <Link href={localHref('/actualidad', lang)}>
              {lang === 'en' ? 'News' : 'Actualidad'}
            </Link>
            <span aria-hidden="true">/</span>
            <span>{entry.etiquetaTipo || TIPO_LABEL[entry.tipo] || 'Entrada'}</span>
          </p>

          <h1 className="page-h1--entry" data-split>
            {entry.titulo}
          </h1>

          <div className="page-intro-grid" data-hero-fade style={{ marginTop: 32 }}>
            <div className="page-intro-side">
              <p className="mono muted">
                {entry.publishedAt && (
                  <time dateTime={entry.publishedAt}>{fechaCorta(entry.publishedAt)}</time>
                )}
              </p>
              {familias.length > 0 && (
                <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {familias.map((f) => (
                    <Link
                      key={f.id}
                      href={localHref(familiaUrl(f.slug), lang)}
                      className="mono"
                      style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}
                    >
                      {f.nombre}
                    </Link>
                  ))}
                </div>
              )}
              <div style={{ marginTop: 18 }}>
                <CopyTextButton
                  useCurrentUrl
                  label="Compartir enlace"
                  copiedLabel="Enlace copiado ✓"
                  className="btn btn-line"
                />
              </div>
            </div>

            <div className="page-intro-main">
              {entry.extracto && <p className="page-lead">{entry.extracto}</p>}

              {hasActividad && (
                <dl className="ficha ficha-inline" style={{ marginTop: 28 }}>
                  {act.fechaInicio && (
                    <div>
                      <dt className="mono">Fecha</dt>
                      <dd>
                        {fechaCorta(act.fechaInicio)}
                        {act.fechaFin ? ` — ${fechaCorta(act.fechaFin)}` : ''}
                      </dd>
                    </div>
                  )}
                  {act.horarioTexto && (
                    <div>
                      <dt className="mono">Horario</dt>
                      <dd>{act.horarioTexto}</dd>
                    </div>
                  )}
                  {act.lugar && (
                    <div>
                      <dt className="mono">Lugar</dt>
                      <dd>{act.lugar}</dd>
                    </div>
                  )}
                </dl>
              )}

              {hasPremio && (
                <dl className="ficha ficha-inline" style={{ marginTop: 28 }}>
                  {prem.certamen && (
                    <div>
                      <dt className="mono">Certamen</dt>
                      <dd>
                        {prem.certamen}
                        {prem.anio ? ` (${prem.anio})` : ''}
                      </dd>
                    </div>
                  )}
                  {prem.fechaLimite && (
                    <div>
                      <dt className="mono">Plazo límite</dt>
                      <dd>{fechaCorta(prem.fechaLimite)}</dd>
                    </div>
                  )}
                  {premiados.length > 0 && (
                    <div>
                      <dt className="mono">Reconocimiento</dt>
                      <dd>{premiados.map((p) => p.nombre).join(', ')}</dd>
                    </div>
                  )}
                </dl>
              )}

              {mainImg && (
                <figure
                  style={{
                    marginTop: 32,
                    aspectRatio: '3 / 2',
                    overflow: 'hidden',
                    background: 'var(--tint)',
                    maxWidth: 920,
                  }}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={mainImg}
                    alt=""
                    style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  />
                </figure>
              )}
            </div>
          </div>
        </header>

        {/* Body Prose (cols 4–10) */}
        <section className="sec-ruled" style={{ paddingTop: 16 }}>
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side" />
            <div className="sec-ruled-prose">
              <RichText data={entry.contenido} />

              {embedVideoUrl && (
                <figure style={{ marginTop: 36 }}>
                  <div
                    style={{
                      position: 'relative',
                      aspectRatio: '16 / 9',
                      background: 'var(--ink)',
                    }}
                  >
                    <iframe
                      src={embedVideoUrl}
                      title={entry.video?.pie || entry.titulo}
                      style={{ width: '100%', height: '100%', border: 0 }}
                      allow="autoplay; fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                  {entry.video?.pie && (
                    <figcaption className="mono muted" style={{ marginTop: 10 }}>
                      {entry.video.pie}
                    </figcaption>
                  )}
                </figure>
              )}

              {entry.enlaceExterno?.url && (
                <div style={{ marginTop: 32 }}>
                  <a
                    href={entry.enlaceExterno.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn btn-ink"
                  >
                    <span>{entry.enlaceExterno.texto || 'Ver el proyecto completo'}</span>
                    <Icon name="i-arr-ne" className="ic" />
                  </a>
                </div>
              )}

              {adjuntos.length > 0 && (
                <div style={{ marginTop: 32 }}>
                  <p className="mono muted" style={{ marginBottom: 10 }}>
                    Documentos adjuntos
                  </p>
                  <div className="doc-grid">
                    {adjuntos.map((d) => (
                      <a key={d.id} href={docHref(d)} className="doc-btn">
                        <Icon name="i-doc" className="ic" />
                        <span>{d.titulo}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>

        {galeria.length > 0 && (
          <section className="sec-ruled">
            <div className="by" style={{ paddingInline: 0 }}>
              {galeria.map((m, idx) => {
                const gSrc = imgSrc(m, 'card')
                if (!gSrc) return null
                return (
                  <div key={m.id || idx} className="by-item">
                    <figure data-pixel>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={gSrc} alt={m.alt || ''} loading="lazy" />
                    </figure>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </article>

      {/* 3 Related Entries */}
      {relacionadas.length > 0 && (
        <section className="blogs" style={{ borderTop: '1px solid var(--ink)' }}>
          <div className="blogs-head grid">
            <p className="eyebrow dark rule col-eyebrow">Sigue leyendo</p>
            <h2 className="display col-title">Más en Actualidad</h2>
            <Link className="link-arrow col-link" href={localHref('/actualidad', lang)}>
              Toda la actualidad{' '}
              <span aria-hidden="true">
                <Icon name="i-arr" className="ic" />
              </span>
            </Link>
          </div>
          <div className="by">
            {relacionadas.map((rel: AnyDoc) => {
              const rSrc = imgSrc(rel.imagen, 'card')
              return (
                <Link
                  key={rel.id}
                  href={localHref(actualidadUrl(rel as never), lang)}
                  className="by-item"
                  data-cursor-label="Leer"
                >
                  <span className="mono by-cat">
                    {rel.etiquetaTipo || TIPO_LABEL[rel.tipo] || 'Actualidad'} ·{' '}
                    {fechaCorta(rel.publishedAt)}
                  </span>
                  <figure data-pixel>
                    {rSrc ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={rSrc} alt="" loading="lazy" />
                    ) : (
                      <div className="by-placeholder">
                        <span className="mono">Artediez</span>
                        <strong>{rel.titulo}</strong>
                      </div>
                    )}
                  </figure>
                  <h3 className="by-title">{rel.titulo}</h3>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      <BloqueCierre variante="contacto" locale={lang} />
    </>
  )
}
