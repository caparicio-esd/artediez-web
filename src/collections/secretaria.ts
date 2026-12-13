import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { authenticated, roles } from '@/access'
import { COLOR_TOKENS } from './taxonomias'
import { tabs } from '@/fields/admin'
import { origenMigracionField } from '@/fields/migracion'
import { slugField } from '@/fields/slug'
import { revalidateCollection } from '@/hooks/revalidate'

const drafts = { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 25 }

export const MOMENTOS_CURSO = [
  { label: '01 — Antes de entrar', value: 'antes-de-entrar' },
  { label: '02 — Admisión', value: 'admision' },
  { label: '03 — Matrícula y pagos', value: 'matricula-y-pagos' },
  { label: '04 — Durante el curso', value: 'durante-el-curso' },
  { label: '05 — Al terminar', value: 'al-terminar' },
] as const

export const TIPOS_TABLON = [
  { label: 'Secretaría', value: 'secretaria' },
  { label: 'Jefatura', value: 'jefatura' },
  { label: 'Proyecto final', value: 'proyecto-final' },
] as const

export const CURSOS_DIRIGIDOS = [
  { label: 'Todos los cursos', value: 'todos' },
  { label: 'Primer curso', value: 'primero' },
  { label: 'Segundo curso', value: 'segundo' },
  { label: 'Proyecto final', value: 'proyecto-final' },
  { label: 'Antiguos estudiantes / Titulados', value: 'egresados' },
] as const

const autoStampPublishedAt: CollectionBeforeChangeHook = ({ data, originalDoc }) => {
  if (data._status === 'published' && !data.publishedAt && !originalDoc?.publishedAt) {
    data.publishedAt = new Date().toISOString()
  }
  return data
}

/* ------------------------------------------------------------------ 1. Trámites (/acceso-y-tramites) */

export const Tramites: CollectionConfig = {
  slug: 'tramites',
  labels: { singular: 'Trámite', plural: 'Acceso y trámites' },
  admin: {
    group: '3. Secretaría y Admisión',
    useAsTitle: 'titulo',
    defaultColumns: ['orden', 'titulo', 'momentoCurso', 'regimenAplicable', '_status'],
    description:
      'Esqueleto fijo (cabecera con «para quién» + 3 datos clave, cómo presentarlo con asunto copiable y relacionados) y 8 módulos opcionales que se activan al rellenarlos. Ruta: /acceso-y-tramites/{slug}.',
  },
  defaultSort: 'orden',
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('secretaria', 'jefatura'),
    update: roles('secretaria', 'jefatura'),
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
          name: 'momentoCurso',
          label: 'Momento del curso (grupo en /acceso-y-tramites)',
          type: 'select',
          enumName: 'enum_tram_momento',
          required: true,
          defaultValue: 'durante-el-curso',
          options: [...MOMENTOS_CURSO],
          admin: { width: '50%' },
        },
        {
          name: 'regimenAplicable',
          label: 'Plan aplicable',
          type: 'select',
          defaultValue: 'todos',
          options: [
            { label: 'Todos los ciclos (LOE y LOGSE)', value: 'todos' },
            { label: 'Solo ciclos LOE', value: 'solo-loe' },
            { label: 'Solo ciclos LOGSE', value: 'solo-logse' },
          ],
          admin: { width: '30%' },
        },
        { name: 'orden', type: 'number', defaultValue: 50, admin: { width: '20%' } },
      ],
    },
    tabs(
      [
        'Cabecera fija y Aviso',
        [
          {
            name: 'resumen',
            label: 'Entradilla (qué es en una frase)',
            type: 'textarea',
            localized: true,
          },
          {
            name: 'paraQuien',
            label: 'Para quién (fila fija de cabecera)',
            type: 'text',
            localized: true,
            admin: { description: 'Ej. «Estudiantes matriculados en la escuela»' },
          },
          {
            name: 'datosClave',
            label: 'Tres datos clave de cabecera (Plazo, Impreso, Se presenta…)',
            type: 'array',
            localized: true,
            maxRows: 3,
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'etiqueta', label: 'Etiqueta', type: 'text', required: true, admin: { width: '35%' } },
                  { name: 'valor', label: 'Valor', type: 'text', required: true, admin: { width: '65%' } },
                ],
              },
            ],
          },
          {
            name: 'aviso',
            label: 'Módulo opcional · Aviso destacado',
            type: 'textarea',
            localized: true,
            admin: {
              description:
                'Si se rellena, muestra una nota de advertencia bajo la cabecera (p. ej. consecuencias de anular matrícula en 1.º).',
            },
          },
          {
            name: 'extractoIngles',
            label: 'Summary in English (orientativo)',
            type: 'textarea',
          },
        ],
      ],
      [
        '01 Según tu caso · 02 Plazos · 03 Requisitos',
        [
          {
            name: 'casuisticas',
            label: 'Módulo opcional 01 — Según tu caso (pestañas)',
            type: 'array',
            localized: true,
            admin: {
              components: { RowLabel: '/components/admin/RowLabel#TextoLabel' },
              description:
                'Ej. «1.º y 2.º curso» frente a «Proyecto final (LOGSE)», o las vías de convalidación.',
            },
            fields: [
              { name: 'titulo', label: 'Título de la pestaña', type: 'text', required: true },
              { name: 'instrucciones', label: 'Contenido del caso', type: 'richText' },
              {
                name: 'impresosCaso',
                label: 'Impresos específicos del caso',
                type: 'relationship',
                relationTo: 'documentos',
                hasMany: true,
              },
            ],
          },
          {
            name: 'plazos',
            label: 'Módulo opcional 02 — Plazos (alimenta automáticamente «Trámites con plazo abierto»)',
            type: 'array',
            localized: true,
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'supuesto', label: 'Ámbito / Convocatoria', type: 'text', required: true, admin: { width: '50%' } },
                  { name: 'textoPlazo', label: 'Texto legible (ej. Hasta el 31 de octubre)', type: 'text', required: true, admin: { width: '50%' } },
                ],
              },
              {
                type: 'row',
                fields: [
                  { name: 'inicio', label: 'Apertura (cálculo automático)', type: 'date', admin: { width: '50%' } },
                  { name: 'fin', label: 'Cierre (cálculo automático)', type: 'date', admin: { width: '50%' } },
                ],
              },
            ],
          },
          {
            name: 'requisitos',
            label: 'Módulo opcional 03 — Requisitos (Quién puede pedirlo)',
            type: 'richText',
            localized: true,
          },
        ],
      ],
      [
        '04 Coste · 05 Qué presentar · 06 Cómo presentarlo',
        [
          {
            name: 'costes',
            label: 'Módulo opcional 04 — Coste (Tasas, Modelo 030 y exenciones)',
            type: 'group',
            fields: [
              {
                name: 'conceptos',
                label: 'Filas de importe (etiqueta / precio)',
                type: 'array',
                localized: true,
                fields: [
                  {
                    type: 'row',
                    fields: [
                      { name: 'concepto', type: 'text', required: true, admin: { width: '65%' } },
                      { name: 'importe', label: 'Importe (ej. 400 €)', type: 'text', required: true, admin: { width: '35%' } },
                    ],
                  },
                ],
              },
              { name: 'formaPago', label: 'Forma de pago (ej. Modelo 030 · se puede fraccionar)', type: 'text', localized: true },
              { name: 'bonificaciones', label: 'Bonificaciones y exenciones', type: 'richText', localized: true },
            ],
          },
          {
            name: 'impresos',
            label: 'Módulo opcional 05a — Impresos numerados descargables (PDF)',
            type: 'relationship',
            relationTo: 'documentos',
            hasMany: true,
          },
          {
            name: 'documentacionPresentar',
            dbName: 'doc_pres',
            label: 'Módulo opcional 05b — Qué documentación adjuntar',
            type: 'array',
            localized: true,
            fields: [{ name: 'documentoTexto', label: 'Documento requerido', type: 'text', required: true }],
          },
          {
            name: 'comoPresentarlo',
            label: 'Esqueleto fijo 06 — Cómo presentarlo (aparece en todos los trámites)',
            type: 'group',
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'canalPrincipal',
                    label: 'Canal principal',
                    type: 'select',
                    enumName: 'enum_tram_canal',
                    defaultValue: 'correo',
                    options: [
                      { label: 'Por correo electrónico a Secretaría', value: 'correo' },
                      { label: 'Presencial en Secretaría', value: 'secretaria-presencial' },
                      { label: 'Secretaría Virtual RAÍCES', value: 'raices' },
                      { label: 'Sede Electrónica Comunidad de Madrid', value: 'sede-cam' },
                      { label: 'Sede Electrónica Ministerio de Educación', value: 'sede-mec' },
                    ],
                    admin: { width: '45%' },
                  },
                  {
                    name: 'emailDestino',
                    label: 'Correo de presentación',
                    type: 'email',
                    defaultValue: 'escuela@artediez.es',
                    admin: { width: '55%' },
                  },
                ],
              },
              {
                name: 'asuntoCorreo',
                label: 'Asunto del correo (campo propio con botón «Copiar»)',
                type: 'text',
                admin: {
                  description: 'Ej. SOL_CONVALIDAR_ESCUELA_APELLIDOS y NOMBRE_CURSO_CICLO',
                },
              },
              {
                type: 'row',
                fields: [
                  {
                    name: 'canalAlternativoTexto',
                    label: 'Texto de otro canal (opcional)',
                    type: 'text',
                    localized: true,
                    admin: { width: '45%', description: 'Ej. Ir a la Secretaría Virtual de Raíces' },
                  },
                  {
                    name: 'enlaceExterno',
                    label: 'URL de tramitación electrónica',
                    type: 'text',
                    admin: { width: '55%' },
                  },
                ],
              },
              {
                name: 'instrucciones',
                label: 'Instrucciones adicionales de presentación',
                type: 'richText',
                localized: true,
              },
            ],
          },
        ],
      ],
      [
        '07 Después · 08 Normativa · 09 Relacionados',
        [
          {
            name: 'quePasaDespues',
            label: 'Módulo opcional 07 — Qué pasa después',
            type: 'richText',
            localized: true,
          },
          {
            name: 'normativaTexto',
            label: 'Módulo opcional 08a — Referencia normativa (texto)',
            type: 'text',
            localized: true,
            admin: { description: 'Ej. Orden 1125/2022' },
          },
          {
            name: 'normativa',
            label: 'Módulo opcional 08b — Documentos de normativa (PDF)',
            type: 'relationship',
            relationTo: 'documentos',
            hasMany: true,
          },
          {
            name: 'tramitesRelacionados',
            label: 'Esqueleto fijo 09 — Trámites relacionados',
            type: 'relationship',
            relationTo: 'tramites',
            hasMany: true,
          },
          {
            name: 'avisosTablon',
            label: 'Avisos activos del Tablón asociados a este trámite',
            type: 'join',
            collection: 'avisos',
            on: 'tramiteRelacionado',
          },
        ],
      ],
    ),
    origenMigracionField(),
  ],
}

/* ------------------------------------------------------------------ 2. Avisos del Tablón (/tablon) */

export const Avisos: CollectionConfig = {
  slug: 'avisos',
  labels: { singular: 'Aviso del Tablón', plural: 'Tablón (Secretaría y Jefatura)' },
  admin: {
    group: '3. Secretaría y Admisión',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'tipo', 'cursoDirigido', 'destacado', 'publishedAt', 'caducaAt', '_status'],
    description:
      'Avisos oficiales de gestión (listados, plazos, matrícula, horarios). Ruta propia /tablon y /tablon/{slug}; la marca «Destacado» alimenta el módulo permanente del Tablón.',
  },
  defaultSort: '-publishedAt',
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('secretaria', 'jefatura', 'editor'),
    update: roles('secretaria', 'jefatura', 'editor'),
    delete: roles('secretaria', 'jefatura'),
  },
  hooks: {
    beforeChange: [autoStampPublishedAt],
    ...revalidateCollection('avisos'),
  },
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          label: 'Tipo de aviso (filtro en /tablon)',
          type: 'select',
          required: true,
          defaultValue: 'secretaria',
          options: [...TIPOS_TABLON],
          admin: { width: '35%' },
        },
        {
          name: 'cursoDirigido',
          label: 'Curso destinatario',
          type: 'select',
          required: true,
          defaultValue: 'todos',
          options: [...CURSOS_DIRIGIDOS],
          admin: { width: '35%' },
        },
        {
          name: 'tokenColor',
          label: 'Color hoja en portada',
          type: 'select',
          defaultValue: 'orange',
          options: [...COLOR_TOKENS],
          admin: { width: '30%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'todosLosCiclos',
          label: 'Afecta a todos los ciclos',
          type: 'checkbox',
          defaultValue: true,
          admin: { width: '30%' },
        },
        {
          name: 'cursoAcademico',
          label: 'Curso académico',
          type: 'relationship',
          relationTo: 'cursos-academicos',
          admin: { width: '35%' },
        },
        {
          name: 'tramiteRelacionado',
          label: 'Trámite relacionado (/acceso-y-tramites)',
          type: 'relationship',
          relationTo: 'tramites',
          admin: { width: '35%' },
        },
      ],
    },
    {
      type: 'row',
      admin: { condition: (d) => !d?.todosLosCiclos },
      fields: [
        { name: 'familias', label: 'Familias afectadas', type: 'relationship', relationTo: 'familias', hasMany: true, admin: { width: '50%' } },
        { name: 'programas', label: 'Ciclos específicos', type: 'relationship', relationTo: 'programas-reglados', hasMany: true, admin: { width: '50%' } },
      ],
    },
    {
      name: 'nota',
      label: 'Nota destacada con icono de aviso (ej. «Horarios provisionales: aún pueden cambiar.»)',
      type: 'text',
      localized: true,
    },
    { name: 'resumen', type: 'textarea', localized: true },
    { name: 'contenido', label: 'Cuerpo del aviso', type: 'richText', localized: true },
    {
      name: 'tituloAdjuntos',
      label: 'Encabezado de adjuntos (ej. «Horarios por grupo» o «Listados»)',
      type: 'text',
      localized: true,
    },
    {
      name: 'adjuntos',
      label: 'Documentos adjuntos (PDF — activar Modo Tablón RGPD si incluyen listados nominales)',
      type: 'relationship',
      relationTo: 'documentos',
      hasMany: true,
    },
    {
      name: 'enlacesRelacionados',
      label: 'Enlaces relacionados al pie del aviso',
      type: 'array',
      localized: true,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', label: 'Texto del enlace', type: 'text', required: true, admin: { width: '50%' } },
            { name: 'url', label: 'URL interna o externa', type: 'text', required: true, admin: { width: '50%' } },
          ],
        },
      ],
    },
    {
      name: 'destacado',
      label: 'Destacado (alimenta el módulo permanente del Tablón y la portada)',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'publishedAt',
      label: 'Fecha de publicación',
      type: 'date',
      admin: { position: 'sidebar' },
    },
    {
      name: 'caducaAt',
      label: 'Vigente hasta (caducidad automática)',
      type: 'date',
      admin: {
        position: 'sidebar',
        description: 'Superada esta fecha, el aviso sale del módulo permanente y de la portada.',
      },
    },
    origenMigracionField(),
  ],
}
