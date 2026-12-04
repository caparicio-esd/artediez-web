import type { Field } from 'payload'

/** Internal (to a document) or external (URL) link. */
export const linkFields: Field[] = [
  { name: 'label', label: 'Texto', type: 'text', required: true, localized: true },
  {
    type: 'row',
    fields: [
      {
        name: 'tipo',
        type: 'radio',
        defaultValue: 'interno',
        options: [
          { label: 'Interno', value: 'interno' },
          { label: 'Externo', value: 'externo' },
        ],
      },
      {
        name: 'referencia',
        type: 'relationship',
        relationTo: ['pages', 'posts', 'ciclos', 'tramites'],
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
