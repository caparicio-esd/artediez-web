import { revalidateTag } from 'next/cache'
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from 'payload'

/**
 * Invalidates Next's cache for a collection:
 *   - `<collection>`          → listings
 *   - `<collection>:<slug>`   → detail page
 * Skipped with `context.disableRevalidate` (seeds, scripts) or outside the Next runtime.
 */
const safeRevalidate = (tags: string[], logger: { warn: (m: string) => void }) => {
  for (const tag of tags) {
    try {
      revalidateTag(tag, { expire: 0 })
    } catch {
      logger.warn(`revalidateTag("${tag}") omitido: fuera del runtime de Next`)
      return
    }
  }
}

type Doc = { id: number | string; slug?: string | null; _status?: 'draft' | 'published' | null }

export const revalidateCollection = (collection: string) => {
  const afterChange: CollectionAfterChangeHook<Doc> = ({ doc, previousDoc, req, context }) => {
    if (context.disableRevalidate) return doc
    const isPublished = !doc._status || doc._status === 'published'
    const wasPublished = previousDoc?._status === 'published'
    if (!isPublished && !wasPublished) return doc // never-published draft: nothing to invalidate

    const tags = [collection]
    if (doc.slug) tags.push(`${collection}:${doc.slug}`)
    if (previousDoc?.slug && previousDoc.slug !== doc.slug) tags.push(`${collection}:${previousDoc.slug}`)
    safeRevalidate(tags, req.payload.logger)
    return doc
  }

  const afterDelete: CollectionAfterDeleteHook<Doc> = ({ doc, req, context }) => {
    if (context.disableRevalidate) return doc
    safeRevalidate([collection, ...(doc?.slug ? [`${collection}:${doc.slug}`] : [])], req.payload.logger)
    return doc
  }

  return { afterChange: [afterChange], afterDelete: [afterDelete] }
}

export const revalidateGlobal =
  (slug: string): GlobalAfterChangeHook =>
  ({ doc, req, context }) => {
    if (!context.disableRevalidate) safeRevalidate([`global:${slug}`], req.payload.logger)
    return doc
  }
