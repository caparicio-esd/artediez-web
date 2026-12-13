/** Human-readable Spanish labels for CMS roles. */
export const ROLE_LABELS: Record<string, string> = {
  admin: 'Administración',
  jefatura: 'Jefatura de Estudios / Dirección',
  secretaria: 'Secretaría',
  editor: 'Comunicación y Cultura',
  'jefe-departamento': 'Jefatura de Departamento',
  docente: 'Docente',
  integracion: 'Integración API',
}

export const formatRole = (role: string): string => ROLE_LABELS[role] ?? role
