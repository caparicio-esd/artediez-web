import type { Media } from '@/payload-types'

const TZ = 'Europe/Madrid'

export const ymd = (iso?: string | null) => {
  if (!iso) return { y: '2026', m: '01', d: '01' }
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return { y: '2026', m: '01', d: '01' }
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: TZ,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
    .formatToParts(d)
    .reduce<Record<string, string>>((acc, p) => ({ ...acc, [p.type]: p.value }), {})
  return { y: parts.year, m: parts.month, d: parts.day }
}

/**
 * Canonical semantic URLs for the IA v1.5 / v4 report specification:
 * - Families group cycles in `/estudios` (no separate family pages): `/estudios?familia=<slug>`
 * - Cycles live directly under `/estudios/<ciclo>`
 * - Procedures live under `/acceso-y-tramites/<slug>`
 * - Bulletin board notices live under `/tablon/<slug>`
 * - Unified editorial stream lives under `/actualidad/<slug>`
 * - School history is a scroll section inside `/escuela#historia`
 */
export const familiaUrl = (familiaSlug: string) => `/estudios?familia=${familiaSlug}`

export const programaUrl = (doc: { slug: string }) => `/estudios/${doc.slug}`

export const tramiteUrl = (doc: { slug: string }) => `/acceso-y-tramites/${doc.slug}`

export const avisoUrl = (doc: { slug: string }) => `/tablon/${doc.slug}`

export const actualidadUrl = (doc: { slug: string }) => `/actualidad/${doc.slug}`

export const historiaUrl = (doc?: { slug?: string | null }) =>
  doc?.slug ? `/escuela#historia-${doc.slug}` : '/escuela#historia'

export const fechaCorta = (iso?: string | null) =>
  iso
    ? new Intl.DateTimeFormat('es-ES', {
        timeZone: TZ,
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      }).format(new Date(iso))
    : ''

export const imgSrc = (m: unknown, size?: 'thumbnail' | 'card' | 'hero') => {
  if (!m || typeof m !== 'object') return null
  const media = m as Media
  const url = (size && media.sizes?.[size]?.url) || media.url
  return url ? relUrl(url) : null
}

const OWN_ORIGIN = new RegExp(
  `^(?:https?://(?:localhost|127\\.0\\.0\\.1)(?::\\d+)?|${(
    process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
  )
    .replace(/\/+$/, '')
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})(?=/|$)`,
  'i',
)

export const relUrl = (url?: string | null) => (url ? url.replace(OWN_ORIGIN, '') || '/' : '#')
