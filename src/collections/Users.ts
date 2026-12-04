import type { CollectionConfig } from 'payload'
import { adminOrSelf, isAdmin, isAdminField, ROLES } from '@/access'

export const Users: CollectionConfig = {
  slug: 'users',
  labels: { singular: 'Usuario', plural: 'Usuarios' },
  admin: {
    group: 'Sistema',
    useAsTitle: 'email',
    defaultColumns: ['email', 'nombre', 'roles', 'areas'],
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
    // The first user in the system ("create first user" screen) becomes admin.
    beforeChange: [
      async ({ operation, data, req }) => {
        if (operation !== 'create') return data
        const { totalDocs } = await req.payload.count({ collection: 'users', req })
        if (totalDocs === 0) data.roles = ['admin']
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
      options: ROLES.map((r) => ({ label: r, value: r })),
      saveToJWT: true,
      access: { create: isAdminField, update: isAdminField },
    },
    {
      name: 'areas',
      type: 'relationship',
      relationTo: 'areas',
      hasMany: true,
      saveToJWT: true,
      admin: {
        condition: (data) => Array.isArray(data?.roles) && data.roles.includes('area'),
        description: 'Áreas que puede editar un usuario con rol "area".',
      },
      access: { create: isAdminField, update: isAdminField },
    },
  ],
}
