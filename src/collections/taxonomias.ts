import type { CollectionConfig } from 'payload'
import { authenticated, roles } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidateCollection } from '@/hooks/revalidate'

const taxonomyAccess = {
  read: authenticated,
  create: roles('editor'),
  update: roles('editor'),
  delete: roles('editor'),
}

export const Areas: CollectionConfig = {
  slug: 'areas',
  labels: { singular: 'Área', plural: 'Áreas' },
  admin: { group: 'Taxonomías', useAsTitle: 'nombre', defaultColumns: ['nombre', 'slug', 'color'] },
  access: { ...taxonomyAccess, create: roles(), delete: roles() }, // only admins create/delete areas
  hooks: revalidateCollection('areas'),
  fields: [
    { name: 'nombre', type: 'text', required: true, localized: true },
    slugField('nombre'),
    { name: 'color', type: 'text', admin: { description: 'Color hex para el front, p. ej. #E4572E' } },
    { name: 'imagen', type: 'upload', relationTo: 'media' },
    { name: 'ciclos', type: 'join', collection: 'ciclos', on: 'area' },
  ],
}

export const Categorias: CollectionConfig = {
  slug: 'categorias',
  labels: { singular: 'Categoría', plural: 'Categorías' },
  admin: { group: 'Taxonomías', useAsTitle: 'nombre', defaultColumns: ['nombre', 'slug', 'updatedAt'] },
  access: taxonomyAccess,
  fields: [{ name: 'nombre', type: 'text', required: true, localized: true }, slugField('nombre')],
}

export const Blogs: CollectionConfig = {
  slug: 'blogs',
  labels: { singular: 'Blog', plural: 'Blogs' },
  admin: { group: 'Taxonomías', useAsTitle: 'nombre', defaultColumns: ['nombre', 'slug', 'ruta', 'area'] },
  access: taxonomyAccess,
  fields: [
    { name: 'nombre', type: 'text', required: true, localized: true },
    slugField('nombre'),
    { name: 'descripcion', label: 'Subtítulo', type: 'textarea', localized: true },
    {
      name: 'ruta',
      type: 'text',
      admin: {
        description:
          'Prefijo de URL del blog (p. ej. «international» → /international/2026/11/25/slug). Vacío = /blog/slug.',
      },
    },
    { name: 'acerca', label: 'Texto de la barra lateral', type: 'textarea', localized: true },
    {
      name: 'menu',
      label: 'Menú lateral',
      type: 'array',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true, localized: true },
            { name: 'url', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'area',
      type: 'relationship',
      relationTo: 'areas',
      admin: { description: 'Opcional: Internacional y Alumnos no tienen área.' },
    },
  ],
}

export const CursosAcademicos: CollectionConfig = {
  slug: 'cursos-academicos',
  labels: { singular: 'Curso académico', plural: 'Cursos académicos' },
  admin: { group: 'Taxonomías', useAsTitle: 'nombre', defaultColumns: ['nombre', 'inicio', 'fin'] },
  access: { ...taxonomyAccess, create: roles('secretaria'), update: roles('secretaria') },
  fields: [
    { name: 'nombre', type: 'text', required: true, unique: true, admin: { description: 'Formato 2026-27' } },
    {
      type: 'row',
      fields: [
        { name: 'inicio', type: 'date', required: true },
        { name: 'fin', type: 'date', required: true },
      ],
    },
  ],
}
