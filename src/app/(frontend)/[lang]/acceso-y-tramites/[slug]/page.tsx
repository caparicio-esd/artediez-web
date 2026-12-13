import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import {
  CopyTextButton,
  ProcedureCaseTabs,
} from '@/components/frontend/ClientInteractive'
import { RichText } from '@/components/frontend/RichText'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  asDocs,
  getTramiteDetailData,
  localHref,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import { avisoUrl, fechaCorta, tramiteUrl } from '@/lib/urls'

const CANAL_LABEL: Record<string, string> = {
  correo: 'Por correo electrónico a Secretaría',
  'secretaria-presencial': 'Presencialmente en la ventanilla de Secretaría (planta baja)',
  raices: 'A través de la Secretaría Virtual RAÍCES',
  'sede-cam': 'Sede Electrónica de la Comunidad de Madrid',
  'sede-mec': 'Sede Electrónica del Ministerio de Educación',
}

function docHref(doc: AnyDoc): string {
  if (doc.codigoPermanente) return `/documentos/vigente/${doc.codigoPermanente}`
  return doc.url || '#'
}

function hasLexical(data: unknown): boolean {
  if (!data || typeof data !== 'object' || !('root' in data)) return false
  const children = (data as { root?: { children?: unknown[] } }).root?.children
  return Array.isArray(children) && children.length > 0
}

export async function generateMetadata({
  params,
}: PageProps<'/[lang]/acceso-y-tramites/[slug]'>): Promise<Metadata> {
  const { lang, slug } = await params
  const locale = isLocale(lang) ? lang : 'es'
  const data = await getTramiteDetailData(slug, locale)
  if (!data) return { title: 'Trámite no encontrado' }
  return {
    title: `${data.tramite.titulo} — Acceso y trámites`,
    description: data.tramite.resumen || data.tramite.paraQuien || undefined,
  }
}

export default async function TramiteDetailPage({
  params,
}: PageProps<'/[lang]/acceso-y-tramites/[slug]'>) {
  const { lang, slug } = await params
  if (!isLocale(lang)) notFound()

  const data = await getTramiteDetailData(slug, lang)
  if (!data) notFound()

  const { tramite, avisosVinculados } = data

  const datosClave: AnyDoc[] = Array.isArray(tramite.datosClave) ? tramite.datosClave : []
  const casuisticas: AnyDoc[] = Array.isArray(tramite.casuisticas) ? tramite.casuisticas : []
  const plazos: AnyDoc[] = Array.isArray(tramite.plazos) ? tramite.plazos : []
  const conceptos: AnyDoc[] = Array.isArray(tramite.costes?.conceptos)
    ? tramite.costes.conceptos
    : []
  const hasCostes =
    conceptos.length > 0 ||
    Boolean(tramite.costes?.formaPago) ||
    hasLexical(tramite.costes?.bonificaciones)

  const impresos = asDocs(tramite.impresos)
  const docRequerida: AnyDoc[] = Array.isArray(tramite.documentacionPresentar)
    ? tramite.documentacionPresentar
    : []
  const hasQuePresentar = impresos.length > 0 || docRequerida.length > 0

  const cp = tramite.comoPresentarlo ?? {}
  const emailDestino = cp.emailDestino || 'escuela@artediez.es'

  const normativaDocs = asDocs(tramite.normativa)
  const hasNormativa = Boolean(tramite.normativaTexto) || normativaDocs.length > 0

  const relacionados = asDocs(tramite.tramitesRelacionados)

  // Number active sections dynamically in reading order (01, 02, 03...)
  let secCounter = 0
  const nextNum = () => String(++secCounter).padStart(2, '0')

  const tabCases = casuisticas.map((c, idx) => {
    const docsCaso: AnyDoc[] = Array.isArray(c.impresosCaso)
      ? c.impresosCaso.filter((d: unknown) => d && typeof d === 'object')
      : []
    return {
      id: c.id || String(idx),
      title: c.titulo,
      content: (
        <div>
          <RichText data={c.instrucciones} />
          {docsCaso.length > 0 && (
            <div className="doc-grid" style={{ marginTop: 20 }}>
              {docsCaso.map((d) => (
                <a key={d.id} className="doc-btn" href={docHref(d)}>
                  {d.numeroImpreso && (
                    <span className="mono doc-btn-num">Nº {d.numeroImpreso}</span>
                  )}
                  <Icon name="i-doc" className="ic" />
                  <span>{d.titulo}</span>
                </a>
              ))}
            </div>
          )}
        </div>
      ),
    }
  })

  return (
    <>
      {/* Fixed Header Skeleton (Figma 402:1663): Crumb + H1 + Para quién + 3 Datos clave */}
      <section className="page-top" data-hero>
        <p className="crumb mono" data-hero-fade>
          <Link href={localHref('/', lang)}>{lang === 'en' ? 'Home' : 'Inicio'}</Link>
          <span aria-hidden="true">/</span>
          <Link href={localHref('/acceso-y-tramites', lang)}>
            {lang === 'en' ? 'Admission & procedures' : 'Acceso y trámites'}
          </Link>
          <span aria-hidden="true">/</span>
          <span>{tramite.titulo}</span>
        </p>

        <h1 className="page-h1--entry" data-split>
          {tramite.titulo}
        </h1>

        <div className="page-intro-grid" data-hero-fade style={{ marginTop: 32 }}>
          <div className="page-intro-side">
            <span className="mono muted">
              {tramite.regimenAplicable === 'solo-logse'
                ? 'Plan LOGSE'
                : tramite.regimenAplicable === 'solo-loe'
                  ? 'Plan LOE'
                  : 'Secretaría · Artediez'}
            </span>
          </div>
          <div className="page-intro-main">
            {tramite.resumen && <p className="page-lead">{tramite.resumen}</p>}

            {tramite.extractoIngles && lang === 'en' && (
              <p className="muted" style={{ marginTop: 12, maxWidth: '64ch' }}>
                {tramite.extractoIngles}
              </p>
            )}

            {tramite.aviso && (
              <div className="aviso-box" role="note" style={{ marginTop: 24 }}>
                <strong className="mono" style={{ display: 'block', marginBottom: 4 }}>
                  Aviso importante
                </strong>
                {tramite.aviso}
              </div>
            )}

            <dl className="ficha ficha-inline" style={{ marginTop: 32 }}>
              {tramite.paraQuien && (
                <div>
                  <dt className="mono">Para quién</dt>
                  <dd>{tramite.paraQuien}</dd>
                </div>
              )}
              {datosClave.map((d, idx) => (
                <div key={d.id || idx}>
                  <dt className="mono">{d.etiqueta}</dt>
                  <dd>{d.valor}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      {/* Optional Module: Según tu caso (Tabs) */}
      {tabCases.length > 0 && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">{nextNum()} — Según tu caso</h2>
            </div>
            <div className="sec-ruled-main">
              <ProcedureCaseTabs cases={tabCases} />
            </div>
          </div>
        </section>
      )}

      {/* Optional Module: Plazos */}
      {plazos.length > 0 && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">{nextNum()} — Plazos</h2>
            </div>
            <div className="sec-ruled-main">
              <dl className="ficha ficha-inline">
                {plazos.map((p, idx) => (
                  <div key={p.id || idx}>
                    <dt className="mono">{p.supuesto}</dt>
                    <dd>{p.textoPlazo}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </section>
      )}

      {/* Optional Module: Requisitos */}
      {hasLexical(tramite.requisitos) && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">{nextNum()} — Requisitos</h2>
            </div>
            <div className="sec-ruled-prose">
              <RichText data={tramite.requisitos} />
            </div>
          </div>
        </section>
      )}

      {/* Optional Module: Coste (Tasas, Modelo 030, bonificaciones) */}
      {hasCostes && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">{nextNum()} — Coste y tasas</h2>
            </div>
            <div className="sec-ruled-main">
              {conceptos.length > 0 && (
                <dl className="ficha ficha-inline">
                  {conceptos.map((c, idx) => (
                    <div key={c.id || idx}>
                      <dt className="mono">{c.concepto}</dt>
                      <dd>{c.importe}</dd>
                    </div>
                  ))}
                  {tramite.costes?.formaPago && (
                    <div>
                      <dt className="mono">Forma de pago</dt>
                      <dd>{tramite.costes.formaPago}</dd>
                    </div>
                  )}
                </dl>
              )}
              {hasLexical(tramite.costes?.bonificaciones) && (
                <div style={{ marginTop: 24, maxWidth: '64ch' }}>
                  <RichText data={tramite.costes?.bonificaciones} />
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Optional Module: Qué presentar (Impresos PDF + Documentación) */}
      {hasQuePresentar && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">{nextNum()} — Qué presentar</h2>
            </div>
            <div className="sec-ruled-main">
              {impresos.length > 0 && (
                <div className="doc-grid">
                  {impresos.map((d) => (
                    <a key={d.id} className="doc-btn" href={docHref(d)}>
                      {d.numeroImpreso && (
                        <span className="mono doc-btn-num">Nº {d.numeroImpreso}</span>
                      )}
                      <Icon name="i-doc" className="ic" />
                      <span>{d.titulo}</span>
                    </a>
                  ))}
                </div>
              )}

              {docRequerida.length > 0 && (
                <ul className="rules-list" style={{ marginTop: impresos.length > 0 ? 24 : 0 }}>
                  {docRequerida.map((r, idx) => (
                    <li key={r.id || idx}>{r.documentoTexto}</li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Fixed Skeleton Module: Cómo presentarlo (with copyable email subject) */}
      <section className="sec-ruled">
        <div className="sec-ruled-grid">
          <div className="sec-ruled-side">
            <h2 className="eyebrow dark rule">{nextNum()} — Cómo presentarlo</h2>
          </div>
          <div className="sec-ruled-main">
            <div className="presentar-box">
              <p className="mono muted">
                {CANAL_LABEL[cp.canalPrincipal || 'correo'] || 'Presentación en Secretaría'}
              </p>

              {(cp.canalPrincipal === 'correo' || !cp.canalPrincipal || cp.emailDestino) && (
                <a className="presentar-email" href={`mailto:${emailDestino}`}>
                  {emailDestino}
                </a>
              )}

              {cp.asuntoCorreo && (
                <div style={{ marginTop: 12 }}>
                  <p className="mono muted">Asunto obligatorio del correo (pulsa para copiar)</p>
                  <div className="subject-copy-row">
                    <code className="subject-code">{cp.asuntoCorreo}</code>
                    <CopyTextButton
                      textToCopy={cp.asuntoCorreo}
                      label="Copiar"
                      copiedLabel="Copiado ✓"
                    />
                  </div>
                </div>
              )}

              {cp.enlaceExterno && (
                <div style={{ marginTop: 20 }}>
                  <a
                    className="btn btn-ink"
                    href={cp.enlaceExterno}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <span>
                      {cp.canalAlternativoTexto || 'Ir a la tramitación electrónica'}
                    </span>
                    <Icon name="i-arr-ne" className="ic" />
                  </a>
                </div>
              )}

              {hasLexical(cp.instrucciones) && (
                <div style={{ marginTop: 20 }}>
                  <RichText data={cp.instrucciones} />
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Optional Module: Qué pasa después */}
      {hasLexical(tramite.quePasaDespues) && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">{nextNum()} — Qué pasa después</h2>
            </div>
            <div className="sec-ruled-prose">
              <RichText data={tramite.quePasaDespues} />
            </div>
          </div>
        </section>
      )}

      {/* Optional Module: Normativa */}
      {hasNormativa && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">{nextNum()} — Normativa</h2>
            </div>
            <div className="sec-ruled-main">
              {tramite.normativaTexto && (
                <p style={{ fontSize: 18, lineHeight: '26px' }}>{tramite.normativaTexto}</p>
              )}
              {normativaDocs.length > 0 && (
                <div className="doc-grid" style={{ marginTop: 14 }}>
                  {normativaDocs.map((d) => (
                    <a key={d.id} className="doc-btn" href={docHref(d)}>
                      <Icon name="i-doc" className="ic" />
                      <span>{d.titulo}</span>
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* Active linked Bulletin Board notices (avisosVinculados) */}
      {avisosVinculados.length > 0 && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">{nextNum()} — Avisos del Tablón</h2>
            </div>
            <div className="sec-ruled-main">
              <div className="ruled-list">
                {avisosVinculados.map((av: AnyDoc) => (
                  <Link
                    key={av.id}
                    href={localHref(avisoUrl(av as never), lang)}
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
      )}

      {/* Fixed Skeleton Module: Relacionados */}
      {relacionados.length > 0 && (
        <section className="sec-ruled">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule">{nextNum()} — Trámites relacionados</h2>
            </div>
            <div className="sec-ruled-main">
              <div className="ruled-list">
                {relacionados.map((rel: AnyDoc) => (
                  <Link
                    key={rel.id}
                    href={localHref(tramiteUrl(rel as never), lang)}
                    className="ruled-row"
                  >
                    <span className="ruled-row-title">{rel.titulo}</span>
                    <Icon name="i-arr" className="ic" />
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
