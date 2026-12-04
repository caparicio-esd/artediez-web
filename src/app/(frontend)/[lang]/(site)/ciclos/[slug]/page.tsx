import { notFound, permanentRedirect } from 'next/navigation'
import { getCicloBySlug } from '@/lib/queries'
import { cicloUrl } from '@/lib/urls'
import { localePath } from '@/lib/i18n'
import { getLocale } from '@/lib/request'

/** Legacy draft URL → canonical /oferta-educativa/<area>/<ciclo>. */
export default async function LegacyCiclo({ params }: { params: Promise<{ slug: string }> }) {
  const ciclo = await getCicloBySlug((await params).slug)
  if (!ciclo) notFound()
  permanentRedirect(localePath(cicloUrl(ciclo), await getLocale()))
}
