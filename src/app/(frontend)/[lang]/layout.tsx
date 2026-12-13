import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import React from 'react'
import { Chrome } from '@/components/frontend/Chrome'
import { LivePreviewListener, PreviewBanner } from '@/components/Preview'
import { isLocale, t } from '@/lib/i18n'
import { isDraft } from '@/lib/request'
import './styles.css'

export const dynamic = 'force-dynamic'

const META = {
  es: {
    name: 'Artediez — Escuela de Arte nº 10 de Madrid',
    description:
      'Centro público de la Comunidad de Madrid donde se enseñan Artes Plásticas y Diseño desde 1907. Catorce ciclos formativos de grado superior en cinco familias.',
  },
  en: {
    name: 'Artediez — Madrid Public School of Art and Design no. 10',
    description:
      'Public higher art and design school in Madrid since 1907. Fourteen higher vocational degrees across five craft and design families.',
  },
}

export async function generateMetadata({ params }: LayoutProps<'/[lang]'>): Promise<Metadata> {
  const { lang } = await params
  const m = META[isLocale(lang) ? lang : 'es']
  return {
    title: { default: m.name, template: `%s | Artediez` },
    description: m.description,
  }
}

export default async function RootLayout({ children, params }: LayoutProps<'/[lang]'>) {
  const { lang } = await params
  if (!isLocale(lang)) notFound()
  const draft = await isDraft()
  const d = t(lang)

  return (
    <html lang={lang} suppressHydrationWarning>
      <head>
        <link
          rel="preload"
          href="/fonts/SpaceGrotesk-latin.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <link
          rel="preload"
          href="/fonts/Redaction-Italic.woff2"
          as="font"
          type="font/woff2"
          crossOrigin="anonymous"
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){var r=document.documentElement;if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){r.classList.add('js-anim');setTimeout(function(){if(!window.__animReady)r.classList.remove('js-anim');},5000);}})();`,
          }}
        />
      </head>
      <body>
        {draft && (
          <>
            <PreviewBanner text={d.previewBanner} exit={d.exitPreview} />
            <LivePreviewListener />
          </>
        )}
        <Chrome locale={lang}>{children}</Chrome>
      </body>
    </html>
  )
}
