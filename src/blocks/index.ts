import type { Block } from 'payload'
import { linkFields } from '@/fields/link'

const TextoRico: Block = {
  slug: 'textoRico',
  labels: { singular: 'Texto', plural: 'Textos' },
  fields: [{ name: 'contenido', type: 'richText', localized: true }],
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
  labels: { singular: 'Lista de documentos', plural: 'Listas de documentos' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    {
      name: 'modo',
      type: 'radio',
      defaultValue: 'filtro',
      options: [
        { label: 'Por filtro', value: 'filtro' },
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
          options: ['institucional', 'normativa', 'formulario', 'horario', 'calendario', 'plan-estudios', 'folleto', 'protocolo'],
        },
        {
          name: 'soloCursoVigente',
          label: 'Solo curso vigente',
          type: 'checkbox',
          defaultValue: true,
        },
      ],
    },
  ],
}

const ListaPosts: Block = {
  slug: 'listaPosts',
  labels: { singular: 'Lista de noticias', plural: 'Listas de noticias' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    {
      type: 'row',
      fields: [
        { name: 'blog', type: 'relationship', relationTo: 'blogs' },
        { name: 'categoria', type: 'relationship', relationTo: 'categorias' },
        { name: 'area', type: 'relationship', relationTo: 'areas' },
        { name: 'limite', type: 'number', defaultValue: 6, min: 1, max: 24 },
      ],
    },
  ],
}

const ListaCiclos: Block = {
  slug: 'listaCiclos',
  labels: { singular: 'Lista de ciclos', plural: 'Listas de ciclos' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    { name: 'area', type: 'relationship', relationTo: 'areas' },
  ],
}

const ListaTramites: Block = {
  slug: 'listaTramites',
  labels: { singular: 'Lista de trámites', plural: 'Listas de trámites' },
  fields: [
    { name: 'titulo', type: 'text', localized: true },
    {
      name: 'categoria',
      type: 'select',
      options: ['matricula', 'becas', 'evaluacion', 'titulos-certificados', 'expediente', 'acceso'],
    },
  ],
}

const Galeria: Block = {
  slug: 'galeria',
  labels: { singular: 'Galería', plural: 'Galerías' },
  fields: [{ name: 'imagenes', type: 'upload', relationTo: 'media', hasMany: true, required: true }],
}

const Acordeon: Block = {
  slug: 'acordeon',
  labels: { singular: 'Acordeón / FAQ', plural: 'Acordeones' },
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
  labels: { singular: 'Tarjetas de enlaces', plural: 'Tarjetas de enlaces' },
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
  labels: { singular: 'Lista de centros asociados', plural: 'Listas de centros asociados' },
  fields: [{ name: 'titulo', type: 'text', localized: true }],
}

export const pageBlocks: Block[] = [
  Hero,
  TextoRico,
  ListaDocumentos,
  ListaPosts,
  ListaCiclos,
  ListaTramites,
  Galeria,
  Acordeon,
  Enlaces,
  ListaPartners,
]
