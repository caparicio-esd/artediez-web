import { createBreadcrumbsField } from '@payloadcms/plugin-nested-docs'
import type { CollectionBeforeChangeHook, CollectionConfig, FieldHook } from 'payload'
import { authenticated, hasRole, roles, scoped } from '@/access'
import { pageBlocks } from '@/blocks'
import { tabs } from '@/fields/admin'
import { slugField } from '@/fields/slug'
import { revalidateCollection } from '@/hooks/revalidate'

// Autosave keeps Live Preview in step with the editor: each autosaved draft refreshes the preview.
const drafts = { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 25 }

/** Students never publish: their changes are always saved as drafts. */
const alumnoSoloBorrador: CollectionBeforeChangeHook = ({ data, req }) => {
  if (hasRole(req.user, 'alumno') && !hasRole(req.user, 'admin', 'editor', 'area'))
    data._status = 'draft'
  return data
}

/**
 * The publication date is the one shown on the site and in the post's URL: set it on the first
 * publish when the editor left it empty, and never touch it afterwards (imported posts keep the
 * original WordPress date).
 */
const fechaAlPublicar: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data._status === 'published' && !data.publishedAt && !originalDoc?.publishedAt)
    data.publishedAt = new Date().toISOString()
  return data
}

/* ------------------------------------------------------------------ Posts */

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Noticia / entrada', plural: 'Noticias y blog' },
  admin: {
    group: 'Contenido',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'blog', 'categorias', 'publishedAt', '_status'],
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor', 'area', 'alumno'),
    update: scoped({ full: ['editor'], areaField: 'areas', ownerField: 'autor' }),
    delete: scoped({ full: ['editor'], areaField: 'areas' }),
  },
  hooks: { beforeChange: [alumnoSoloBorrador, fechaAlPublicar], ...revalidateCollection('posts') },
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    slugField(),
    tabs(
      [
        'Contenido',
        [
          { name: 'extracto', type: 'textarea', localized: true },
          { name: 'imagenDestacada', type: 'upload', relationTo: 'media' },
          { name: 'contenido', type: 'richText', localized: true },
        ],
      ],
      [
        'Clasificación',
        [
          {
            type: 'row',
            fields: [
              { name: 'blog', type: 'relationship', relationTo: 'blogs', required: true },
              { name: 'categorias', type: 'relationship', relationTo: 'categorias', hasMany: true },
            ],
          },
          {
            type: 'row',
            fields: [
              { name: 'areas', type: 'relationship', relationTo: 'areas', hasMany: true },
              { name: 'ciclos', type: 'relationship', relationTo: 'ciclos', hasMany: true },
            ],
          },
          { name: 'adjuntos', type: 'relationship', relationTo: 'documentos', hasMany: true },
        ],
      ],
      [
        'Evento',
        [
          { name: 'esEvento', label: 'Es un evento', type: 'checkbox', defaultValue: false },
          {
            name: 'evento',
            type: 'group',
            admin: { condition: (data) => Boolean(data?.esEvento) },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'inicio',
                    type: 'date',
                    admin: { date: { pickerAppearance: 'dayAndTime' } },
                  },
                  {
                    name: 'fin',
                    type: 'date',
                    admin: { date: { pickerAppearance: 'dayAndTime' } },
                  },
                ],
              },
              { name: 'lugar', type: 'text', localized: true },
              { name: 'inscripcionUrl', type: 'text' },
            ],
          },
        ],
      ],
    ),
    {
      name: 'autor',
      type: 'relationship',
      relationTo: 'users',
      defaultValue: ({ user }) => user?.id,
      admin: { position: 'sidebar' },
    },
    {
      name: 'firma',
      label: 'Firmado como',
      type: 'text',
      admin: {
        position: 'sidebar',
        description:
          'Opcional. Sustituye al nombre del autor en la web (p. ej. «Jefatura de estudios»).',
      },
    },
    {
      name: 'publishedAt',
      label: 'Fecha de publicación',
      type: 'date',
      admin: { position: 'sidebar' },
    },
    {
      name: 'color',
      label: 'Color de la tarjeta',
      type: 'text',
      admin: {
        position: 'sidebar',
        description: 'Hex (#B59A01). Fondo de la tarjeta en portada si no hay imagen destacada.',
      },
    },
    {
      name: 'enviarNewsletter',
      label: 'Crear borrador de newsletter al publicar',
      type: 'checkbox',
      admin: { position: 'sidebar' },
    },
  ],
}

/* ------------------------------------------------------------------ Pages */

/**
 * nested-docs re-saves a page's children with the data it read, which in a non-default locale
 * includes the Spanish fallback rows (breadcrumbs, blocks) with their ids. Writing those ids as
 * English rows failed with "id must be unique", so saving an English parent page broke.
 * Outside the default locale these rows are rewritten anyway: dropping the ids lets Payload
 * create fresh ones.
 */
const freshRowIdsOutsideDefaultLocale: FieldHook = ({ value, req }) =>
  req.locale && req.locale !== 'es' && Array.isArray(value)
    ? value.map(({ id: _id, ...row }: { id?: unknown }) => row)
    : value

export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: { singular: 'Página', plural: 'Páginas' },
  admin: {
    group: 'Contenido',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'slug', 'parent', '_status'],
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor'),
    update: roles('editor'),
    delete: roles('editor'),
  },
  hooks: revalidateCollection('pages'),
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    // In nested pages the same slug repeats across branches (e.g. "requisitos"): not unique.
    slugField('titulo', { unique: false }),
    {
      name: 'layout',
      type: 'blocks',
      blocks: pageBlocks,
      localized: true,
      hooks: { beforeChange: [freshRowIdsOutsideDefaultLocale] },
    },
    createBreadcrumbsField('pages', { hooks: { beforeChange: [freshRowIdsOutsideDefaultLocale] } }),
  ],
}

/* ------------------------------------------------------------------ Ciclos (courses) */

export const Ciclos: CollectionConfig = {
  slug: 'ciclos',
  labels: { singular: 'Ciclo formativo', plural: 'Ciclos formativos' },
  admin: {
    group: 'Oferta educativa',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'area', 'nivel', '_status'],
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor'),
    update: scoped({ full: ['editor'], areaField: 'area' }),
    delete: roles('editor'),
  },
  hooks: revalidateCollection('ciclos'),
  fields: [
    { name: 'nombre', type: 'text', required: true, localized: true },
    slugField('nombre'),
    tabs(
      [
        'Ficha',
        [
          {
            type: 'row',
            fields: [
              { name: 'area', type: 'relationship', relationTo: 'areas', required: true },
              {
                name: 'nivel',
                type: 'select',
                defaultValue: 'superior',
                options: [
                  { label: 'Grado superior', value: 'superior' },
                  { label: 'Grado medio', value: 'medio' },
                ],
              },
              { name: 'duracionHoras', label: 'Duración (h)', type: 'number' },
            ],
          },
          { name: 'titulacion', type: 'text', localized: true },
          {
            type: 'row',
            fields: [
              { name: 'ects', label: 'Créditos ECTS', type: 'number' },
              { name: 'cursos', label: 'Duración (años)', type: 'number', defaultValue: 2 },
            ],
          },
          {
            name: 'turno',
            type: 'textarea',
            localized: true,
            admin: {
              description:
                'Una línea por turno. Ej.: «1º curso turno tarde // 2º curso turno de mañana».',
            },
          },
          {
            name: 'practicas',
            label: 'Formación práctica en empresas',
            type: 'text',
            localized: true,
          },
          { name: 'resumen', type: 'textarea', localized: true },
          { name: 'imagen', type: 'upload', relationTo: 'media' },
        ],
      ],
      [
        'Plan de estudios',
        [
          {
            name: 'modulos',
            type: 'array',
            labels: { singular: 'Módulo', plural: 'Módulos' },
            // Collapsed by default: the row labels already read like the hours table
            admin: {
              initCollapsed: true,
              components: { RowLabel: '/components/admin/RowLabel#ModuloLabel' },
            },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'nombre',
                    type: 'text',
                    required: true,
                    localized: true,
                    admin: { width: '46%' },
                  },
                  { name: 'curso', type: 'select', options: ['1', '2'], admin: { width: '14%' } },
                  { name: 'horas', type: 'number', admin: { width: '14%' } },
                  {
                    name: 'tipo',
                    type: 'select',
                    admin: { width: '26%' },
                    defaultValue: 'semanal',
                    options: [
                      { label: 'Horas semanales', value: 'semanal' },
                      { label: 'Horas totales (proyecto, prácticas…)', value: 'total' },
                    ],
                  },
                ],
              },
            ],
          },
          {
            type: 'row',
            fields: [
              { name: 'planEstudios', type: 'relationship', relationTo: 'documentos' },
              { name: 'folleto', type: 'relationship', relationTo: 'documentos' },
            ],
          },
          {
            name: 'horarios',
            type: 'array',
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'curso', type: 'relationship', relationTo: 'cursos-academicos' },
                  { name: 'grupo', type: 'text' },
                  { name: 'documento', type: 'relationship', relationTo: 'documentos' },
                ],
              },
            ],
          },
        ],
      ],
      [
        'Descripción y salidas',
        [
          { name: 'descripcion', type: 'richText', localized: true },
          {
            name: 'salidas',
            label: 'Salidas profesionales',
            type: 'array',
            admin: { components: { RowLabel: '/components/admin/RowLabel#TextoLabel' } },
            fields: [{ name: 'texto', type: 'text', required: true, localized: true }],
          },
        ],
      ],
      [
        'Relacionado',
        [
          { name: 'proyectos', type: 'join', collection: 'proyectos', on: 'ciclo' },
          {
            name: 'posts',
            label: 'Noticias relacionadas',
            type: 'join',
            collection: 'posts',
            on: 'ciclos',
          },
        ],
      ],
    ),
  ],
}

/* ------------------------------------------------------------------ Proyectos (projects) */

export const Proyectos: CollectionConfig = {
  slug: 'proyectos',
  labels: { singular: 'Proyecto final', plural: 'Proyectos finales' },
  admin: {
    group: 'Oferta educativa',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'ciclo', 'curso', 'destacado'],
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor', 'area'),
    update: scoped({ full: ['editor'], areaField: 'area' }),
    delete: scoped({ full: ['editor'], areaField: 'area' }),
  },
  hooks: {
    ...revalidateCollection('proyectos'),
    // Denormalises the area from the course so permissions can filter by area.
    beforeChange: [
      async ({ data, req }) => {
        if (data.ciclo) {
          const id = typeof data.ciclo === 'object' ? data.ciclo.id : data.ciclo
          const ciclo = await req.payload.findByID({
            collection: 'ciclos',
            id,
            depth: 0,
            req,
            draft: true,
          })
          data.area = typeof ciclo.area === 'object' ? ciclo.area.id : ciclo.area
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'titulo', type: 'text', required: true },
    slugField(),
    {
      type: 'row',
      fields: [
        { name: 'ciclo', type: 'relationship', relationTo: 'ciclos', required: true },
        { name: 'curso', type: 'relationship', relationTo: 'cursos-academicos' },
      ],
    },
    {
      name: 'area',
      type: 'relationship',
      relationTo: 'areas',
      admin: { readOnly: true, position: 'sidebar', description: 'Se toma del ciclo.' },
    },
    tabs(
      [
        'Ficha',
        [
          {
            name: 'autores',
            type: 'array',
            fields: [{ name: 'nombre', type: 'text', required: true }],
          },
          { name: 'descripcion', type: 'richText' },
        ],
      ],
      [
        'Imágenes y archivos',
        [
          { name: 'imagenPrincipal', type: 'upload', relationTo: 'media' },
          { name: 'galeria', type: 'upload', relationTo: 'media', hasMany: true },
          { name: 'memoria', type: 'relationship', relationTo: 'documentos' },
          { name: 'video', type: 'text', admin: { description: 'URL de YouTube o Vimeo' } },
        ],
      ],
    ),
    { name: 'destacado', type: 'checkbox', admin: { position: 'sidebar' } },
    {
      name: 'cesionDerechos',
      label: 'Cesión de derechos firmada',
      type: 'checkbox',
      admin: { position: 'sidebar' },
      validate: (
        value: boolean | null | undefined,
        { data }: { data: Partial<{ _status: string }> },
      ) =>
        data?._status !== 'published' ||
        value === true ||
        'No se puede publicar sin la cesión de derechos.',
    },
  ],
}

/* ------------------------------------------------------------------ Trámites (procedures) */

export const Tramites: CollectionConfig = {
  slug: 'tramites',
  labels: { singular: 'Trámite', plural: 'Trámites de Secretaría' },
  admin: {
    group: 'Secretaría',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'categoria', 'orden', '_status'],
  },
  defaultSort: 'orden',
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('secretaria'),
    update: roles('secretaria'),
    delete: roles('secretaria'),
  },
  hooks: revalidateCollection('tramites'),
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'categoria',
          type: 'select',
          required: true,
          options: [
            { label: 'Matrícula', value: 'matricula' },
            { label: 'Becas', value: 'becas' },
            { label: 'Evaluación', value: 'evaluacion' },
            { label: 'Títulos y certificados', value: 'titulos-certificados' },
            { label: 'Expediente', value: 'expediente' },
            { label: 'Acceso', value: 'acceso' },
          ],
        },
        { name: 'orden', type: 'number', defaultValue: 100 },
      ],
    },
    tabs(
      [
        'Información',
        [
          { name: 'resumen', type: 'textarea', localized: true },
          { name: 'destinatarios', type: 'textarea', localized: true },
          {
            name: 'plazos',
            type: 'array',
            admin: { components: { RowLabel: '/components/admin/RowLabel#TextoLabel' } },
            fields: [
              { name: 'descripcion', type: 'text', required: true, localized: true },
              {
                type: 'row',
                fields: [
                  { name: 'inicio', type: 'date', required: true },
                  { name: 'fin', type: 'date', required: true },
                ],
              },
            ],
          },
        ],
      ],
      [
        'Requisitos y procedimiento',
        [
          { name: 'requisitos', type: 'richText', localized: true },
          { name: 'procedimiento', type: 'richText', localized: true },
        ],
      ],
      [
        'Documentos',
        [
          { name: 'formularios', type: 'relationship', relationTo: 'documentos', hasMany: true },
          {
            name: 'enlaceExterno',
            type: 'text',
            admin: { description: 'Raíces, sede electrónica…' },
          },
        ],
      ],
    ),
  ],
}

/* ------------------------------------------------------------------ Partners */

export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Centro asociado', plural: 'Centros asociados (Erasmus)' },
  admin: { group: 'Contenido', useAsTitle: 'nombre', defaultColumns: ['nombre', 'pais', 'ciudad'] },
  access: {
    read: authenticated,
    create: roles('editor'),
    update: roles('editor'),
    delete: roles('editor'),
  },
  hooks: revalidateCollection('partners'),
  fields: [
    { name: 'nombre', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        { name: 'pais', type: 'text', required: true },
        { name: 'ciudad', type: 'text' },
        { name: 'codigoErasmus', type: 'text' },
      ],
    },
    { name: 'web', type: 'text' },
    { name: 'areas', type: 'relationship', relationTo: 'areas', hasMany: true },
    { name: 'logo', type: 'upload', relationTo: 'media' },
  ],
}
