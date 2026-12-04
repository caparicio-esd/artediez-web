import type { Metadata } from 'next'
import { PT_Sans, PT_Sans_Narrow } from 'next/font/google'
import { notFound } from 'next/navigation'
import React from 'react'
import { LivePreviewListener, PreviewBanner } from '@/components/site/Preview'
import { isLocale, LOCALES, t } from '@/lib/i18n'
import { isDraft } from '@/lib/request'
import './styles.css'

const sans = PT_Sans({ subsets: ['latin'], weight: ['400', '700'], style: ['normal', 'italic'], variable: '--f-sans' })
const narrow = PT_Sans_Narrow({ subsets: ['latin'], weight: ['400', '700'], variable: '--f-narrow' })

/**
 * Both locales are prerendered; any other value 404s in RootLayout (the proxy only produces these).
 * Do not set dynamicParams = false here: it applies to every nested segment too, so all CMS
 * pages, posts and cycles not generated at build time would 404 in production.
 */
/**
 * The home pages are prerendered at build time, which reads the database. The Docker build has no
 * database (SKIP_PRERENDER=true): they are then rendered on the first visit and cached.
 */
export function generateStaticParams() {
  return process.env.SKIP_PRERENDER === 'true' ? [] : LOCALES.map((lang) => ({ lang }))
}

const META = {
  es: {
    name: 'Escuela de arte número diez',
    description: 'Centro público de enseñanzas de Artes Plásticas y Diseño en Madrid.',
  },
  en: {
    name: 'Escuela de Arte Número Diez',
    description: 'Public school of Plastic Arts and Design in Madrid.',
  },
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  const m = META[isLocale(lang) ? lang : 'es']
  return {
    title: { default: m.name, template: `%s | ${m.name}` },
    description: m.description,
  }
}

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const draft = await isDraft()
  const d = t(lang)

  return (
    <html lang={lang} className={`${sans.variable} ${narrow.variable}`}>
      <body>
        {draft && (
          <>
            <PreviewBanner text={d.previewBanner} exit={d.exitPreview} />
            <LivePreviewListener />
          </>
        )}
        {children}
      </body>
    </html>
  )
}
