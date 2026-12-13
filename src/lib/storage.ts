import { s3Storage } from '@payloadcms/storage-s3'
import type { Plugin } from 'payload'

/**
 * Storage configuration for uploaded files (`media`, `documentos`, `candidaturas`).
 *
 * Note: `documentos` and `candidaturas` are ALWAYS served through Payload's `/api/<collection>/file/…`
 * handler even when `S3_PUBLIC_URL` is configured, so that RGPD Bulletin Board expiration
 * (`esTablonRgpd` + `caducaPublicacionAt`) and private CV access rules are strictly enforced.
 */

export const MEDIA_STORAGE = (process.env.MEDIA_STORAGE || 'local').toLowerCase() as 'local' | 's3'

if (!['local', 's3'].includes(MEDIA_STORAGE))
  throw new Error(`MEDIA_STORAGE must be "local" or "s3" (got "${process.env.MEDIA_STORAGE}")`)

const required = ['S3_BUCKET', 'S3_ACCESS_KEY_ID', 'S3_SECRET_ACCESS_KEY'] as const
if (MEDIA_STORAGE === 's3') {
  const missing = required.filter((k) => !process.env[k])
  if (missing.length) throw new Error(`MEDIA_STORAGE=s3 needs ${missing.join(', ')}`)
}

export const s3Config = () => ({
  bucket: process.env.S3_BUCKET || '',
  config: {
    region: process.env.S3_REGION || 'auto',
    endpoint: process.env.S3_ENDPOINT || undefined,
    forcePathStyle: process.env.S3_FORCE_PATH_STYLE === 'true',
    credentials: {
      accessKeyId: process.env.S3_ACCESS_KEY_ID || '',
      secretAccessKey: process.env.S3_SECRET_ACCESS_KEY || '',
    },
  },
})

export const STORAGE_PREFIXES = {
  media: 'media',
  documentos: 'documentos',
  candidaturas: 'candidaturas',
} as const

const publicUrl = process.env.S3_PUBLIC_URL?.replace(/\/$/, '')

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
      documentos: { prefix: STORAGE_PREFIXES.documentos },
      candidaturas: { prefix: STORAGE_PREFIXES.candidaturas },
    },
  })
