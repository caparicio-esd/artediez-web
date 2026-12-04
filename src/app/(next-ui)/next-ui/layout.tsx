import type { Metadata } from 'next'
import './next-ui.css'

/**
 * /next-ui: an alternative front end over the same data and the same paths as the public site,
 * built to validate the information architecture: every field the database has, and every
 * relation between documents. Its own root layout, so none of the public site's styles leak in.
 */
export const metadata: Metadata = {
  title: { default: 'artediez · explorador', template: '%s · explorador' },
  robots: { index: false, follow: false },
}

export default function NextUiLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  )
}
