import NextLink from 'next/link'
import type { ComponentProps } from 'react'
import { localePath } from '@/lib/i18n'
import { getLocale } from '@/lib/request'

/**
 * `next/link` for the public site: internal paths get the current locale prefix
 * (`/blog` → `/en/blog` on the English site). Server component; use it instead of `next/link`.
 */
export async function Link({ href, ...props }: ComponentProps<typeof NextLink>) {
  const locale = await getLocale()
  return <NextLink href={typeof href === 'string' ? localePath(href, locale) : href} {...props} />
}
