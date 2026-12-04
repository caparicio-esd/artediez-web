import type { CollectionConfig } from 'payload'
import { anyone, isAdmin, roles } from '@/access'
import { verifyTurnstile } from '@/hooks/turnstile'

const TIPOS_DOCUMENTO = [
  'institucional',
  'normativa',
  'formulario',
  'horario',
  'calendario',
  'plan-estudios',
  'folleto',
  'protocolo',
] as const

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagen', plural: 'Imágenes' },
  admin: { group: 'Medios', defaultColumns: ['filename', 'alt', 'updatedAt'] },
  access: {
    read: anyone, // public files (served by the site)
    create: roles('editor', 'secretaria', 'area', 'alumno'),
    update: roles('editor', 'secretaria', 'area'),
    delete: roles('editor'),
  },
  upload: {
    staticDir: 'uploads/media',
    mimeTypes: ['image/*'],
    imageSizes: [
      { name: 'thumbnail', width: 400, height: 300, position: 'centre' },
      { name: 'card', width: 768, height: 512, position: 'centre' },
      { name: 'hero', width: 1920 },
    ],
    adminThumbnail: 'thumbnail',
  },
  fields: [
    {
      name: 'alt',
      label: 'Texto alternativo',
      type: 'text',
      required: true,
      localized: true,
      admin: { description: 'Obligatorio por accesibilidad: describe la imagen.' },
    },
  ],
}

export const Documentos: CollectionConfig = {
  slug: 'documentos',
  labels: { singular: 'Documento', plural: 'Documentos' },
  admin: { group: 'Medios', useAsTitle: 'titulo', defaultColumns: ['titulo', 'tipo', 'curso', 'updatedAt'] },
  access: {
    read: anyone,
    create: roles('editor', 'secretaria', 'area'),
    update: roles('editor', 'secretaria', 'area'),
    delete: roles('editor', 'secretaria'),
  },
  upload: { staticDir: 'uploads/documentos', mimeTypes: ['application/pdf'] },
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    {
      type: 'row',
      fields: [
        { name: 'tipo', type: 'select', required: true, options: [...TIPOS_DOCUMENTO] },
        { name: 'curso', type: 'relationship', relationTo: 'cursos-academicos' },
      ],
    },
    { name: 'descripcion', type: 'textarea', localized: true },
  ],
}

/** Job board applications: public submission with a PDF CV; only the registrar's office/admin can see them. */
export const Candidaturas: CollectionConfig = {
  slug: 'candidaturas',
  labels: { singular: 'Candidatura', plural: 'Candidaturas' },
  admin: { group: 'Formularios', useAsTitle: 'nombre', defaultColumns: ['nombre', 'email', 'ciclo', 'createdAt'] },
  access: {
    create: anyone,
    read: roles('secretaria'), // also protects the PDF download
    update: isAdmin,
    delete: isAdmin,
  },
  upload: { staticDir: 'uploads/candidaturas', mimeTypes: ['application/pdf'] },
  hooks: { beforeChange: [verifyTurnstile] },
  fields: [
    { name: 'nombre', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'telefono', type: 'text' },
    { name: 'ciclo', type: 'relationship', relationTo: 'ciclos' },
    { name: 'mensaje', type: 'textarea', maxLength: 2000 },
    {
      name: 'consentimiento',
      label: 'Acepto la política de privacidad',
      type: 'checkbox',
      required: true,
      validate: (v: boolean | null | undefined) => v === true || 'Es necesario aceptar la política de privacidad.',
    },
  ],
}

/** Newsletter subscribers. The Listmonk integration will be added in an afterChange hook. */
export const Suscriptores: CollectionConfig = {
  slug: 'suscriptores',
  labels: { singular: 'Suscriptor', plural: 'Suscriptores' },
  admin: { group: 'Formularios', useAsTitle: 'email', defaultColumns: ['email', 'nombre', 'estado', 'createdAt'] },
  access: { create: anyone, read: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: { beforeChange: [verifyTurnstile] },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'nombre', type: 'text' },
    {
      name: 'consentimiento',
      type: 'checkbox',
      required: true,
      validate: (v: boolean | null | undefined) => v === true || 'Es necesario aceptar la política de privacidad.',
    },
    {
      name: 'estado',
      type: 'select',
      defaultValue: 'pendiente',
      options: ['pendiente', 'confirmado', 'baja'],
      access: { create: () => false, update: ({ req }) => Boolean(req.user) },
      admin: { position: 'sidebar' },
    },
  ],
}
