import type { GlobalConfig } from 'payload'
import { authenticated, roles } from '@/access'
import { linkFields } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidate'

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Cabecera / menú',
  admin: { group: 'Sistema' },
  access: { read: authenticated, update: roles('editor') },
  hooks: { afterChange: [revalidateGlobal('header')] },
  fields: [
    {
      name: 'nav',
      label: 'Menú principal',
      type: 'array',
      fields: [
        ...linkFields,
        { name: 'children', label: 'Submenú', type: 'array', fields: linkFields },
      ],
    },
  ],
}

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Pie de página',
  admin: { group: 'Sistema' },
  access: { read: authenticated, update: roles('editor') },
  hooks: { afterChange: [revalidateGlobal('footer')] },
  fields: [
    { name: 'direccion', type: 'textarea' },
    { name: 'telefonos', type: 'array', fields: [{ name: 'numero', type: 'text', required: true }] },
    { name: 'horario', type: 'text', localized: true },
    {
      name: 'redes',
      type: 'array',
      fields: [
        { name: 'red', type: 'select', options: ['instagram', 'youtube', 'facebook', 'linkedin', 'x'], required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'columnas',
      type: 'array',
      fields: [
        { name: 'titulo', type: 'text', localized: true },
        { name: 'enlaces', type: 'array', fields: linkFields },
      ],
    },
  ],
}

export const Ajustes: GlobalConfig = {
  slug: 'ajustes',
  label: 'Ajustes generales',
  admin: { group: 'Sistema' },
  access: { read: authenticated, update: roles('secretaria') },
  hooks: { afterChange: [revalidateGlobal('ajustes')] },
  fields: [
    {
      name: 'cursoVigente',
      type: 'relationship',
      relationTo: 'cursos-academicos',
      admin: { description: 'Lo usan los listados de documentos y horarios "del curso vigente".' },
    },
    { name: 'horarioSecretaria', type: 'text', localized: true },
    {
      name: 'emails',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'secretaria', type: 'email' },
            { name: 'jefatura', type: 'email' },
            { name: 'erasmus', type: 'email' },
          ],
        },
      ],
    },
    {
      name: 'aviso',
      label: 'Aviso global',
      type: 'group',
      fields: [
        { name: 'activo', type: 'checkbox' },
        { name: 'texto', type: 'text', localized: true },
        { name: 'url', type: 'text' },
      ],
    },
  ],
}

export const Portada: GlobalConfig = {
  slug: 'portada',
  label: 'Portada',
  admin: { group: 'Contenido' },
  access: { read: authenticated, update: roles('editor') },
  hooks: { afterChange: [revalidateGlobal('portada')] },
  fields: [
    {
      name: 'slides',
      label: 'Carrusel',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: { description: 'Imágenes panorámicas del carrusel superior.' },
    },
    {
      name: 'intro',
      label: 'Columnas de presentación',
      type: 'array',
      maxRows: 3,
      fields: [{ name: 'contenido', type: 'richText', localized: true }],
    },
    {
      name: 'destacadas',
      label: 'Noticias destacadas',
      type: 'relationship',
      relationTo: 'posts',
      hasMany: true,
      maxRows: 9,
      admin: { description: 'Vacío = las 6 últimas del blog general.' },
    },
    {
      name: 'cabeceras',
      label: 'Imágenes de cabecera de las páginas interiores',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      admin: { description: 'Se usa una al azar si la página no tiene imagen propia.' },
    },
  ],
}
