import config from '@payload-config'
import { draftMode } from 'next/headers'
import { redirect } from 'next/navigation'
import { getPayload, type CollectionSlug } from 'payload'
import { DEFAULT_LOCALE, isLocale } from '@/lib/i18n'
import { PREVIEW_COLLECTIONS } from '@/lib/previewUrl'
import { urlOf } from '@/lib/next-ui/data'

/**
 * Preview route invoked by Payload Admin's "Preview" button and Live Preview pane.
 * Verifies the user's admin session, turns on Next.js draft mode, and redirects to the
 * canonical document view inside `/next-ui` so the Information Architecture can be inspected live.
 */
export async function GET(request: Request) {
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })
  if (!user) {
    return new Response('Inicia sesión en el panel para ver la vista previa.', { status: 401 })
  }

  const params = new URL(request.url).searchParams
  const locale = isLocale(params.get('locale')) ? (params.get('locale') as 'es' | 'en') : DEFAULT_LOCALE
  const collection = params.get('collection')
  const id = params.get('id')

  let targetPath = '/'
  if (collection && id) {
    if (!PREVIEW_COLLECTIONS.includes(collection)) {
      return new Response('Colección sin vista previa.', { status: 400 })
    }
    const doc = await payload
      .findByID({
        collection: collection as CollectionSlug,
        id,
        draft: true,
        depth: 1,
        locale,
        user,
        overrideAccess: false,
      })
      .catch(() => null)
    if (!doc) return new Response('Documento no encontrado.', { status: 404 })
    targetPath = urlOf(collection, doc as never)
  }

  ;(await draftMode()).enable()
  const prefix = `/next-ui${locale === 'en' ? '/en' : ''}`
  redirect(`${prefix}${targetPath === '/' ? '' : targetPath}`)
}
