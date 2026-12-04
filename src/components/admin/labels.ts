/** Human-readable Spanish labels for CMS roles. */
const ROLE_LABELS: Record<string, string> = {
  admin: 'Administrador',
  editor: 'Editor',
  secretaria: 'Secretaría',
  area: 'Resp. de área',
  alumno: 'Alumnado',
  integracion: 'Integración',
}

export const formatRole = (role: string): string => ROLE_LABELS[role] ?? role
