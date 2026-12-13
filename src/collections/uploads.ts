import type { Access, CollectionConfig, Where } from 'payload'
import { anyone, hasRole, isAdmin, roles } from '@/access'
import { origenMigracionField } from '@/fields/migracion'
import { verifyTurnstile } from '@/hooks/turnstile'

export const TIPOS_DOCUMENTO = [
  { label: 'Institucional del centro (PEC, PGA, RRI, Memoria…)', value: 'institucional-centro' },
  { label: 'Normativa oficial (BOE, BOCM, Órdenes, Decretos)', value: 'normativa-oficial' },
  { label: 'Impreso / Solicitud de Secretaría', value: 'impreso-secretaria' },
  { label: 'Guía docente de módulo', value: 'guia-docente' },
  { label: 'Guía / Normativa de Proyecto Final (PFC)', value: 'guia-pfc' },
  { label: 'Horario de grupo', value: 'horario' },
  { label: 'Calendario académico / evaluaciones', value: 'calendario' },
  { label: 'Resolución / Listado de convocatoria', value: 'resolucion-listado' },
  { label: 'Folleto informativo', value: 'folleto' },
  { label: 'Publicación / Catálogo / Revista', value: 'publicacion' },
] as const

/**
 * Public read access for `documentos` with RGPD Bulletin Board enforcement:
 * - Staff (`secretaria`, `jefatura`, `admin`) can always inspect archived documents.
 * - Anonymous visitors can read public documents UNLESS `esTablonRgpd` is enabled AND
 *   `caducaPublicacionAt` is in the past (automatic unpublishing after statutory exposure period).
 */
const readDocumentosAccess: Access = ({ req: { user } }) => {
  if (hasRole(user, 'admin', 'secretaria', 'jefatura', 'editor')) return true
  const nowIso = new Date().toISOString()
  const filter: Where = {
    or: [
      { esTablonRgpd: { equals: false } },
      { esTablonRgpd: { exists: false } },
      {
        and: [
          { esTablonRgpd: { equals: true } },
          {
            or: [
              { caducaPublicacionAt: { greater_than_equal: nowIso } },
              { caducaPublicacionAt: { exists: false } },
            ],
          },
        ],
      },
    ],
  }
  return filter
}

export const Media: CollectionConfig = {
  slug: 'media',
  labels: { singular: 'Imagen', plural: 'Imágenes' },
  admin: {
    group: '6. Institución y Medios',
    defaultColumns: ['filename', 'alt', 'updatedAt'],
  },
  access: {
    read: anyone,
    create: roles('editor', 'secretaria', 'jefatura', 'jefe-departamento', 'docente'),
    update: roles('editor', 'secretaria', 'jefatura', 'jefe-departamento'),
    delete: roles('editor', 'jefatura'),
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
    origenMigracionField(),
  ],
}

export const Documentos: CollectionConfig = {
  slug: 'documentos',
  labels: { singular: 'Documento PDF', plural: 'Documentos oficiales (PDF)' },
  admin: {
    group: '6. Institución y Medios',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'codigoPermanente', 'tipo', 'cursoAcademico', 'esVigente', 'esTablonRgpd'],
  },
  access: {
    read: readDocumentosAccess,
    create: roles('editor', 'secretaria', 'jefatura', 'jefe-departamento'),
    update: roles('editor', 'secretaria', 'jefatura', 'jefe-departamento'),
    delete: roles('editor', 'secretaria', 'jefatura'),
  },
  upload: {
    staticDir: 'uploads/documentos',
    mimeTypes: ['application/pdf'],
    modifyResponseHeaders: ({ headers }) => {
      // Safe baseline header; the `/documentos/vigente/[codigo]` route and RGPD check also enforce noindex on RGPD files.
      return headers
    },
  },
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          type: 'select',
          required: true,
          defaultValue: 'institucional-centro',
          options: [...TIPOS_DOCUMENTO],
          admin: { width: '40%' },
        },
        {
          name: 'numeroImpreso',
          label: 'Nº impreso',
          type: 'text',
          index: true,
          admin: {
            width: '15%',
            description: 'Ej. 02, 03, 10, 11… (para 06 — Impresos)',
          },
        },
        {
          name: 'codigoPermanente',
          label: 'Código de alias permanente',
          type: 'text',
          index: true,
          admin: {
            width: '25%',
            description: 'Ej. pec, pga, rri, imp-09 → /documentos/vigente/<codigo>',
          },
        },
        {
          name: 'cursoAcademico',
          label: 'Curso académico',
          type: 'relationship',
          relationTo: 'cursos-academicos',
          admin: { width: '20%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'familias',
          label: 'Familias vinculadas',
          type: 'relationship',
          relationTo: 'familias',
          hasMany: true,
          admin: { width: '50%' },
        },
        {
          name: 'programas',
          label: 'Programas vinculados',
          type: 'relationship',
          relationTo: 'programas-reglados',
          hasMany: true,
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'descripcion', type: 'textarea', localized: true },
    {
      name: 'esVigente',
      label: 'Versión vigente',
      type: 'checkbox',
      defaultValue: true,
      admin: {
        position: 'sidebar',
        description: 'Resuelve como documento activo cuando comparte código permanente.',
      },
    },
    {
      name: 'esTablonRgpd',
      label: 'Modo Tablón RGPD (noindex + caducidad)',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description:
          'Activar para listados provisionales/definitivos o resoluciones con datos nominales (DA 7ª LOPDGDD).',
      },
    },
    {
      name: 'caducaPublicacionAt',
      label: 'Fin de exposición pública (RGPD)',
      type: 'date',
      admin: {
        position: 'sidebar',
        date: { pickerAppearance: 'dayAndTime' },
        condition: (data) => Boolean(data?.esTablonRgpd),
        description: 'Llegada esta fecha deja de ser accesible al público general.',
      },
      validate: (
        value: Date | string | null | undefined,
        { data }: { data: Partial<{ esTablonRgpd?: boolean }> },
      ) =>
        !data?.esTablonRgpd ||
        Boolean(value) ||
        'En modo Tablón RGPD es obligatorio indicar la fecha límite de exposición pública.',
    },
    origenMigracionField(),
  ],
}

export const Candidaturas: CollectionConfig = {
  slug: 'candidaturas',
  labels: { singular: 'Candidatura de estudiante', plural: 'Bolsa · Candidaturas de estudiantes' },
  admin: {
    group: '5. Talento e Internacional',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'email', 'programa', 'situacion', 'createdAt'],
  },
  access: {
    create: anyone,
    read: roles('secretaria', 'jefatura'),
    update: roles('secretaria'),
    delete: isAdmin,
  },
  upload: { staticDir: 'uploads/candidaturas', mimeTypes: ['application/pdf'] },
  hooks: { beforeChange: [verifyTurnstile] },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'nombre', type: 'text', required: true, admin: { width: '50%' } },
        { name: 'email', type: 'email', required: true, admin: { width: '50%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'telefono', label: 'Teléfono', type: 'text', admin: { width: '35%' } },
        {
          name: 'programa',
          label: 'Ciclo cursado',
          type: 'relationship',
          relationTo: 'programas-reglados',
          admin: { width: '40%' },
        },
        {
          name: 'situacion',
          label: 'Situación académica',
          type: 'select',
          defaultValue: 'titulado',
          options: [
            { label: 'Estudiante de 2.º curso', value: 'alumno-2o' },
            { label: 'Estudiante en Proyecto Final (PFC)', value: 'alumno-pfc' },
            { label: 'Titulado/a (Antiguo/a estudiante)', value: 'titulado' },
          ],
          admin: { width: '25%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'portfolioUrl', label: 'URL de Portfolio / Web', type: 'text', admin: { width: '70%' } },
        { name: 'promocionAnio', label: 'Año de promoción', type: 'number', admin: { width: '30%' } },
      ],
    },
    { name: 'mensaje', label: 'Presentación breve', type: 'textarea', maxLength: 2000 },
    {
      name: 'consentimiento',
      label: 'Acepto la política de privacidad',
      type: 'checkbox',
      required: true,
      validate: (v: boolean | null | undefined) =>
        v === true || 'Es necesario aceptar la política de privacidad.',
    },
  ],
}

export const Suscriptores: CollectionConfig = {
  slug: 'suscriptores',
  labels: { singular: 'Suscriptor', plural: 'Suscriptores boletín' },
  admin: {
    group: '7. Taxonomías y Sistema',
    useAsTitle: 'email',
    defaultColumns: ['email', 'nombre', 'estado', 'createdAt'],
  },
  access: { create: anyone, read: isAdmin, update: isAdmin, delete: isAdmin },
  hooks: { beforeChange: [verifyTurnstile] },
  fields: [
    { name: 'email', type: 'email', required: true, unique: true },
    { name: 'nombre', type: 'text' },
    {
      name: 'consentimiento',
      type: 'checkbox',
      required: true,
      validate: (v: boolean | null | undefined) =>
        v === true || 'Es necesario aceptar la política de privacidad.',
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
