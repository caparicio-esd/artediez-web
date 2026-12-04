import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload } from 'payload'
import { DEFAULT_LOCALE, isLocale, localePath } from '@/lib/i18n'
import { cicloUrl, postUrl } from '@/lib/urls'

/**
 * Entry point for the admin's "Preview" button and Live Preview iframe:
 *   /next/preview?collection=posts&id=12&locale=en   or   /next/preview?global=portada&locale=es
 *
 * Only a logged-in admin user may enable draft mode (checked with the Payload session cookie,
 * so no shared secret is needed). The target path is computed from the document itself, never
 * taken from the query string, which rules out open redirects.
 */
const PREVIEWABLE = ['posts', 'pages', 'ciclos', 'proyectos', 'tramites'] as const
type Previewable = (typeof PREVIEWABLE)[number]

export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) return new Response('Inicia sesión en el panel para ver la vista previa.', { status: 401 })

  const params = new URL(request.url).searchParams
  const locale = isLocale(params.get('locale')) ? (params.get('locale') as 'es' | 'en') : DEFAULT_LOCALE
  const collection = params.get('collection')
  const id = params.get('id')

  let path = '/'
  if (collection && id) {
    if (!PREVIEWABLE.includes(collection as Previewable)) return new Response('Colección sin vista previa.', { status: 400 })
    const doc = await payload
      .findByID({ collection: collection as Previewable, id, draft: true, depth: 1, locale, user, overrideAccess: false })
      .catch(() => null)
    if (!doc) return new Response('Documento no encontrado.', { status: 404 })
    path = docPath(collection as Previewable, doc as never)
  }

  ;(await draftMode()).enable()
  redirect(localePath(path, locale))
}

/** Canonical public path of a document (mirrors the front-end routes). */
function docPath(collection: Previewable, doc: Record<string, unknown> & { slug?: string | null }): string {
  switch (collection) {
    case 'posts':
      return postUrl(doc as never)
    case 'ciclos':
      return cicloUrl(doc as never)
    case 'proyectos':
      return `/proyectos/${doc.slug}`
    case 'tramites':
      return `/la-escuela-de-arte-numero-diez/secretaria/${doc.slug}`
    case 'pages': {
      const crumbs = doc.breadcrumbs as { url?: string | null }[] | undefined
      return crumbs?.at(-1)?.url || `/${doc.slug ?? ''}`
    }
  }
}
