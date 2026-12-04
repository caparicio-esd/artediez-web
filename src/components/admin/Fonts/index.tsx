'use client'

import { Bricolage_Grotesque, Inter } from 'next/font/google'
import type { ReactNode } from 'react'

// next/font downloads the fonts at build time and serves them from our own domain (no runtime requests to Google).
const body = Inter({ subsets: ['latin'], display: 'swap' })
const display = Bricolage_Grotesque({
  subsets: ['latin'],
  display: 'swap',
  weight: ['500', '600', '700', '800'],
})

const css = `:root{--font-body:${body.style.fontFamily},-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;--font-display:${display.style.fontFamily},var(--font-body);}`

/** Admin provider: exposes the brand typefaces as global CSS variables. */
export function Fonts({ children }: { children: ReactNode }) {
  return (
    <>
      <style dangerouslySetInnerHTML={{ __html: css }} />
      {children}
    </>
  )
}
