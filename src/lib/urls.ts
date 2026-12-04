import type { Blog, Ciclo, Media, Post } from '@/payload-types'

const TZ = 'Europe/Madrid'

const ymd = (iso: string) => {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone: TZ, year: 'numeric', month: '2-digit', day: '2-digit' })
    .formatToParts(new Date(iso))
    .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {})
  return { y: parts.year, m: parts.month, d: parts.day }
}

/** Main blog → /blog/slug · blogs with their own path (multisite) → /ruta/yyyy/mm/dd/slug, as in the current WordPress. */
export const postUrl = (post: Pick<Post, 'slug' | 'publishedAt' | 'createdAt' | 'blog'>) => {
  const blog = typeof post.blog === 'object' ? (post.blog as Blog) : null
  if (blog?.ruta) {
    const { y, m, d } = ymd(post.publishedAt ?? post.createdAt)
    return `/${blog.ruta}/${y}/${m}/${d}/${post.slug}`
  }
  return `/blog/${post.slug}`
}

export const cicloUrl = (ciclo: Pick<Ciclo, 'slug' | 'area'>) => {
  const area = typeof ciclo.area === 'object' ? ciclo.area.slug : null
  return area ? `/oferta-educativa/${area}/${ciclo.slug}` : `/oferta-educativa`
}

export const fechaCorta = (iso?: string | null) =>
  iso ? new Intl.DateTimeFormat('es-ES', { timeZone: TZ, day: '2-digit', month: '2-digit', year: 'numeric' }).format(new Date(iso)) : ''

/** URL of an image size, falling back to the original. */
export const imgSrc = (m: unknown, size?: 'thumbnail' | 'card' | 'hero') => {
  if (!m || typeof m !== 'object') return null
  const media = m as Media
  const url = (size && media.sizes?.[size]?.url) || media.url
  // Payload returns absolute URLs built from serverURL; make them relative so they
  // work on any port/domain even if NEXT_PUBLIC_SERVER_URL doesn't match.
  return url ? relUrl(url) : null
}

/**
 * Origins that are this site: the configured public URL and any localhost port. Links to them are
 * made relative; any other origin (a bucket or CDN set in S3_PUBLIC_URL, an external site) is kept.
 */
const OWN_ORIGIN = new RegExp(
  `^(?:https?://(?:localhost|127\\.0\\.0\\.1)(?::\\d+)?|${(process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000')
    .replace(/\/+$/, '')
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=/|$)`,
  'i',
)

/** Makes a link to this site relative (`http://host:port/api/...` → `/api/...`); other origins stay absolute. */
export const relUrl = (url?: string | null) => (url ? url.replace(OWN_ORIGIN, '') || '/' : '#')

/** Stable colour for cards with neither colour nor image (current site palette). */
const PALETA = ['#b59a01', '#e002d8', '#548dbf', '#39dd02', '#db021b', '#c05114', '#6b3fa0', '#0e9aa7']
export const colorFor = (id: number | string, color?: string | null) =>
  color || PALETA[Math.abs(String(id).split('').reduce((a, c) => a * 31 + c.charCodeAt(0), 7)) % PALETA.length]
