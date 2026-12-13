import type { CollectionConfig } from 'payload'
import { authenticated, isAdmin, roles } from '@/access'
import { tabs } from '@/fields/admin'
import { slugField } from '@/fields/slug'
import { revalidateCollection } from '@/hooks/revalidate'

/**
 * Closed identity palette from `informe-implementacion-artediez-v4.html` and Figma Design System:
 *   01 orange (#ff9f8a) · Comunicación gráfica y audiovisual
 *   02 sky    (#a9c9ff) · Artes del libro
 *   03 sand   (#f3d6bd) · Diseño de producto
 *   04 garnet (#d9929f) · Diseño de interiores
 *   05 mauve  (#c7b2e6) · Diseño de moda
 */
export const COLOR_TOKENS = [
  { label: 'Naranja (#ff9f8a · Comunicación gráfica y audiovisual)', value: 'orange' },
  { label: 'Azul (#a9c9ff · Artes del libro)', value: 'sky' },
  { label: 'Arena (#f3d6bd · Diseño de producto)', value: 'sand' },
  { label: 'Granate pastel (#d9929f · Diseño de interiores)', value: 'garnet' },
  { label: 'Malva (#c7b2e6 · Diseño de moda)', value: 'mauve' },
] as const

export const TOKEN_HEX: Record<string, string> = {
  orange: '#ff9f8a',
  sky: '#a9c9ff',
  sand: '#f3d6bd',
  garnet: '#d9929f',
  mauve: '#c7b2e6',
}

export const CursosAcademicos: CollectionConfig = {
  slug: 'cursos-academicos',
  dbName: 'cursos_acad',
  labels: { singular: 'Curso académico', plural: 'Cursos académicos' },
  admin: {
    group: '7. Taxonomías y Sistema',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'estado', 'inicio', 'fin'],
  },
  defaultSort: '-nombre',
  access: {
    read: authenticated,
    create: roles('secretaria', 'jefatura'),
    update: roles('secretaria', 'jefatura'),
    delete: isAdmin,
  },
  hooks: revalidateCollection('cursos-academicos'),
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'nombre',
          type: 'text',
          required: true,
          unique: true,
          admin: { width: '50%', description: 'Formato canónico YYYY-YY (p. ej. 2026-27).' },
        },
        {
          name: 'estado',
          label: 'Estado',
          type: 'select',
          required: true,
          defaultValue: 'historico',
          admin: { width: '50%' },
          options: [
            { label: 'En preparación', value: 'en-preparacion' },
            { label: 'Curso vigente', value: 'vigente' },
            { label: 'Histórico', value: 'historico' },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'inicio', type: 'date', required: true },
        { name: 'fin', type: 'date', required: true },
      ],
    },
  ],
}

export const Familias: CollectionConfig = {
  slug: 'familias',
  labels: { singular: 'Familia profesional', plural: 'Familias de estudios (5)' },
  admin: {
    group: '7. Taxonomías y Sistema',
    useAsTitle: 'nombre',
    defaultColumns: ['orden', 'nombre', 'codigoOficial', 'tokenColor', 'slug'],
    description:
      'Las 5 familias agrupan los 14 ciclos en el menú, la home y /estudios (no generan página independiente). Usar minúscula inicial tras la primera palabra («Artes del libro», «Diseño de moda»).',
  },
  defaultSort: 'orden',
  access: {
    read: authenticated,
    create: isAdmin,
    update: roles('jefatura', 'editor'),
    delete: isAdmin,
  },
  hooks: {
    ...revalidateCollection('familias'),
    beforeChange: [
      ({ data }) => {
        // Strictly lock hex color to the closed 5-token palette (no free hex input).
        const token = data.tokenColor || 'orange'
        data.color = TOKEN_HEX[token] ?? '#ff9f8a'
        return data
      },
    ],
  },
  fields: [
    { name: 'nombre', type: 'text', required: true, localized: true },
    slugField('nombre'),
    tabs(
      [
        'Identidad y catálogo',
        [
          {
            type: 'row',
            fields: [
              { name: 'orden', type: 'number', required: true, defaultValue: 1, admin: { width: '25%' } },
              {
                name: 'codigoOficial',
                label: 'Código oficial',
                type: 'text',
                admin: { width: '25%', description: 'CGA, AAL, DIN, DINT, AAI' },
              },
              {
                name: 'tokenColor',
                label: 'Color de la paleta (cerrado)',
                type: 'select',
                required: true,
                defaultValue: 'orange',
                options: [...COLOR_TOKENS],
                admin: { width: '50%' },
              },
            ],
          },
          {
            name: 'color',
            label: 'Hexadecimal del sistema de diseño',
            type: 'text',
            admin: {
              readOnly: true,
              description: 'Derivado automáticamente del token de la paleta para evitar colores libres.',
            },
          },
          { name: 'resumen', label: 'Descripción breve', type: 'textarea', localized: true },
          { name: 'descripcion', type: 'richText', localized: true },
          {
            type: 'row',
            fields: [
              {
                name: 'imagenPortada',
                label: 'Obra destacada en lámina de portada',
                type: 'upload',
                relationTo: 'media',
              },
              {
                name: 'creditoImagenPortada',
                label: 'Pie / autoría de la obra destacada',
                type: 'text',
                localized: true,
              },
            ],
          },
          { name: 'folleto', type: 'relationship', relationTo: 'documentos' },
        ],
      ],
      [
        'Prueba específica y normativa',
        [
          {
            name: 'pruebaEspecifica',
            label: 'Estructura de la prueba específica de acceso',
            type: 'group',
            fields: [
              { name: 'descripcionEjercicios', label: 'Ejercicios y criterios', type: 'richText', localized: true },
              { name: 'materialesHabituales', label: 'Materiales requeridos', type: 'richText', localized: true },
              {
                name: 'modelosExamen',
                label: 'Modelos de exámenes anteriores',
                type: 'relationship',
                relationTo: 'documentos',
                hasMany: true,
              },
            ],
          },
          {
            name: 'normativaMarco',
            label: 'Normativa marco de la familia',
            type: 'relationship',
            relationTo: 'documentos',
            hasMany: true,
          },
        ],
      ],
      [
        'Relacionado',
        [
          {
            name: 'programas',
            label: 'Ciclos de la familia',
            type: 'join',
            collection: 'programas-reglados',
            on: 'familia',
          },
          {
            name: 'departamentos',
            label: 'Departamentos vinculados',
            type: 'join',
            collection: 'departamentos',
            on: 'familiaVinculada',
          },
        ],
      ],
    ),
  ],
}

export const Departamentos: CollectionConfig = {
  slug: 'departamentos',
  labels: { singular: 'Departamento', plural: 'Departamentos didácticos' },
  admin: {
    group: '7. Taxonomías y Sistema',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'tipo', 'familiaVinculada', 'jefaturaDepartamento'],
  },
  defaultSort: 'orden',
  access: {
    read: authenticated,
    create: roles('jefatura'),
    update: roles('jefatura', 'editor'),
    delete: isAdmin,
  },
  hooks: revalidateCollection('departamentos'),
  fields: [
    { name: 'nombre', type: 'text', required: true, localized: true },
    slugField('nombre'),
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          type: 'select',
          required: true,
          defaultValue: 'especialidad-artistica',
          options: [
            { label: 'Especialidad artística / proyectual', value: 'especialidad-artistica' },
            { label: 'Transversal / troncal (FOL, Idiomas, Historia, Dibujo…)', value: 'transversal-troncal' },
            { label: 'Coordinación institucional (Erasmus+, TIC, FCT…)', value: 'coordinacion' },
          ],
          admin: { width: '55%' },
        },
        {
          name: 'familiaVinculada',
          label: 'Familia profesional (si aplica)',
          type: 'relationship',
          relationTo: 'familias',
          admin: { width: '45%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'jefaturaDepartamento',
          label: 'Jefatura / Responsable',
          type: 'relationship',
          relationTo: 'personal',
          admin: { width: '50%' },
        },
        { name: 'emailContacto', label: 'Correo del departamento', type: 'email', admin: { width: '30%' } },
        { name: 'orden', type: 'number', defaultValue: 50, admin: { width: '20%' } },
      ],
    },
    { name: 'ubicacionDespacho', label: 'Despacho / sala', type: 'text' },
    { name: 'descripcion', type: 'textarea', localized: true },
  ],
}

export const Etiquetas: CollectionConfig = {
  slug: 'etiquetas',
  labels: { singular: 'Etiqueta', plural: 'Etiquetas transversales' },
  admin: {
    group: '7. Taxonomías y Sistema',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'grupoEtiqueta', 'slug'],
  },
  defaultSort: 'nombre',
  access: {
    read: authenticated,
    create: roles('editor', 'jefatura'),
    update: roles('editor', 'jefatura'),
    delete: roles('editor'),
  },
  hooks: revalidateCollection('etiquetas'),
  fields: [
    { name: 'nombre', type: 'text', required: true, localized: true },
    slugField('nombre'),
    {
      name: 'grupoEtiqueta',
      label: 'Ámbito de la etiqueta',
      type: 'select',
      required: true,
      defaultValue: 'disciplina-tecnica',
      options: [
        { label: 'Disciplina / Técnica (tipografía, cerámica, 3D, IA…)', value: 'disciplina-tecnica' },
        { label: 'Serie / Festival recurrente (Supergráfico, #EDCD, ArtediezFest…)', value: 'serie-festival' },
        { label: 'Temática transversal (sostenibilidad, género, patrimonio…)', value: 'tematica' },
      ],
    },
    { name: 'descripcion', type: 'textarea', localized: true },
  ],
}
