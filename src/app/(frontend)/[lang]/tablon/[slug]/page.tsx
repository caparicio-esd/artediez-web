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
  getTablonDetailData,
  localHref,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { avisoUrl, fechaCorta, tramiteUrl } from '@/lib/urls'

const TIPO_NAME: Record<string, string> = {
  secretaria: 'Secretaría',
  jefatura: 'Jefatura de Estudios',
  'proyecto-final': 'Proyecto final',
}

function docHref(doc: AnyDoc): string {
  if (doc.codigoPermanente) return `/documentos/vigente/${doc.codigoPermanente}`
  return doc.url || '#'
}

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/tablon/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params
  const locale = isLocale(lang) ? lang : 'es'
  const data = await getTablonDetailData(slug, locale)
  if (!data) return { title: 'Aviso no encontrado' }
  return {
    title: `${data.aviso.titulo} — Tablón`,
    description: data.aviso.resumen || data.aviso.nota || undefined,
  }
}

export default async function TablonDetailPage({
  params,
}: PageProps<'/[lang]/tablon/[slug]'>) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()

  const data = await getTablonDetailData(slug, lang)
  if (!data) notFound()

  const { aviso, otrosAvisos } = data
  const adjuntos = asDocs(aviso.adjuntos)
  const tramiteRel =
    aviso.tramiteRelacionado && typeof aviso.tramiteRelacionado === 'object'
      ? (aviso.tramiteRelacionado as AnyDoc)
      : null
  const enlacesRel: AnyDoc[] = Array.isArray(aviso.enlacesRelacionados)
    ? aviso.enlacesRelacionados
    : []

  return (
    <>
      <article>
        {/* Header (Figma 486:7160) */}
        <header className="page-top" data-hero>
          <p className="crumb mono" data-hero-fade>
            <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
            <span aria-hidden="true">/</span>
            <Link href={localHref('/tablon', lang)}>Tablón</Link>
            <span aria-hidden="true">/</span>
            <span>{TIPO_NAME[aviso.tipo] || 'Aviso'}</span>
          </p>

          <h1 className="page-h1--entry" data-split>
            {aviso.titulo}
          </h1>

          <div className="page-intro-grid" data-hero-fade style={{ marginTop: 32 }}>
            <div className="page-intro-side">
              <p className="mono">{TIPO_NAME[aviso.tipo] || 'Tablón'}</p>
              {aviso.publishedAt && (
                <p className="mono muted" style={{ marginTop: 6 }}>
                  Publicado: {fechaCorta(aviso.publishedAt)}
                </p>
              )}
              {aviso.caducaAt && (
                <p className="mono muted" style={{ marginTop: 4 }}>
                  Vigente hasta: {fechaCorta(aviso.caducaAt)}
                </p>
              )}
              <div style={{ marginTop: 18 }}>
                <CopyTextButton
                  useCurrentUrl
                  label="Copiar enlace"
                  copiedLabel="Enlace copiado ✓"
                  className="btn btn-line"
                />
              </div>
            </div>

            <div className="page-intro-main">
              {aviso.nota && (
                <div className="aviso-box" role="note">
                  {aviso.nota}
                </div>
              )}

              {aviso.resumen && <p className="page-lead">{aviso.resumen}</p>}
            </div>
          </div>
        </header>

        {/* Body & Attachments */}
        <section className="sec-ruled" style={{ paddingTop: 16 }}>
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side" />
            <div className="sec-ruled-prose">
              <RichText data={aviso.contenido} />

              {adjuntos.length > 0 && (
                <div style={{ marginTop: 32 }}>
                  <p className="mono muted" style={{ marginBottom: 12 }}>
                    {aviso.tituloAdjuntos || 'Documentos y listados oficiales (PDF)'}
                  </p>
                  <div className="doc-grid">
                    {adjuntos.map((d) => (
                      <a key={d.id} href={docHref(d)} className="doc-btn">
                        {d.numeroImpreso && (
                          <span className="mono doc-btn-num">Nº {d.numeroImpreso}</span>
                        )}
                        <Icon name="i-doc" className="ic" />
                        <span>{d.titulo}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}

              {(tramiteRel || enlacesRel.length > 0) && (
                <div style={{ marginTop: 36 }}>
                  <p className="mono muted" style={{ marginBottom: 12 }}>
                    Trámite y enlaces relacionados
                  </p>
                  <div className="ruled-list">
                    {tramiteRel && (
                      <Link
                        href={localHref(tramiteUrl(tramiteRel as never), lang)}
                        className="ruled-row"
                      >
                        <span className="ruled-row-title">{tramiteRel.titulo}</span>
                        <span className="mono">
                          Ver trámite <Icon name="i-arr" className="ic" />
                        </span>
                      </Link>
                    )}
                    {enlacesRel.map((lnk, idx) => (
                      <Link
                        key={lnk.id || idx}
                        href={localHref(lnk.url, lang)}
                        className="ruled-row"
                      >
                        <span className="ruled-row-title">{lnk.label}</span>
                        <Icon name="i-arr" className="ic" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </section>
      </article>

      {/* Otros avisos vigentes */}
      {otrosAvisos.length > 0 && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">Otros avisos vigentes</h2>
            </div>
            <div className="sec-ruled-main">
              <div className="ruled-list">
                {otrosAvisos.map((o: AnyDoc) => (
                  <Link
                    key={o.id}
                    href={localHref(avisoUrl(o as never), lang)}
                    className="ruled-row"
                  >
                    <span className="ruled-row-title">{o.titulo}</span>
                    <span className="mono muted">
                      {fechaCorta(o.publishedAt)} <Icon name="i-arr" className="ic" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}

      <BloqueCierre variante="secretaria" locale={lang} />
    </>
  )
}
