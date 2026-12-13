import type { Block } from 'payload'
import { TIPOS_ACTUALIDAD } from '@/collections/cultura'
import { MOMENTOS_CURSO, TIPOS_TABLON } from '@/collections/secretaria'
import { TIPOS_DOCUMENTO } from '@/collections/uploads'
import { linkFields } from '@/fields/link'

const TextoRico: Block = {
  slug: 'textoRico',
  labels: { singular: 'Texto', plural: 'Textos' },
  fields: [{ name: 'contenido', type: 'richText', localized: true }],
}

const FichaDatos: Block = {
  slug: 'fichaDatos',
  dbName: 'blk_ficha',
  labels: { singular: 'Ficha (filas etiqueta / valor)', plural: 'Fichas (etiqueta / valor)' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    {
      name: 'filas',
      label: 'Filas con filete (etiqueta y valor)',
      type: 'array',
      localized: true,
      required: true,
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
  ],
}

const Hero: Block = {
  slug: 'hero',
  labels: { singular: 'Cabecera', plural: 'Cabeceras' },
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    { name: 'subtitulo', type: 'textarea', localized: true },
    { name: 'imagen', type: 'upload', relationTo: 'media' },
  ],
}

const ListaDocumentos: Block = {
  slug: 'listaDocumentos',
  labels: { singular: 'Documentos PDF', plural: 'Listas de documentos PDF' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    {
      name: 'modo',
      type: 'radio',
      defaultValue: 'filtro',
      options: [
        { label: 'Por filtro automático', value: 'filtro' },
        { label: 'Selección manual', value: 'manual' },
      ],
    },
    {
      name: 'documentos',
      type: 'relationship',
      relationTo: 'documentos',
      hasMany: true,
      admin: { condition: (_, s) => s?.modo === 'manual' },
    },
    {
      type: 'row',
      admin: { condition: (_, s) => s?.modo === 'filtro' },
      fields: [
        {
          name: 'tipo',
          type: 'select',
          options: [...TIPOS_DOCUMENTO],
        },
        {
          name: 'soloVigentes',
          label: 'Solo versiones vigentes',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
  ],
}

const ListaActualidad: Block = {
  slug: 'listaActualidad',
  dbName: 'blk_act',
  labels: { singular: 'Lista de Actualidad o Tablón', plural: 'Listas de Actualidad o Tablón' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    {
      type: 'row',
      fields: [
        {
          name: 'fuente',
          label: 'Flujo',
          type: 'select',
          enumName: 'enum_blk_act_fuente',
          defaultValue: 'actualidad',
          options: [
            { label: 'Actualidad (/actualidad)', value: 'actualidad' },
            { label: 'Tablón (/tablon)', value: 'avisos' },
          ],
          admin: { width: '35%' },
        },
        {
          name: 'tipoActualidad',
          label: 'Filtrar tipo Actualidad',
          type: 'select',
          enumName: 'enum_blk_act_tipo',
          options: [...TIPOS_ACTUALIDAD],
          admin: { width: '35%', condition: (_, s) => s?.fuente !== 'avisos' },
        },
        {
          name: 'tipoTablon',
          label: 'Filtrar tipo Tablón',
          type: 'select',
          enumName: 'enum_blk_act_tablon',
          options: [...TIPOS_TABLON],
          admin: { width: '35%', condition: (_, s) => s?.fuente === 'avisos' },
        },
        { name: 'limite', type: 'number', defaultValue: 6, min: 1, max: 24, admin: { width: '30%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'familia', type: 'relationship', relationTo: 'familias', admin: { width: '50%' } },
        {
          name: 'soloInternacional',
          label: 'Solo entradas de Internacional / Erasmus+',
          type: 'checkbox',
          defaultValue: false,
          admin: { width: '50%', condition: (_, s) => s?.fuente !== 'avisos' },
        },
      ],
    },
  ],
}

const ListaProgramas: Block = {
  slug: 'listaProgramas',
  labels: { singular: 'Lista de ciclos', plural: 'Listas de ciclos' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    { name: 'familia', type: 'relationship', relationTo: 'familias' },
  ],
}

const ListaTramites: Block = {
  slug: 'listaTramites',
  dbName: 'blk_tram',
  labels: { singular: 'Lista de trámites', plural: 'Listas de trámites' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    {
      name: 'momentoCurso',
      label: 'Momento del curso',
      type: 'select',
      enumName: 'enum_blk_tram_mom',
      options: [...MOMENTOS_CURSO],
    },
  ],
}

const Galeria: Block = {
  slug: 'galeria',
  labels: { singular: 'Imagen o galería (3:2 / 2:3)', plural: 'Imágenes y galerías' },
  fields: [{ name: 'imagenes', type: 'upload', relationTo: 'media', hasMany: true, required: true }],
}

const Acordeon: Block = {
  slug: 'acordeon',
  labels: { singular: 'Acordeón / Preguntas frecuentes', plural: 'Acordeones' },
  fields: [
    {
      name: 'items',
      type: 'array',
      fields: [
        { name: 'pregunta', type: 'text', required: true, localized: true },
        { name: 'respuesta', type: 'richText', localized: true },
      ],
    },
  ],
}

const Enlaces: Block = {
  slug: 'enlaces',
  labels: { singular: 'Lista de enlaces', plural: 'Listas de enlaces' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    {
      name: 'items',
      type: 'array',
      fields: [...linkFields, { name: 'descripcion', type: 'textarea', localized: true }],
    },
  ],
}

const ListaPartners: Block = {
  slug: 'listaPartners',
  labels: { singular: 'Lista de centros asociados Erasmus+', plural: 'Listas de centros asociados' },
  fields: [{ name: 'titulo', type: 'text', localized: true }],
}

export const pageBlocks: Block[] = [
  Hero,
  TextoRico,
  FichaDatos,
  ListaDocumentos,
  ListaActualidad,
  ListaProgramas,
  ListaTramites,
  Galeria,
  Acordeon,
  Enlaces,
  ListaPartners,
]
