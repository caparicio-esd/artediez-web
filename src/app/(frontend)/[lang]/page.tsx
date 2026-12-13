import Link from 'next/link'
import { notFound } from 'next/navigation'
import React from 'react'
import { BloqueCierre } from '@/components/frontend/BloqueCierre'
import {
  HomeFamilyRotator,
  HomeVideoSection,
  NewsDock,
} from '@/components/frontend/ClientInteractive'
import { Icon } from '@/components/frontend/SvgSprite'
import {
  getHomeData,
  localHref,
  TOKEN_VAR,
  type AnyDoc,
} from '@/lib/frontend-data'
import { isLocale } from '@/lib/i18n'
import {
  actualidadUrl,
  avisoUrl,
  familiaUrl,
  imgSrc,
  programaUrl,
} from '@/lib/urls'

const DEFAULT_FAMILY_IMAGES: Record<string, string> = {
  'comunicacion-grafica-y-audiovisual': '/images/gi/27.jpg',
  'artes-del-libro': '/images/gi/12.jpg',
  'diseno-de-producto': '/images/hero-celosia.jpg',
  'diseno-de-interiores': '/images/video-still.jpg',
  'diseno-de-moda': '/images/gi/04.jpg',
}

function shortDayMonth(iso?: string | null, locale: 'es' | 'en' = 'es'): string {
  if (!iso) return ''
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return ''
  return new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'es-ES', {
    day: 'numeric',
    month: 'short',
  })
    .format(d)
    .replace('.', '')
}

function tablonLabel(tipo?: string): { tag: string; color: string } {
  if (tipo === 'proyecto-final') return { tag: 'Proyecto final', color: 'var(--c-orange)' }
  if (tipo === 'jefatura') return { tag: 'Jefatura', color: 'var(--c-sky)' }
  return { tag: 'Secretaría', color: 'var(--c-sand)' }
}

export default async function HomePage({ params }: PageProps<'/[lang]'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()

  const { portada, ajustes, familias, homeTablon, actualidadCards, dockItems } =
    await getHomeData(lang)

  const hero = portada?.hero ?? {}
  const linea1 = hero.linea1 || (lang === 'en' ? 'Here you learn' : 'Aquí se aprende')
  const anioOrigen = hero.anioOrigen || '1907'
  const heroInlineSrc = imgSrc(hero.imagenInline, 'card') || '/images/video-still.jpg'

  const video = portada?.video ?? {}
  const mp4Url = video.mp4Url || '/video/artediez.mp4'
  const youtubeId = video.youtubeId || 'mxXMr9ep6Vg'
  const posterUrl = imgSrc(video.poster, 'hero') || '/images/video-still.jpg'

  const datosClave: AnyDoc[] =
    Array.isArray(portada?.datosClave) && portada.datosClave.length > 0
      ? portada.datosClave
      : [
          {
            etiqueta: lang === 'en' ? 'Ownership' : 'Titularidad',
            valor:
              lang === 'en'
                ? 'Public school of the Region of Madrid'
                : 'Centro público de la Comunidad de Madrid',
          },
          {
            etiqueta: lang === 'en' ? 'Higher education' : 'Espacio europeo',
            valor:
              lang === 'en'
                ? 'Higher Artistic Education within the EHEA (120 ECTS)'
                : 'Enseñanzas encuadradas en el EEES',
          },
          {
            etiqueta: 'Erasmus+',
            valor:
              lang === 'en'
                ? 'Holder of the Erasmus Charter for Higher Education'
                : 'Titular de la Erasmus Charter for Higher Education',
          },
        ]

  const rotatorFamilies = familias.map((f: AnyDoc) => ({
    nombre: f.nombre,
    href: localHref(familiaUrl(f.slug), lang),
    tokenColor: f.tokenColor || 'orange',
  }))

  return (
    <>
      {/* Hero */}
      <section className="hero hero-home" id="top" data-hero aria-labelledby="t-hero">
        <div className="hero-type">
          <h1 className="hero-title" id="t-hero" data-hero-title>
            <span className="ht-line">{linea1}</span>
            <span className="ht-line">
              {lang === 'en' ? (
                <>
                  the <em className="craft" data-craft>craft</em> of design
                </>
              ) : (
                <>
                  el <em className="craft" data-craft>oficio</em> de diseñar
                </>
              )}
            </span>
            <span className="ht-line">
              {lang === 'en' ? 'since' : 'desde'}{' '}
              <span className="ht-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={heroInlineSrc} alt="" width={1280} height={452} />
              </span>{' '}
              {anioOrigen}
            </span>
          </h1>

          <div className="hero-actions" data-hero-fade>
            <HomeFamilyRotator familias={rotatorFamilies} locale={lang} />
          </div>
        </div>
      </section>

      {/* 16:9 Institutional Video */}
      <HomeVideoSection
        mp4Url={mp4Url}
        youtubeId={youtubeId}
        posterUrl={posterUrl}
        locale={lang}
      />

      {/* 01 — La escuela */}
      <section className="statement" aria-labelledby="t-escuela">
        <div className="statement-inner">
          <h2 className="eyebrow dark rule" id="t-escuela" data-fade>
            01 — {lang === 'en' ? 'The school' : 'La escuela'}
          </h2>
          <p className="statement-text" data-statement>
            {lang === 'en' ? (
              <>
                Artediez is a public school in Madrid where Plastic Arts and Design are{' '}
                <em className="craft" data-craft>taught</em>:{' '}
                <mark style={{ ['--c' as string]: 'var(--c-orange)' }}>
                  graphic and audiovisual communication
                </mark>
                ,{' '}
                <mark style={{ ['--c' as string]: 'var(--c-sky)' }}>book arts</mark>,{' '}
                <mark style={{ ['--c' as string]: 'var(--c-garnet)' }}>interior design</mark>,{' '}
                <mark style={{ ['--c' as string]: 'var(--c-sand)' }}>product design</mark> and{' '}
                <mark style={{ ['--c' as string]: 'var(--c-mauve)' }}>fashion design</mark>.
              </>
            ) : (
              <>
                La Escuela Artediez es un centro público en Madrid donde se{' '}
                <em className="craft" data-craft>enseñan</em> Artes Plásticas y Diseño:{' '}
                <mark style={{ ['--c' as string]: 'var(--c-orange)' }}>
                  comunicación gráfica y audiovisual
                </mark>
                ,{' '}
                <mark style={{ ['--c' as string]: 'var(--c-sky)' }}>artes del libro</mark>,{' '}
                <mark style={{ ['--c' as string]: 'var(--c-garnet)' }}>diseño de interiores</mark>,{' '}
                <mark style={{ ['--c' as string]: 'var(--c-sand)' }}>de producto</mark> y{' '}
                <mark style={{ ['--c' as string]: 'var(--c-mauve)' }}>de moda</mark>.
              </>
            )}
          </p>
        </div>

        <dl className="facts" data-stagger>
          {datosClave.map((d, idx) => (
            <div key={d.id || idx}>
              <dt className="mono">{d.etiqueta}</dt>
              <dd className="fact-text">{d.valor}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* 02 — Cinco familias de oficios */}
      <section className="families" id="familias" aria-labelledby="t-oferta">
        <div className="grid fam-head">
          <p className="eyebrow dark rule col-eyebrow" data-fade>
            02 — {lang === 'en' ? 'Programmes' : 'Estudios'}
          </p>
          <h2 className="display col-title" id="t-oferta" data-split>
            {lang === 'en' ? (
              <>
                Five families of <em className="craft" data-craft>craft</em>
              </>
            ) : (
              <>
                Cinco familias de <em className="craft" data-craft>oficios</em>
              </>
            )}
          </h2>
          <div className="col-aside" data-fade>
            <p>
              {lang === 'en'
                ? 'Fourteen higher vocational degrees with company placements, final project and Erasmus+ mobility.'
                : 'Catorce ciclos formativos de grado superior, con prácticas en empresa, proyecto final y movilidad Erasmus+.'}
            </p>
            <Link
              className="link-arrow"
              href={localHref('/estudios', lang)}
              data-cursor-label={lang === 'en' ? 'View' : 'Ver'}
            >
              {lang === 'en' ? 'View all 14 programmes' : 'Ver todos los estudios'}{' '}
              <span aria-hidden="true">
                <Icon name="i-arr" className="ic" />
              </span>
            </Link>
          </div>
        </div>

        <div className="fs-stack">
          {familias.map((fam: AnyDoc, idx: number) => {
            const ciclos: AnyDoc[] = fam.ciclos ?? []
            const num = String(idx + 1).padStart(2, '0')
            const total = String(familias.length).padStart(2, '0')
            const countLabel =
              ciclos.length === 1
                ? lang === 'en'
                  ? '1 programme'
                  : '1 ciclo'
                : lang === 'en'
                  ? `${ciclos.length} programmes`
                  : `${ciclos.length} ciclos`
            const famHref = localHref(familiaUrl(fam.slug), lang)
            const famImg =
              imgSrc(fam.imagen, 'hero') ||
              imgSrc(ciclos[0]?.imagen, 'hero') ||
              DEFAULT_FAMILY_IMAGES[fam.slug] ||
              '/images/gi/27.jpg'
            const cVar = TOKEN_VAR[fam.tokenColor] || 'var(--c-orange)'

            return (
              <article
                key={fam.id}
                className="fs"
                style={{ ['--c' as string]: cVar }}
              >
                <div className="fs-text">
                  <p className="mono fs-top">
                    <span>
                      {num} / {total} · {countLabel}
                    </span>
                    <Link
                      href={famHref}
                      aria-label={`Ver familia: ${fam.nombre}`}
                      data-cursor-label={lang === 'en' ? 'View' : 'Ver'}
                    >
                      {lang === 'en' ? 'View family' : 'Ver familia'}{' '}
                      <Icon name="i-arr" className="ic" />
                    </Link>
                  </p>

                  <h3 className="fs-name">{fam.nombre}</h3>

                  <ul className="fs-cycles">
                    {ciclos.map((c) => (
                      <li key={c.id}>
                        <Link
                          href={localHref(programaUrl(c as never), lang)}
                          data-cursor-label={lang === 'en' ? 'View' : 'Ver'}
                        >
                          {c.nombre} <Icon name="i-arr" className="ic" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <figure className="fs-img">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={famImg} alt={fam.nombre} loading="lazy" />
                </figure>
              </article>
            )
          })}
        </div>
      </section>

      {/* 03 — Tablón */}
      <section className="notices-sec" id="tablon" aria-labelledby="t-tablon">
        <div className="grid ag-head">
          <p className="eyebrow dark rule col-eyebrow" data-fade>
            03 — Tablón
          </p>
          <h2 className="display col-title" id="t-tablon" data-split>
            {lang === 'en' ? 'Bulletin' : 'Tablón'}
          </h2>
          <div className="col-aside" data-fade>
            <p>
              {lang === 'en'
                ? 'Latest official notices from the Registry, Academic Office and Final Projects.'
                : 'Lo último de secretaría, jefatura y proyectos finales.'}
            </p>
          </div>
        </div>

        <div className="ab-grid" data-stagger>
          {homeTablon.slice(0, 5).map((av: AnyDoc, idx: number) => {
            const meta = tablonLabel(av.tipo)
            const isTall = idx === 0
            return (
              <Link
                key={av.id}
                className={`ab${isTall ? ' ab-tall' : ''}`}
                style={{ ['--c' as string]: meta.color }}
                href={localHref(avisoUrl(av as never), lang)}
                data-cursor-label={lang === 'en' ? 'Read' : 'Leer'}
              >
                <span className="mono ab-top">
                  <span>{meta.tag}</span>
                  {av.publishedAt && (
                    <span>
                      <time dateTime={av.publishedAt}>
                        {shortDayMonth(av.publishedAt, lang)}
                      </time>
                    </span>
                  )}
                </span>
                <span className="ab-title">{av.titulo}</span>
                <span className="ab-arrow" aria-hidden="true">
                  <Icon name="i-arr" className="ic" />
                </span>
              </Link>
            )
          })}

          <Link
            className="ab ab-all"
            href={localHref('/tablon', lang)}
            data-cursor-label={lang === 'en' ? 'View' : 'Ver'}
          >
            <span className="ab-title">
              {lang === 'en' ? 'All bulletin notices' : 'Todo el Tablón'}
            </span>
            <span className="ab-arrow" aria-hidden="true">
              <Icon name="i-arr" className="ic" />
            </span>
          </Link>
        </div>
      </section>

      {/* 04 — Lo que pasa en la escuela (Actualidad) */}
      <section className="blogs" id="actualidad" aria-labelledby="t-actualidad">
        <div className="blogs-head grid">
          <p className="eyebrow dark rule col-eyebrow" data-fade>
            04 — {lang === 'en' ? 'From the studios' : 'Desde los talleres'}
          </p>
          <h2 className="display col-title" id="t-actualidad" data-split>
            {lang === 'en' ? 'What happens at the school' : 'Lo que pasa en la escuela'}
          </h2>
          <Link
            className="link-arrow col-link"
            href={localHref('/actualidad', lang)}
            data-fade
            data-cursor-label={lang === 'en' ? 'View' : 'Ver'}
          >
            {lang === 'en' ? 'All news & activities' : 'Toda la actualidad'}{' '}
            <span aria-hidden="true">
              <Icon name="i-arr" className="ic" />
            </span>
          </Link>
        </div>

        <div className="by" data-stagger>
          {actualidadCards.map((ac: AnyDoc, idx: number) => {
            const src = imgSrc(ac.imagen, 'card') || `/images/gi/${['04', '11', '12', '19', '27', '31'][idx % 6]}.jpg`
            const famObj = Array.isArray(ac.familias) && typeof ac.familias[0] === 'object' ? ac.familias[0] : null
            const cat =
              ac.etiquetaTipo ||
              famObj?.nombre ||
              (ac.ambito === 'internacional'
                ? 'Internacional'
                : ac.ambito === 'antiguos-estudiantes'
                  ? 'Antiguos estudiantes'
                  : 'Actualidad')

            return (
              <Link
                key={ac.id}
                className="by-item"
                href={localHref(actualidadUrl(ac as never), lang)}
                data-cursor-label={lang === 'en' ? 'Read' : 'Leer'}
              >
                <figure data-pixel>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" loading="lazy" />
                </figure>
                <span className="mono by-cat">{cat}</span>
                <h3 className="by-title">{ac.titulo}</h3>
              </Link>
            )
          })}
        </div>
      </section>

      {/* 05 — Acceso */}
      <BloqueCierre
        variante="acceso"
        eyebrowOverride={lang === 'en' ? '05 — Admission' : '05 — Acceso'}
        config={
          Array.isArray(ajustes?.bloqueCierreDefecto) && ajustes.bloqueCierreDefecto.length > 0
            ? { variante: 'acceso', enlaces: ajustes.bloqueCierreDefecto }
            : undefined
        }
        locale={lang}
      />

      {/* Fixed bottom-left Latest News Dock */}
      <NewsDock items={dockItems} locale={lang} />
    </>
  )
}
