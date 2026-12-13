import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { authenticated, roles, scoped } from '@/access'
import { COLOR_TOKENS } from './taxonomias'
import { tabs } from '@/fields/admin'
import { origenMigracionField } from '@/fields/migracion'
import { slugField } from '@/fields/slug'
import { revalidateCollection } from '@/hooks/revalidate'

const drafts = { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 25 }

export const TIPOS_ACTUALIDAD = [
  { label: 'Noticias', value: 'noticias' },
  { label: 'Actividades', value: 'actividades' },
  { label: 'Exposiciones', value: 'exposiciones' },
  { label: 'Convocatorias y premios', value: 'convocatorias-y-premios' },
] as const

export const AMBITOS_ACTUALIDAD = [
  { label: 'Familias / Ciclos', value: 'familias' },
  { label: 'Escuela (general)', value: 'escuela' },
  { label: 'Internacional / Erasmus+', value: 'internacional' },
  { label: 'Antiguos estudiantes', value: 'antiguos-estudiantes' },
] as const

const autoStampPublishedAt: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data._status === 'published' && !data.publishedAt && !originalDoc?.publishedAt) {
    data.publishedAt = new Date().toISOString()
  }
  return data
}

/* ------------------------------------------------------------------ 1. Actualidad (/actualidad) */

export const Actualidad: CollectionConfig = {
  slug: 'actualidad',
  dbName: 'actualidad',
  labels: { singular: 'Entrada de Actualidad', plural: 'Actualidad (Noticias, Actividades, Expos, Premios)' },
  admin: {
    group: '4. Cultura y Actualidad',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'tipo', 'ambito', 'familias', 'publishedAt', '_status'],
    description:
      'Flujo único de Actualidad que sustituye a los 7 blogs y agrupa premios, actividades, exposiciones y noticias (/actualidad y /actualidad/{slug}).',
  },
  defaultSort: '-publishedAt',
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor', 'jefatura', 'jefe-departamento'),
    update: scoped({ full: ['editor', 'jefatura'], familiaField: 'familias' }),
    delete: roles('editor', 'jefatura'),
  },
  hooks: {
    beforeChange: [autoStampPublishedAt],
    ...revalidateCollection('actualidad'),
  },
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          label: 'Tipo (filtro principal en /actualidad)',
          type: 'select',
          enumName: 'enum_act_tipo',
          required: true,
          defaultValue: 'noticias',
          options: [...TIPOS_ACTUALIDAD],
          admin: { width: '35%' },
        },
        {
          name: 'etiquetaTipo',
          label: 'Subetiqueta en cabecera (opcional)',
          type: 'text',
          localized: true,
          admin: {
            width: '30%',
            description: 'Ej. «Premios», «Charla», «Taller», «Jornadas», «Erasmus+»',
          },
        },
        {
          name: 'ambito',
          label: 'Ámbito editorial',
          type: 'select',
          enumName: 'enum_act_ambito',
          required: true,
          defaultValue: 'familias',
          options: [...AMBITOS_ACTUALIDAD],
          admin: { width: '35%' },
        },
      ],
    },
    tabs(
      [
        'Contenido y multimedia',
        [
          {
            name: 'extracto',
            label: 'Entradilla / Primera frase destacada',
            type: 'textarea',
            localized: true,
          },
          {
            name: 'imagen',
            label: 'Imagen principal (proporción 3:2 o 2:3)',
            type: 'upload',
            relationTo: 'media',
          },
          { name: 'contenido', label: 'Cuerpo de la entrada', type: 'richText', localized: true },
          {
            name: 'video',
            label: 'Vídeo 16:9 incrustado (Vimeo / YouTube)',
            type: 'group',
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'url', label: 'URL del vídeo (Vimeo o YouTube)', type: 'text', admin: { width: '50%' } },
                  {
                    name: 'pie',
                    label: 'Pie del vídeo',
                    type: 'text',
                    localized: true,
                    admin: { width: '50%', description: 'Ej. «Foxes Don’t Lie», videoclip para Giorgio Tuma · Elefant Records' },
                  },
                ],
              },
            ],
          },
          {
            name: 'enlaceExterno',
            label: 'Enlace externo («Ver el proyecto completo»)',
            type: 'group',
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'url', label: 'URL externa', type: 'text', admin: { width: '55%' } },
                  {
                    name: 'texto',
                    label: 'Texto del enlace',
                    type: 'text',
                    localized: true,
                    defaultValue: 'Ver el proyecto completo',
                    admin: { width: '45%' },
                  },
                ],
              },
            ],
          },
          {
            name: 'galeria',
            label: 'Galería adicional',
            type: 'upload',
            relationTo: 'media',
            hasMany: true,
          },
          {
            name: 'adjuntos',
            label: 'Documentos adjuntos (PDF)',
            type: 'relationship',
            relationTo: 'documentos',
            hasMany: true,
          },
        ],
      ],
      [
        'Datos según tipo (Actividad, Exposición o Premio)',
        [
          {
            name: 'datosActividad',
            label: 'Fecha, hora y lugar (para Actividades y Exposiciones)',
            type: 'group',
            admin: {
              condition: (d) => d?.tipo === 'actividades' || d?.tipo === 'exposiciones',
            },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'fechaInicio',
                    label: 'Fecha de inicio',
                    type: 'date',
                    admin: { width: '35%', date: { pickerAppearance: 'dayAndTime' } },
                  },
                  {
                    name: 'fechaFin',
                    label: 'Fecha de fin (exposiciones / jornadas)',
                    type: 'date',
                    admin: { width: '35%', date: { pickerAppearance: 'dayAndTime' } },
                  },
                  {
                    name: 'horarioTexto',
                    label: 'Hora / Horario de visita',
                    type: 'text',
                    localized: true,
                    admin: { width: '30%', description: 'Ej. 19:00 h · L–V de 10:00 a 20:00 h' },
                  },
                ],
              },
              {
                type: 'row',
                fields: [
                  {
                    name: 'lugar',
                    label: 'Lugar (aula, salón de actos o sede externa)',
                    type: 'text',
                    localized: true,
                    admin: { width: '60%', description: 'Ej. Salón de actos · Av. Ciudad de Barcelona, 25 / Medialab-Prado' },
                  },
                  {
                    name: 'espacioEscuela',
                    label: 'Espacio de la escuela (opcional)',
                    type: 'relationship',
                    relationTo: 'espacios',
                    admin: { width: '40%' },
                  },
                ],
              },
            ],
          },
          {
            name: 'datosPremioConvocatoria',
            label: 'Detalles de premio o convocatoria',
            type: 'group',
            admin: {
              condition: (d) => d?.tipo === 'convocatorias-y-premios',
            },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'certamen',
                    label: 'Certamen / Entidad convocante',
                    type: 'text',
                    admin: { width: '50%', description: 'Ej. Premios APIM, ADG Laus, Premios Extraordinarios CAM…' },
                  },
                  { name: 'anio', label: 'Edición / Año', type: 'number', admin: { width: '25%' } },
                  { name: 'fechaLimite', label: 'Plazo límite (si es convocatoria)', type: 'date', admin: { width: '25%' } },
                ],
              },
              {
                name: 'premiados',
                dbName: 'act_premiados',
                label: 'Personas premiadas o seleccionadas',
                type: 'array',
                fields: [
                  {
                    type: 'row',
                    fields: [
                      { name: 'nombre', type: 'text', required: true, admin: { width: '55%' } },
                      {
                        name: 'perfil',
                        type: 'select',
                        enumName: 'enum_act_prem_perfil',
                        defaultValue: 'estudiante',
                        options: [
                          { label: 'Estudiante', value: 'estudiante' },
                          { label: 'Antiguo/a estudiante', value: 'antiguo-estudiante' },
                          { label: 'Profesorado', value: 'profesorado' },
                          { label: 'Reconocimiento a la escuela', value: 'centro' },
                        ],
                        admin: { width: '45%' },
                      },
                    ],
                  },
                ],
              },
              {
                name: 'proyectoVinculado',
                label: 'Ficha de proyecto vinculado (si existe)',
                type: 'relationship',
                relationTo: 'proyectos',
              },
            ],
          },
        ],
      ],
      [
        'Familias, ciclos e Internacional',
        [
          {
            type: 'row',
            fields: [
              { name: 'familias', label: 'Familias vinculadas (filtro en /actualidad)', type: 'relationship', relationTo: 'familias', hasMany: true, admin: { width: '50%' } },
              { name: 'programas', label: 'Ciclos vinculados', type: 'relationship', relationTo: 'programas-reglados', hasMany: true, admin: { width: '50%' } },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'partnerRelacionado',
                label: 'Centro asociado Erasmus+ (reutiliza la entrada en /internacional)',
                type: 'relationship',
                relationTo: 'partners',
                admin: { width: '50%' },
              },
              {
                name: 'cursoAcademico',
                label: 'Curso académico',
                type: 'relationship',
                relationTo: 'cursos-academicos',
                admin: { width: '25%' },
              },
              {
                name: 'tokenColor',
                label: 'Color acento',
                type: 'select',
                defaultValue: 'orange',
                options: [...COLOR_TOKENS],
                admin: { width: '25%' },
              },
            ],
          },
          { name: 'etiquetas', type: 'relationship', relationTo: 'etiquetas', hasMany: true },
        ],
      ],
    ),
    {
      name: 'destacadoPortada',
      label: 'Destacar en portada («Lo que pasa en la escuela»)',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    { name: 'publishedAt', label: 'Fecha de publicación', type: 'date', admin: { position: 'sidebar' } },
    { name: 'firma', label: 'Autoría / Firma editorial', type: 'text', admin: { position: 'sidebar' } },
    origenMigracionField(),
  ],
}

/* ------------------------------------------------------------------ 2. Publicaciones propias */

export const Publicaciones: CollectionConfig = {
  slug: 'publicaciones',
  labels: { singular: 'Publicación editorial', plural: 'Publicaciones (Paperback, GrapaDiez…)' },
  admin: {
    group: '6. Institución y Medios',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'coleccionEditorial', 'numeroEdicion', 'fechaPublicacion', '_status'],
  },
  defaultSort: '-fechaPublicacion',
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor', 'jefatura'),
    update: roles('editor', 'jefatura'),
    delete: roles('editor'),
  },
  hooks: revalidateCollection('publicaciones'),
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'coleccionEditorial',
          label: 'Línea editorial',
          type: 'select',
          required: true,
          defaultValue: 'paperback',
          options: [
            { label: 'Revista Paperback (Investigación y divulgación)', value: 'paperback' },
            { label: 'Fanzine GrapaDiez / Autoedición', value: 'grapadiez' },
            { label: 'Catálogo de exposición', value: 'catalogo' },
            { label: 'Monografía / Memoria histórica', value: 'monografia' },
          ],
          admin: { width: '45%' },
        },
        { name: 'numeroEdicion', label: 'Número / Edición', type: 'text', admin: { width: '25%' } },
        { name: 'fechaPublicacion', label: 'Fecha publicación', type: 'date', admin: { width: '30%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'issnIsbn', label: 'ISSN / ISBN / Depósito Legal', type: 'text', admin: { width: '40%' } },
        { name: 'urlExterna', label: 'URL externa (ej. micrositio Paperback)', type: 'text', admin: { width: '60%' } },
      ],
    },
    { name: 'portada', type: 'upload', relationTo: 'media' },
    { name: 'documentoPdf', label: 'Ejemplar completo (PDF)', type: 'relationship', relationTo: 'documentos' },
    { name: 'sumario', label: 'Sumario y presentación', type: 'richText', localized: true },
    origenMigracionField(),
  ],
}
