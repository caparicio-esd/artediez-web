import type { Field } from 'payload'

export const slugify = (input: string): string =>
  input
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

/** Slug field generated from `from` when left empty. */
export const slugField = (from = 'titulo', opts: { unique?: boolean } = {}): Field => ({
  name: 'slug',
  type: 'text',
  index: true,
  unique: opts.unique ?? true,
  required: true,
  admin: {
    position: 'sidebar',
    description: 'Se genera automáticamente desde el título si se deja vacío.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim()) return slugify(value)
        const source = data?.[from]
        return typeof source === 'string' && source.trim() ? slugify(source) : value
      },
    ],
  },
})
