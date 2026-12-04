import { s3Storage } from '@payloadcms/storage-s3'
import type { Plugin } from 'payload'

/**
 * Where uploaded files (images, PDFs, CVs) live, chosen with MEDIA_STORAGE:
 *
 * - `local` (default): on disk, under uploads/<collection> (not in git).
 * - `s3`: in an S3-compatible bucket (AWS S3, Cloudflare R2, MinIO…), one folder per collection:
 *   media/, documentos/, candidaturas/. `pnpm media:sync` copies the local files there.
 *
 * Files are served through Payload (/api/<collection>/file/…) in both modes, so access control
 * keeps working (CVs stay private). With S3_PUBLIC_URL set, public images and PDFs link straight
 * to the bucket or its CDN instead.
 *
 * The plugin is always registered with `alwaysInsertFields`, so the `prefix` column exists in both
 * modes and switching MEDIA_STORAGE never changes the database schema.
 */

export const MEDIA_STORAGE = (process.env.MEDIA_STORAGE || 'local').toLowerCase() as 'local' | 's3'

if (!['local', 's3'].includes(MEDIA_STORAGE))
  throw new Error(`MEDIA_STORAGE must be "local" or "s3" (got "${process.env.MEDIA_STORAGE}")`)

const required = ['S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'] as const
if (MEDIA_STORAGE === 's3') {
  const missing = required.filter((k) => !process.env[k])
  if (missing.length) throw new Error(`MEDIA_STORAGE=s3 needs ${missing.join(', ')}`)
}

/** S3 client settings, shared with scripts/media-sync.ts. */
export const s3Config = () => ({
  bucket: process.env.S3_BUCKET || '',
  config: {
    region: process.env.S3_REGION || 'auto', // "auto" is what R2 expects
    endpoint: process.env.S3_ENDPOINT || undefined, // empty = AWS
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true', // MinIO
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    },
  },
})

/** Folder (key prefix) of each upload collection in the bucket; same names as under uploads/. */
export const STORAGE_PREFIXES = {
  media: 'media',
  documentos: 'documentos',
  candidaturas: 'candidaturas',
} as const

const publicUrl = process.env.S3_PUBLIC_URL?.replace(/\/$/, '')

/** Public files may skip Payload and link to the bucket/CDN; CVs never do. */
const publicCollection = (prefix: string) =>
  publicUrl
    ? {
        prefix,
        disablePayloadAccessControl: true as const,
        generateFileURL: ({ filename, prefix: p }: { filename: string; prefix?: string }) =>
          `${publicUrl}/${p || prefix}/${encodeURIComponent(filename)}`,
      }
    : { prefix }

export const mediaStorage = (): Plugin =>
  s3Storage({
    enabled: MEDIA_STORAGE === 's3',
    alwaysInsertFields: true,
    ...s3Config(),
    collections: {
      media: publicCollection(STORAGE_PREFIXES.media),
      documentos: publicCollection(STORAGE_PREFIXES.documentos),
      candidaturas: { prefix: STORAGE_PREFIXES.candidaturas },
    },
  })
