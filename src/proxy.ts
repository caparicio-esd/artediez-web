import { NextResponse, type NextRequest } from 'next/server'

/**
 * Locale routing for the public site. Every front-end route lives under `app/(frontend)/[lang]`:
 *   /en, /en/…   → served as is (English)
 *   /es, /es/…   → 308 to the unprefixed URL (Spanish is the canonical root)
 *   anything else → rewritten internally to /es/… (the browser URL does not change)
 * The matcher keeps `/admin`, `/api`, `/next-ui`, `/documentos` (canonical PDF aliases),
 * `/next/` preview routes, Next internals and static files out.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/en' || pathname.startsWith('/en/')) return NextResponse.next()

  if (pathname === '/es' || pathname.startsWith('/es/')) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(url, 308)
  }

  const url = request.nextUrl.clone()
  url.pathname = `/es${pathname === '/' ? '' : pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  matcher: ['/((?!(?:admin|api|next-ui|documentos)(?:/|$)|next/|_next/|.*\\.\\w+$).*)'],
}
