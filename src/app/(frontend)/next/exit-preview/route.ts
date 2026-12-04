import { draftMode } from 'next/headers'

/**
 * Leaves draft mode and returns to the same page, now showing published content.
 * POST (from the preview banner form): it changes state, so it is not a GET.
 */
export async function POST(request: Request) {
  ;(await draftMode()).disable()
  const form = await request.formData().catch(() => null)
  const back = String(form?.get('path') ?? '/')
  // Only same-site paths: "/x" but not "//evil.com".
  const path = back.startsWith('/') && !back.startsWith('//') ? back : '/'
  return new Response(null, { status: 303, headers: { Location: path } })
}
