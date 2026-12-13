import Link from 'next/link'
import React, { Suspense } from 'react'
import {
  getSiteChromeData,
  localHref,
  resolveLinkField,
  type AnyDoc,
} from '@/lib/frontend-data'
import type { Locale } from '@/lib/i18n'
import { avisoUrl, familiaUrl, programaUrl } from '@/lib/urls'
import {
  NewsletterForm,
  SiteChromeClient,
  type ChromeFamilyGroup,
  type ChromeNavEntry,
} from './ClientInteractive'
import { MotionEngine } from './MotionEngine'
import { ArtediezWordmark, Icon, SvgSprite } from './SvgSprite'

const FALLBACK_NAV = [
  { label: 'Estudios', url: '/estudios', tokenColor: 'orange' },
  { label: 'Acceso y trámites', url: '/acceso-y-tramites', tokenColor: 'sand' },
  { label: 'Estudiantes', url: '/estudiantes', tokenColor: 'sky' },
  { label: 'Proyectos', url: '/proyectos', tokenColor: 'mauve', esProvisionalArchive: true },
  { label: 'Actualidad', url: '/actualidad', tokenColor: 'garnet' },
  { label: 'Escuela', url: '/escuela', tokenColor: 'sand' },
  { label: 'Internacional', url: '/internacional', tokenColor: 'sky' },
]

const SOCIAL_LABEL: Record<string, string> = {
  instagram: 'Instagram',
  youtube: 'YouTube',
  facebook: 'Facebook',
  linkedin: 'LinkedIn',
  x: 'X',
}

export async function Chrome({
  locale,
  children,
}: {
  locale: Locale
  children: React.ReactNode
}) {
  const { header, footer, familias, menuTablon } = await getSiteChromeData(locale)

  const archiveActivo = Boolean(header?.archiveActivo)
  const archiveUrl = header?.archiveUrl || 'https://archive.artediez.es/'
  const inglesActivo = Boolean(header?.inglesActivo)
  const aulaVirtualUrl =
    header?.aulaVirtualUrl || 'https://aulavirtual36.educa.madrid.org/ea.numerodiez.madrid/'

  const rawNav: AnyDoc[] =
    Array.isArray(header?.nav) && header.nav.length > 0 ? header.nav : FALLBACK_NAV

  const visibleNav = rawNav.filter((item) => !(archiveActivo && item.esProvisionalArchive))

  const navEntries: ChromeNavEntry[] = visibleNav.map((item, idx) => ({
    num: String(idx + 1).padStart(2, '0'),
    label: item.label,
    rawUrl: item.url,
    href: localHref(item.url, locale),
    tokenColor: item.tokenColor || 'orange',
    isEstudios: item.url === '/estudios',
    children: ((item.children ?? []) as AnyDoc[]).map((ch) => ({
      label: ch.label,
      href: resolveLinkField(ch, locale),
      nuevaPestana: Boolean(ch.nuevaPestana),
    })),
  }))

  const familyGroups: ChromeFamilyGroup[] = familias.map((f: AnyDoc) => ({
    id: f.id,
    slug: f.slug,
    nombre: f.nombre,
    href: localHref(familiaUrl(f.slug), locale),
    tokenColor: f.tokenColor || 'orange',
    ciclos: ((f.ciclos ?? []) as AnyDoc[]).map((c) => ({
      id: c.id,
      nombre: c.nombre,
      href: localHref(programaUrl(c as never), locale),
    })),
  }))

  const tablonItems = menuTablon.map((av: AnyDoc) => ({
    id: av.id,
    titulo: av.titulo,
    href: localHref(avisoUrl(av as never), locale),
  }))

  const direccionRaw = footer?.direccion || 'Av. de la Ciudad de Barcelona, 25\n28007 Madrid'
  const direccionLines = direccionRaw.split('\n').filter(Boolean)
  const mapaUrl =
    footer?.mapaUrl ||
    'https://www.google.com/maps/search/?api=1&query=Escuela+de+Arte+n%C2%BA+10+Madrid'
  const emailContacto = footer?.emailContacto || 'escuela@artediez.es'
  const horarioCentro = footer?.horarioCentro || 'Lunes a viernes, 08:15 a 21:15 h'
  const telefonos: string[] =
    Array.isArray(footer?.telefonos) && footer.telefonos.length > 0
      ? footer.telefonos.map((t: AnyDoc) => t.numero).filter(Boolean)
      : ['915 512 645', '915 012 241']

  const redes: { label: string; url: string }[] =
    Array.isArray(footer?.redes) && footer.redes.length > 0
      ? footer.redes.map((r: AnyDoc) => ({
          label: SOCIAL_LABEL[r.red] || r.red,
          url: r.url,
        }))
      : [
          { label: 'Instagram', url: 'https://www.instagram.com/artediez/' },
          { label: 'YouTube', url: 'https://www.youtube.com/user/artediez' },
          { label: 'Facebook', url: 'https://www.facebook.com/escuelaartediez' },
        ]

  const columnas: AnyDoc[] = Array.isArray(footer?.columnas) ? footer.columnas : []
  const legalLinks: AnyDoc[] =
    Array.isArray(footer?.enlacesPieLegal) && footer.enlacesPieLegal.length > 0
      ? footer.enlacesPieLegal
      : [
          { label: 'Empresas', url: '/empresas' },
          { label: 'Aviso legal', url: '/aviso-legal' },
          { label: 'Privacidad y cookies', url: '/privacidad' },
          { label: 'Accesibilidad', url: '/accesibilidad' },
          { label: 'Plan regional contra las drogas', url: '/plan-contra-las-drogas' },
        ]

  return (
    <>
      <SvgSprite />
      <Suspense fallback={null}>
        <MotionEngine />
      </Suspense>

      <a className="skip-link" href="#main">
        {locale === 'en' ? 'Skip to content' : 'Saltar al contenido'}
      </a>

      <SiteChromeClient
        locale={locale}
        homeHref={localHref('/', locale)}
        archiveUrl={archiveUrl}
        archiveActivo={archiveActivo}
        inglesActivo={inglesActivo}
        aulaVirtualUrl={aulaVirtualUrl}
        navEntries={navEntries}
        familias={familyGroups}
        menuTablon={tablonItems}
        tablonAllHref={localHref('/tablon', locale)}
        contact={{
          direccionLines,
          mapaUrl,
          email: emailContacto,
          telefonos,
          redes,
        }}
      />

      <main id="main" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer" id="footer" data-footer>
        <div className="footer-inner" data-footer-inner>
          {/* Top 3 ruled columns (Figma 457:4040): Ven a vernos | Contacto + Horario | Newsletter + Síguenos */}
          <div className="footer-ruled">
            <div className="fcol">
              <p className="mono f-label">
                {locale === 'en' ? 'Visit us' : 'Ven a vernos'}
              </p>
              <address>
                <a
                  className="footer-address"
                  href={mapaUrl}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor-label={locale === 'en' ? 'Map' : 'Mapa'}
                >
                  {direccionLines.map((line: string, idx: number) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && <br />}
                      {line}
                    </React.Fragment>
                  ))}{' '}
                  <i aria-hidden="true">
                    <Icon name="i-arr-ne" className="ic" />
                  </i>
                </a>
              </address>
            </div>

            <div className="fcol">
              <p className="mono f-label">
                {locale === 'en' ? 'Contact' : 'Contacto'}
              </p>
              <ul className="footer-contact">
                {telefonos.map((tel) => (
                  <li key={tel}>
                    <a href={`tel:${tel.replace(/\s+/g, '')}`}>{tel}</a>
                  </li>
                ))}
                <li>
                  <a href={`mailto:${emailContacto}`}>{emailContacto}</a>
                </li>
              </ul>

              <p className="mono f-label f-label-mt">
                {locale === 'en' ? 'Opening hours' : 'Horario'}
              </p>
              <p className="footer-contact">{horarioCentro}</p>
            </div>

            <div className="fcol">
              <NewsletterForm locale={locale} idPrefix="footer-sub" />

              {redes.length > 0 && (
                <>
                  <p className="mono f-label f-label-mt">
                    {locale === 'en' ? 'Follow us' : 'Síguenos'}
                  </p>
                  <ul className="menu-social">
                    {redes.map((r) => (
                      <li key={r.label}>
                        <a href={r.url} target="_blank" rel="noreferrer">
                          {r.label}
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </div>

          {/* 6 Sitemap Columns (Estudios, Acceso y trámites, Estudiantes, Actualidad, Escuela, Internacional) */}
          {columnas.length > 0 && (
            <nav
              className="footer-cols"
              aria-label={locale === 'en' ? 'Site map' : 'Mapa del sitio'}
            >
              {columnas.map((col, idx) => (
                <div key={col.id || idx}>
                  <h2>
                    {col.url ? (
                      <Link href={localHref(col.url, locale)}>{col.titulo}</Link>
                    ) : (
                      col.titulo
                    )}
                  </h2>
                  <ul>
                    {((col.enlaces ?? []) as AnyDoc[]).map((lnk, lIdx) => {
                      const href = resolveLinkField(lnk, locale)
                      const ext = Boolean(lnk.nuevaPestana) || /^https?:/.test(href)
                      return (
                        <li key={lnk.id || lIdx}>
                          {ext ? (
                            <a href={href} target="_blank" rel="noreferrer">
                              {lnk.label}
                            </a>
                          ) : (
                            <Link href={href}>{lnk.label}</Link>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                </div>
              ))}
            </nav>
          )}

          {/* Monochrome ARTEDIEZ Wordmark */}
          <ArtediezWordmark />

          {/* Bottom Legal Line (Empresas first, then legal links) */}
          <div className="footer-bottom mono">
            <span>
              Escuela de Arte nº 10 · Consejería de Educación · Comunidad de Madrid
            </span>
            <span className="footer-legal-links">
              {legalLinks.map((lnk, idx) => {
                const href = resolveLinkField(lnk, locale)
                return (
                  <React.Fragment key={lnk.id || `${href}-${idx}`}>
                    {idx > 0 && <span aria-hidden="true">·</span>}
                    <Link href={href}>{lnk.label}</Link>
                  </React.Fragment>
                )
              })}
            </span>
          </div>
        </div>
      </footer>
    </>
  )
}
