import type { Metadata } from 'next'
import { LivePreviewListener, PreviewBanner } from '@/components/Preview'
import { t } from '@/lib/i18n'
import { isDraft } from '@/lib/request'
import './next-ui.css'

/**
 * `/next-ui`: alternative front end over the v2 data model and canonical paths, built to validate
 * the information architecture (every field, translation state, and bidirectional relation).
 */
export const metadata: Metadata = {
  title: { default: 'artediez · explorador', template: '%s · explorador' },
  robots: { index: false, follow: false },
}

export default async function NextUiLayout({ children }: { children: React.ReactNode }) {
  const draft = await isDraft()
  const d = t('es')

  return (
    <html lang="es">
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
