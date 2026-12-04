import type { Access, FieldAccess, Where } from 'payload'

export const ROLES = ['admin', 'secretaria', 'editor', 'area', 'alumno', 'integracion'] as const
export type Role = (typeof ROLES)[number]

type AuthUser = {
  id: number | string
  roles?: Role[] | null
  areas?: (number | string | { id: number | string })[] | null
}

const asUser = (user: unknown): AuthUser | null => (user ? (user as AuthUser) : null)

export const hasRole = (user: unknown, ...roles: Role[]): boolean =>
  Boolean(asUser(user)?.roles?.some((r) => roles.includes(r)))

export const userAreaIds = (user: unknown): (number | string)[] =>
  (asUser(user)?.areas ?? []).map((a) => (typeof a === 'object' ? a.id : a))

/* ---------- Collection access ---------- */

export const anyone: Access = () => true

export const authenticated: Access = ({ req: { user } }) => Boolean(user)

export const isAdmin: Access = ({ req: { user } }) => hasRole(user, 'admin')

export const roles =
  (...allowed: Role[]): Access =>
  ({ req: { user } }) =>
    hasRole(user, 'admin', ...allowed)

export const adminOrSelf: Access = ({ req: { user } }) => {
  if (!user) return false
  if (hasRole(user, 'admin')) return true
  return { id: { equals: user.id } }
}

/**
 * Scoped access:
 * - `full`: roles with unrestricted access (admin is always included)
 * - `areaField`: users with the `area` role only see documents whose areas overlap their own
 * - `ownerField`: users with the `alumno` (student) role only see their own documents
 */
export const scoped =
  (opts: { full: Role[]; areaField?: string; ownerField?: string }): Access =>
  ({ req: { user } }) => {
    if (!user) return false
    if (hasRole(user, 'admin', ...opts.full)) return true

    const or: Where[] = []
    if (opts.areaField && hasRole(user, 'area')) {
      const ids = userAreaIds(user)
      if (ids.length) or.push({ [opts.areaField]: { in: ids } })
    }
    if (opts.ownerField && hasRole(user, 'alumno')) {
      or.push({ [opts.ownerField]: { equals: user.id } })
    }
    return or.length ? { or } : false
  }

/* ---------- Field access ---------- */

export const isAdminField: FieldAccess = ({ req: { user } }) => hasRole(user, 'admin')

export const nobody: FieldAccess = () => false
