import { createBreadcrumbsField } from '@payloadcms/plugin-nested-docs'
import type { CollectionConfig, FieldHook } from 'payload'
import { authenticated, roles } from '@/access'
import { pageBlocks } from '@/blocks'
import { linkFields } from '@/fields/link'
import { origenMigracionField } from '@/fields/migracion'
import { slugField } from '@/fields/slug'
import { revalidateCollection } from '@/hooks/revalidate'

const drafts = { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 25 }

const freshRowIdsOutsideDefaultLocale: FieldHook = ({ value, req }) =>
  req.locale && req.locale !== 'es' && Array.isArray(value)
    ? value.map(({ id: _id, ...row }: { id?: unknown }) => row)
    : value

/* ------------------------------------------------------------------ 1. Páginas Institucionales */

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Página institucional', plural: 'Páginas institucionales' },
  admin: {
    group: '6. Institución y Medios',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'seccionMenu', 'slug', 'parent', '_status'],
    description:
      'Páginas institucionales con bloques limitados (Estudiantes, Internacional, subpáginas de Escuela, Empresas y páginas legales).',
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor', 'jefatura'),
    update: roles('editor', 'jefatura'),
    delete: roles('editor'),
  },
  hooks: revalidateCollection('pages'),
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    slugField('titulo', { unique: false }),
    {
      name: 'seccionMenu',
      label: 'Sección del mapa web',
      type: 'select',
      defaultValue: 'escuela',
      options: [
        { label: 'Escuela (/escuela/…)', value: 'escuela' },
        { label: 'Estudiantes (/estudiantes/…)', value: 'estudiantes' },
        { label: 'Internacional (/internacional/…)', value: 'internacional' },
        { label: 'Empresas (/empresas)', value: 'empresas' },
        { label: 'Legal y accesibilidad (pie)', value: 'legal' },
        { label: 'Otra página', value: 'otra' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'entradilla',
      label: 'Entradilla / Subtítulo de cabecera',
      type: 'textarea',
      localized: true,
    },
    {
      name: 'layout',
      label: 'Bloques de contenido (sin estilos libres)',
      type: 'blocks',
      blocks: pageBlocks,
      localized: true,
      hooks: { beforeChange: [freshRowIdsOutsideDefaultLocale] },
    },
    {
      name: 'bloqueCierre',
      label: 'Bloque de cierre de página (Acceso / Secretaría / Trámites / Contacto)',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'variante',
              label: 'Variante',
              type: 'select',
              enumName: 'enum_page_cierre_var',
              defaultValue: 'secretaria',
              options: [
                { label: 'Acceso (por defecto en Estudios)', value: 'acceso' },
                { label: 'Secretaría (por defecto en Trámites e Internacional)', value: 'secretaria' },
                { label: 'Trámites (por defecto en Estudiantes)', value: 'tramites' },
                { label: 'Contacto (por defecto en Escuela)', value: 'contacto' },
                { label: 'Sin bloque de cierre', value: 'oculto' },
              ],
              admin: { width: '40%' },
            },
            { name: 'tituloPersonalizado', label: 'Título opcional', type: 'text', localized: true, admin: { width: '60%' } },
          ],
        },
        { name: 'textoPersonalizado', label: 'Texto descriptivo opcional', type: 'textarea', localized: true },
        { name: 'enlaces', dbName: 'cierre_links', label: 'Enlaces personalizados (máx. 4)', type: 'array', maxRows: 4, fields: linkFields },
      ],
    },
    createBreadcrumbsField('pages', { hooks: { beforeChange: [freshRowIdsOutsideDefaultLocale] } }),
    origenMigracionField(),
  ],
}

/* ------------------------------------------------------------------ 2. Capítulos de Historia (/escuela#historia) */

export const CapitulosHistoria: CollectionConfig = {
  slug: 'capitulos-historia',
  dbName: 'cap_hist',
  labels: { singular: 'Capítulo de Historia (/escuela)', plural: 'Capítulos de Historia (/escuela#historia)' },
  admin: {
    group: '6. Institución y Medios',
    useAsTitle: 'titulo',
    defaultColumns: ['orden', 'anioEtiqueta', 'titulo', 'placaCalle', '_status'],
    description:
      'Los 9 capítulos que componen la lectura continua con scroll de la página narrativa /escuela (1871, 1886, 1907, 1919, 1931, Posguerra, 1970, 1984 y Hoy). No generan URL suelta.',
  },
  defaultSort: 'orden',
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor', 'jefatura'),
    update: roles('editor', 'jefatura'),
    delete: roles('editor'),
  },
  hooks: revalidateCollection('capitulos-historia'),
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'orden', label: 'Orden (1..9)', type: 'number', required: true, defaultValue: 1, admin: { width: '15%' } },
        {
          name: 'anioEtiqueta',
          label: 'Año / Contador gigante',
          type: 'text',
          required: true,
          localized: true,
          admin: { width: '25%', description: 'Ej. 1871, 1907, Posguerra, Hoy' },
        },
        {
          name: 'capituloEtiqueta',
          label: 'Sobretítulo del capítulo',
          type: 'text',
          localized: true,
          admin: { width: '60%', description: 'Ej. Capítulo 3 · La creación de la escuela' },
        },
      ],
    },
    { name: 'titulo', label: 'Título del capítulo', type: 'text', required: true, localized: true },
    slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'placaCalle',
          label: 'Placa de calle fija',
          type: 'select',
          enumName: 'enum_cap_placa',
          required: true,
          defaultValue: 'Calle del Pacífico, 25',
          options: [
            { label: 'Calle del Pacífico, 25 (1871 – Posguerra)', value: 'Calle del Pacífico, 25' },
            { label: 'Av. de la Ciudad de Barcelona, 25 (etapa actual / Hoy)', value: 'Av. de la Ciudad de Barcelona, 25' },
          ],
          admin: { width: '45%' },
        },
        {
          name: 'tokenColorEpoca',
          label: 'Fondo cromático de época',
          type: 'select',
          enumName: 'enum_cap_epoca',
          defaultValue: 'paper',
          options: [
            { label: 'Papel (#fafafa)', value: 'paper' },
            { label: 'Tinte (#efefec)', value: 'tint' },
            { label: 'Arena (#f3d6bd)', value: 'sand' },
            { label: 'Azul (#a9c9ff)', value: 'sky' },
            { label: 'Granate pastel (#d9929f)', value: 'garnet' },
            { label: 'Malva (#c7b2e6)', value: 'mauve' },
            { label: 'Naranja (#ff9f8a)', value: 'orange' },
          ],
          admin: { width: '30%' },
        },
        {
          name: 'palabraRedaction',
          label: 'Palabra acento en Redaction (opcional)',
          type: 'text',
          localized: true,
          admin: { width: '25%', description: 'Ej. OFICIO, enseñan' },
        },
      ],
    },
    { name: 'periodo', label: 'Rango histórico (metadato)', type: 'text', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'imagenDestacada', label: 'Fotografía de archivo', type: 'upload', relationTo: 'media', admin: { width: '50%' } },
        {
          name: 'pieImagen',
          label: 'Pie / crédito de archivo',
          type: 'text',
          localized: true,
          admin: { width: '50%', description: 'Ej. Archivo · La Ilustración de Madrid, 1872' },
        },
      ],
    },
    { name: 'resumen', label: 'Síntesis corta (móvil / entradilla)', type: 'textarea', localized: true },
    {
      name: 'contenido',
      label: 'Texto completo del capítulo (lectura continua con scroll, sin «Seguir leyendo»)',
      type: 'richText',
      localized: true,
    },
    origenMigracionField(),
  ],
}
