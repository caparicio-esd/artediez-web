'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { localePath, stripLocale, type Locale } from '@/lib/i18n'

/** Link to the same page in the other language. */
export function LangSwitch({ current, label, title }: { current: Locale; label: string; title: string }) {
  const path = stripLocale(usePathname() || '/')
  const other: Locale = current === 'es' ? 'en' : 'es'
  return (
    <Link href={localePath(path, other)} hrefLang={other} lang={other} title={title}>
      {label}
    </Link>
  )
}
