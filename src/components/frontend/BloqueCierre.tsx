import Link from 'next/link'
import React from 'react'
import { localHref, resolveLinkField, type AnyDoc } from '@/lib/frontend-data'
import type { Locale } from '@/lib/i18n'
import { Icon } from './SvgSprite'

export type CierreVariante = 'acceso' | 'secretaria' | 'tramites' | 'contacto' | 'oculto'

const PRESETS: Record<
  Exclude<CierreVariante, 'oculto'>,
  {
    es: { eyebrow: string; title: string; text: string; links: { label: string; href: string }[] }
    en: { eyebrow: string; title: string; text: string; links: { label: string; href: string }[] }
  }
> = {
  acceso: {
    es: {
      eyebrow: 'Acceso a los estudios',
      title: 'Acceso',
      text: 'Para estudiar en Artediez hay acceso directo con Bachillerato de Artes o título superior, y prueba de acceso para el resto de vías.',
      links: [
        { label: 'Acceso y admisión', href: '/acceso-y-tramites/acceso-y-admision-grado-superior' },
        { label: 'Matrícula y tasas', href: '/acceso-y-tramites/matricula-primer-y-segundo-curso' },
        { label: 'Becas y ayudas', href: '/acceso-y-tramites/becas-ministerio-y-comunidad-de-madrid' },
        { label: 'Todos los trámites de Secretaría', href: '/acceso-y-tramites' },
      ],
    },
    en: {
      eyebrow: 'Admission',
      title: 'Access',
      text: 'Direct entry with an Arts Baccalaureate or higher degree, and an entrance examination for all other pathways.',
      links: [
        { label: 'Access and admission', href: '/acceso-y-tramites/acceso-y-admision-grado-superior' },
        { label: 'Enrolment and fees', href: '/acceso-y-tramites/matricula-primer-y-segundo-curso' },
        { label: 'Scholarships and grants', href: '/acceso-y-tramites/becas-ministerio-y-comunidad-de-madrid' },
        { label: 'All Registry procedures', href: '/acceso-y-tramites' },
      ],
    },
  },
  secretaria: {
    es: {
      eyebrow: 'Secretaría',
      title: '¿Dudas?',
      text: 'Secretaría atiende de lunes a viernes de 08:15 a 21:15 h en la planta baja de la escuela y por correo electrónico.',
      links: [
        { label: 'Escribir a escuela@artediez.es', href: 'mailto:escuela@artediez.es' },
        { label: 'Todos los trámites e impresos', href: '/acceso-y-tramites' },
        { label: 'Avisos vigentes del Tablón', href: '/tablon' },
        { label: 'Dónde estamos y teléfonos', href: '/escuela/contacto' },
      ],
    },
    en: {
      eyebrow: 'Registry office',
      title: 'Questions?',
      text: 'The Registry desk is open Monday to Friday from 08:15 to 21:15 on the ground floor and by email.',
      links: [
        { label: 'Email escuela@artediez.es', href: 'mailto:escuela@artediez.es' },
        { label: 'All procedures and forms', href: '/acceso-y-tramites' },
        { label: 'Active Bulletin Board notices', href: '/tablon' },
        { label: 'Location and phone numbers', href: '/escuela/contacto' },
      ],
    },
  },
  tramites: {
    es: {
      eyebrow: 'Durante el curso',
      title: 'Trámites',
      text: 'Convalidaciones, certificados, renuncias de convocatoria, becas y solicitud del título oficial.',
      links: [
        { label: 'Convalidaciones y exenciones', href: '/acceso-y-tramites/convalidaciones-de-modulos' },
        { label: 'Certificados académicos', href: '/acceso-y-tramites/certificados-academicos' },
        { label: 'Becas y ayudas al estudio', href: '/acceso-y-tramites/becas-ministerio-y-comunidad-de-madrid' },
        { label: 'Índice completo de trámites', href: '/acceso-y-tramites' },
      ],
    },
    en: {
      eyebrow: 'During the academic year',
      title: 'Procedures',
      text: 'Credit recognition, academic certificates, exam waivers, scholarships and official degree certificates.',
      links: [
        { label: 'Credit recognition', href: '/acceso-y-tramites/convalidaciones-de-modulos' },
        { label: 'Academic certificates', href: '/acceso-y-tramites/certificados-academicos' },
        { label: 'Scholarships and grants', href: '/acceso-y-tramites/becas-ministerio-y-comunidad-de-madrid' },
        { label: 'Full procedures directory', href: '/acceso-y-tramites' },
      ],
    },
  },
  contacto: {
    es: {
      eyebrow: 'Ven a vernos',
      title: 'Contacto',
      text: 'Av. de la Ciudad de Barcelona, 25 · 28007 Madrid (Metro Menéndez Pelayo / Pacífico · Atocha).',
      links: [
        { label: 'Contacto, horarios y cómo llegar', href: '/escuela/contacto' },
        { label: 'Conocer los 14 ciclos formativos', href: '/estudios' },
        { label: 'Instalaciones y talleres', href: '/escuela/instalaciones-y-talleres' },
        { label: 'Empresas y bolsa de empleo', href: '/empresas' },
      ],
    },
    en: {
      eyebrow: 'Visit us',
      title: 'Contact',
      text: 'Av. de la Ciudad de Barcelona, 25 · 28007 Madrid (Metro Menéndez Pelayo / Pacífico · Atocha).',
      links: [
        { label: 'Contact, hours and directions', href: '/escuela/contacto' },
        { label: 'Explore all 14 programmes', href: '/estudios' },
        { label: 'Facilities and workshops', href: '/escuela/instalaciones-y-talleres' },
        { label: 'Companies and job board', href: '/empresas' },
      ],
    },
  },
}

export function BloqueCierre({
  variante = 'acceso',
  eyebrowOverride,
  config,
  id = 'acceso',
  locale = 'es',
}: {
  variante?: CierreVariante
  eyebrowOverride?: string
  config?: AnyDoc | null
  id?: string
  locale?: Locale
}) {
  const effectiveVariant = (config?.variante as CierreVariante | undefined) || variante
  if (effectiveVariant === 'oculto') return null

  const preset = PRESETS[effectiveVariant]?.[locale] ?? PRESETS.acceso[locale]
  const title = config?.tituloPersonalizado || preset.title
  const text = config?.textoPersonalizado || preset.text
  const eyebrow = eyebrowOverride || preset.eyebrow

  const customLinks = Array.isArray(config?.enlaces) && config.enlaces.length > 0
    ? (config.enlaces as AnyDoc[]).map((lnk) => ({
        label: lnk.label || 'Ver más',
        href: resolveLinkField(lnk, locale),
      }))
    : preset.links.map((lnk) => ({
        label: lnk.label,
        href: localHref(lnk.href, locale),
      }))

  return (
    <section className="access" id={id} data-access aria-labelledby={`t-cierre-${id}`}>
      <h2 className="eyebrow rule" id={`t-cierre-${id}`} data-fade>
        {eyebrow}
      </h2>
      <p className="access-title" data-access-title>
        <span>
          <span>{title}</span>
        </span>
      </p>
      <div className="access-row">
        <p className="access-text" data-fade>
          {text}
        </p>
        <ul className="access-links" data-stagger>
          {customLinks.map((lnk, idx) => {
            const isExternal = /^(https?:|mailto:|tel:)/.test(lnk.href)
            return (
              <li key={`${lnk.href}-${idx}`}>
                {isExternal ? (
                  <a href={lnk.href} data-cursor-label={locale === 'en' ? 'Go' : 'Ir'}>
                    <span>{lnk.label}</span>
                    <i aria-hidden="true">
                      <Icon name={lnk.href.startsWith('http') ? 'i-arr-ne' : 'i-arr'} className="ic" />
                    </i>
                  </a>
                ) : (
                  <Link href={lnk.href} data-cursor-label={locale === 'en' ? 'Go' : 'Ir'}>
                    <span>{lnk.label}</span>
                    <i aria-hidden="true">
                      <Icon name="i-arr" className="ic" />
                    </i>
                  </Link>
                )}
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
