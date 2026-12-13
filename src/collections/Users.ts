import type { CollectionConfig } from 'payload'
import { adminOrSelf, isAdmin, isAdminField, ROLES } from '@/access'
import { ROLE_LABELS } from '@/components/admin/labels'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuario', plural: 'Usuarios' },
  admin: {
    group: '7. Taxonomías y Sistema',
    useAsTitle: 'email',
    defaultColumns: ['email', 'nombre', 'roles', 'departamentos', 'perfilPersonal'],
  },
  auth: {
    tokenExpiration: 60 * 60 * 8, // 8 h
    maxLoginAttempts: 5,
    lockTime: 15 * 60 * 1000, // 15 min
    useAPIKey: true, // integrations: Authorization: users API-Key <key>
    cookies: { sameSite: 'Lax', secure: process.env.NODE_ENV === 'production' },
  },
  access: {
    create: isAdmin,
    read: adminOrSelf,
    update: adminOrSelf,
    delete: isAdmin,
    unlock: isAdmin,
  },
  hooks: {
    beforeChange: [
      async ({ operation, data, req }) => {
        if (operation === 'create') {
          const { totalDocs } = await req.payload.count({ collection: 'users', req })
          if (totalDocs === 0) data.roles = ['admin']
        }
        // Sync denormalized `familias` from assigned `departamentos` so JWT-scoped checks stay fast.
        if (Array.isArray(data.departamentos) && data.departamentos.length > 0) {
          const deptIds = data.departamentos.map((d: unknown) =>
            typeof d === 'object' && d ? (d as { id: number }).id : d,
          )
          const { docs } = await req.payload.find({
            collection: 'departamentos',
            where: { id: { in: deptIds } },
            depth: 0,
            limit: 50,
            req,
          })
          const famIds = [
            ...new Set(
              docs
                .map((d) =>
                  typeof d.familiaVinculada === 'object' && d.familiaVinculada
                    ? d.familiaVinculada.id
                    : d.familiaVinculada,
                )
                .filter(Boolean),
            ),
          ]
          data.familias = famIds
        } else if (data.departamentos !== undefined) {
          data.familias = []
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'nombre', type: 'text' },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      required: true,
      defaultValue: ['editor'],
      options: ROLES.map((r) => ({ label: ROLE_LABELS[r] ?? r, value: r })),
      saveToJWT: true,
      access: { create: isAdminField, update: isAdminField },
    },
    {
      name: 'departamentos',
      label: 'Departamentos asignados',
      type: 'relationship',
      relationTo: 'departamentos',
      hasMany: true,
      saveToJWT: true,
      admin: {
        condition: (data) =>
          Array.isArray(data?.roles) &&
          (data.roles.includes('jefe-departamento') || data.roles.includes('docente')),
        description: 'Departamentos sobre los que opera una Jefatura de Departamento.',
      },
      access: { create: isAdminField, update: isAdminField },
    },
    {
      name: 'familias',
      label: 'Familias vinculadas (automático)',
      type: 'relationship',
      relationTo: 'familias',
      hasMany: true,
      saveToJWT: true,
      admin: {
        readOnly: true,
        position: 'sidebar',
        condition: (data) => Array.isArray(data?.roles) && data.roles.includes('jefe-departamento'),
        description: 'Derivado automáticamente de los departamentos asignados.',
      },
      access: { create: isAdminField, update: isAdminField },
    },
    {
      name: 'perfilPersonal',
      label: 'Ficha de Personal (Claustro)',
      type: 'relationship',
      relationTo: 'personal',
      saveToJWT: true,
      admin: {
        description:
          'Vincula esta cuenta con su ficha en el Claustro para que un docente edite sus propias guías y perfil.',
      },
      access: { create: isAdminField, update: isAdminField },
    },
  ],
}
