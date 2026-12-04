import { PT_Sans, PT_Sans_Narrow } from 'next/font/google'
import React from 'react'
import './styles.css'

const sans = PT_Sans({ subsets: ['latin'], weight: ['400', '700'], style: ['normal', 'italic'], variable: '--f-sans' })
const narrow = PT_Sans_Narrow({ subsets: ['latin'], weight: ['400', '700'], variable: '--f-narrow' })

export const metadata = {
  title: { default: 'Escuela de arte número diez', template: '%s | Escuela de arte número diez' },
  description: 'Centro público de enseñanzas de Artes Plásticas y Diseño en Madrid.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className={`${sans.variable} ${narrow.variable}`}>
      <body>{children}</body>
    </html>
  )
}
