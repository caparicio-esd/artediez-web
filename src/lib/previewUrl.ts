/**
 * URL the admin opens to preview a document (the "Preview" button and the Live Preview iframe).
 * It points at /next/preview, which checks the editor's session, turns on Next draft mode and
 * redirects to the document's public page. Relative, so it works on any host and port.
 */
export const previewUrl = (target: { collection: string; id: unknown } | { global: string }, locale?: string) => {
  const q = new URLSearchParams(
    'global' in target ? { global: target.global } : { collection: target.collection, id: String(target.id ?? '') },
  )
  if (locale) q.set('locale', locale)
  return `/next/preview?${q}`
}

/** Collections and globals that have a public page to preview. */
export const PREVIEW_COLLECTIONS = ['posts', 'pages', 'ciclos', 'proyectos', 'tramites']
export const PREVIEW_GLOBALS = ['portada']
