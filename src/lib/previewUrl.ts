export const previewUrl = (
  target: { collection: string; id: unknown } | { global: string },
  locale?: string,
) => {
  const q = new URLSearchParams(
    'global' in target
      ? { global: target.global }
      : { collection: target.collection, id: String(target.id ?? '') },
  )
  if (locale) q.set('locale', locale)
  return `/next/preview?${q}`
}

/** Collections and globals with a previewable view in the Information Architecture explorer (`/next-ui`). */
export const PREVIEW_COLLECTIONS = [
  'programas-reglados',
  'modulos',
  'guias-docentes',
  'cursos-cortos',
  'grupos-horarios',
  'personal',
  'espacios',
  'tramites',
  'avisos',
  'actualidad',
  'publicaciones',
  'proyectos',
  'pages',
  'capitulos-historia',
]

export const PREVIEW_GLOBALS = ['portada', 'escuela']
