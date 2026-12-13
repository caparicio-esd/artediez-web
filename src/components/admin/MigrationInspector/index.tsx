'use client'

import { useFormFields } from '@payloadcms/ui'

/**
 * Sidebar banner rendered inside `origenMigracion` showing where a migrated document came from
 * in the WordPress export (`data/wp/`) and linking straight to the live legacy URL for comparison.
 */
export function MigrationInspector() {
  const wpSite = useFormFields(([fields]) => fields['origenMigracion.wpSite']?.value as string | undefined)
  const wpId = useFormFields(([fields]) => fields['origenMigracion.wpId']?.value as number | undefined)
  const wpOriginalUrl = useFormFields(
    ([fields]) => fields['origenMigracion.wpOriginalUrl']?.value as string | undefined,
  )
  const regla = useFormFields(
    ([fields]) => fields['origenMigracion.reglaAplicada']?.value as string | undefined,
  )

  if (!wpSite && !regla) return null

  const href = wpOriginalUrl
    ? wpOriginalUrl.startsWith('http')
      ? wpOriginalUrl
      : `https://artediez.es${wpOriginalUrl.startsWith('/') ? '' : '/'}${wpOriginalUrl}`
    : null

  return (
    <div
      style={{
        marginBottom: '10px',
        padding: '10px 12px',
        borderRadius: '4px',
        border: '1px solid var(--theme-elevation-200)',
        background: 'var(--theme-elevation-50)',
        fontSize: '12px',
        lineHeight: 1.45,
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
        <strong style={{ fontFamily: 'monospace' }}>
          {wpSite ? `WP:${wpSite}` : 'Origen'}
          {wpId ? ` #${wpId}` : ''}
        </strong>
        {href && (
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            style={{
              color: 'var(--theme-success-600, #2563eb)',
              textDecoration: 'underline',
              fontWeight: 600,
            }}
          >
            Ver original ↗
          </a>
        )}
      </div>
      {regla && (
        <div style={{ marginTop: '4px', color: 'var(--theme-elevation-650)', fontFamily: 'monospace' }}>
          {regla}
        </div>
      )}
    </div>
  )
}
