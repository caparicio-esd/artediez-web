import type { Access, FieldAccess, Where } from 'payload'

export const ROLES = [
  'admin',
  'jefatura',
  'secretaria',
  'editor',
  'jefe-departamento',
  'docente',
  'integracion',
] as const

export type Role = (typeof ROLES)[number]

type IdRef = number | string | { id: number | string }

type AuthUser = {
  id: number | string
  roles?: Role[] | null
  departamentos?: IdRef[] | null
  familias?: IdRef[] | null
  perfilPersonal?: IdRef | null
}

const asUser = (user: unknown): AuthUser | null => (user ? (user as AuthUser) : null)
const refId = (v: IdRef | null | undefined): number | string | null =>
  v === null || v === undefined ? null : typeof v === 'object' ? v.id : v

export const hasRole = (user: unknown, ...allowed: Role[]): boolean =>
  Boolean(asUser(user)?.roles?.some((r) => allowed.includes(r)))

export const userDepartamentoIds = (user: unknown): (number | string)[] =>
  (asUser(user)?.departamentos ?? []).map(refId).filter((x): x is number | string => x !== null)

export const userFamiliaIds = (user: unknown): (number | string)[] =>
  (asUser(user)?.familias ?? []).map(refId).filter((x): x is number | string => x !== null)

export const userPersonalId = (user: unknown): number | string | null =>
  refId(asUser(user)?.perfilPersonal)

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
 * Scoped access across organizational units and personal teaching assignments:
 * - `full`: roles with unrestricted access (`admin` is always included)
 * - `departamentoField`: `jefe-departamento` matches documents belonging to their departments
 * - `familiaField`: `jefe-departamento` matches documents belonging to their linked families
 * - `docenteField`: `docente` matches documents referencing their `personal` profile ID
 */
export const scoped =
  (opts: {
    full: Role[]
    departamentoField?: string
    familiaField?: string
    docenteField?: string
  }): Access =>
  ({ req: { user } }) => {
    if (!user) return false
    if (hasRole(user, 'admin', ...opts.full)) return true

    const or: Where[] = []
    if (hasRole(user, 'jefe-departamento')) {
      if (opts.departamentoField) {
        const deptIds = userDepartamentoIds(user)
        if (deptIds.length) or.push({ [opts.departamentoField]: { in: deptIds } })
      }
      if (opts.familiaField) {
        const famIds = userFamiliaIds(user)
        if (famIds.length) or.push({ [opts.familiaField]: { in: famIds } })
      }
    }
    if (opts.docenteField && hasRole(user, 'docente')) {
      const pid = userPersonalId(user)
      if (pid !== null) or.push({ [opts.docenteField]: { equals: pid } })
    }
    return or.length ? { or } : false
  }

/* ---------- Field access ---------- */

export const isAdminField: FieldAccess = ({ req: { user } }) => hasRole(user, 'admin')

export const rolesField =
  (...allowed: Role[]): FieldAccess =>
  ({ req: { user } }) =>
    hasRole(user, 'admin', ...allowed)

export const nobody: FieldAccess = () => false
