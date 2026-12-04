/** Tiny Lexical document builder for the seeds (paragraphs, bold, links, lists, images). */

type Node = Record<string, unknown>
type Inline = string | Node

const base = { direction: 'ltr' as const, format: '' as const, indent: 0, version: 1 }

export const t = (text: string, format = 0): Node => ({
  type: 'text',
  text,
  format,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
export const b = (text: string) => t(text, 1)
export const i = (text: string) => t(text, 2)

export const a = (url: string, ...children: Inline[]): Node => ({
  ...base,
  type: 'link',
  version: 3,
  fields: { linkType: 'custom', url, newTab: /^https?:/.test(url) },
  children: children.map(inline),
})

const inline = (c: Inline): Node => (typeof c === 'string' ? t(c) : c)

export const p = (...children: Inline[]): Node => ({ ...base, type: 'paragraph', textFormat: 0, children: children.map(inline) })
export const h = (tag: 'h2' | 'h3', text: string): Node => ({ ...base, type: 'heading', tag, children: [t(text)] })

export const ul = (...items: Inline[][]): Node => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  start: 1,
  tag: 'ul',
  children: items.map((children, k) => ({ ...base, type: 'listitem', value: k + 1, children: children.map(inline) })),
})

export const img = (id: number): Node => ({ type: 'upload', version: 3, format: '', relationTo: 'media', value: id, fields: null })

export const doc = (...children: Node[]) => ({ root: { ...base, type: 'root', children } })
