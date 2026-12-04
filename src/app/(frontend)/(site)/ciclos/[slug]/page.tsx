import { notFound, permanentRedirect } from 'next/navigation'
import { getCicloBySlug } from '@/lib/queries'
import { cicloUrl } from '@/lib/urls'

/** Legacy draft URL → canonical /oferta-educativa/<area>/<ciclo>. */
export default async function LegacyCiclo({ params }: { params: Promise<{ slug: string }> }) {
  const ciclo = await getCicloBySlug((await params).slug)
  if (!ciclo) notFound()
  permanentRedirect(cicloUrl(ciclo))
}
