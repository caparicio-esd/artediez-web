import type { Field } from 'payload'
import { hasRole } from '@/access'

/**
 * Read-only migration provenance metadata attached to collections populated by `wp:load`.
 * Visible in the right sidebar for admins/editors, with a custom inspector link to the
 * original WordPress URL so content mapping can be verified side by side.
 */
export const origenMigracionField = (): Field => ({
  name: 'origenMigracion',
  label: 'Trazabilidad WP',
  type: 'group',
  access: {
    update: ({ req: { user } }) => hasRole(user, 'admin'),
  },
  admin: {
    position: 'sidebar',
    condition: (data) => Boolean(data?.origenMigracion?.sourceKey),
    components: {
      beforeInput: ['/components/admin/MigrationInspector#MigrationInspector'],
    },
  },
  fields: [
    {
      name: 'sourceKey',
      label: 'Clave origen',
      type: 'text',
      index: true,
      admin: { readOnly: true },
    },
    {
      type: 'row',
      fields: [
        { name: 'wpSite', label: 'Sitio WP', type: 'text', admin: { readOnly: true, width: '50%' } },
        { name: 'wpId', label: 'ID WP', type: 'number', admin: { readOnly: true, width: '50%' } },
      ],
    },
    {
      name: 'wpOriginalUrl',
      label: 'URL original',
      type: 'text',
      admin: { readOnly: true },
    },
    {
      name: 'reglaAplicada',
      label: 'Regla determinista',
      type: 'text',
      admin: { readOnly: true },
    },
  ],
})
