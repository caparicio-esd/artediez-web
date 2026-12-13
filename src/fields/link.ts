import type { Field } from 'payload'

/** Internal (polymorphic to a public collection) or external (URL) link. */
export const linkFields: Field[] = [
  { name: 'label', label: 'Texto', type: 'text', required: true, localized: true },
  {
    type: 'row',
    fields: [
      {
        name: 'tipo',
        type: 'radio',
        enumName: 'enum_link_tipo',
        defaultValue: 'interno',
        options: [
          { label: 'Interno', value: 'interno' },
          { label: 'Externo', value: 'externo' },
        ],
      },
      {
        name: 'referencia',
        type: 'relationship',
        relationTo: [
          'pages',
          'programas-reglados',
          'tramites',
          'avisos',
          'actualidad',
          'proyectos',
          'espacios',
          'cursos-cortos',
        ],
        admin: { condition: (_, sibling) => sibling?.tipo === 'interno' },
      },
      {
        name: 'url',
        type: 'text',
        admin: { condition: (_, sibling) => sibling?.tipo === 'externo' },
      },
    ],
  },
]
