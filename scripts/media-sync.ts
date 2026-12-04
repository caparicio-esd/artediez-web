/**
 * Copies the uploaded files on disk (uploads/<collection>/…) to the S3/R2 bucket configured in
 * .env, under the same keys the storage adapter reads (<collection>/<filename>). Files already in
 * the bucket with the same size are skipped, so it can be re-run safely. Nothing is deleted.
 *
 *   pnpm media:sync            # copy what is missing
 *   pnpm media:sync --dry-run  # only list what would be copied
 *
 * Works whatever MEDIA_STORAGE says, so the bucket can be filled before switching to it.
 */
import { HeadObjectCommand, PutObjectCommand, S3Client } from '@aws-sdk/client-s3'
import { createReadStream } from 'node:fs'
import { readdir, stat } from 'node:fs/promises'
import path from 'node:path'
import { STORAGE_PREFIXES, s3Config } from '../src/lib/storage'

const dryRun = process.argv.includes('--dry-run')
const { bucket, config } = s3Config()
if (!bucket || !config.credentials.accessKeyId) {
  console.error(
    'Set S3_BUCKET, S3_ACCESS_KEY_ID and S3_SECRET_ACCESS_KEY (and S3_ENDPOINT for R2/MinIO).',
  )
  process.exit(1)
}
const s3 = new S3Client(config)

const TYPES: Record<string, string> = {
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.avif': 'image/avif',
  '.svg': 'image/svg+xml',
  '.pdf': 'application/pdf',
}

/** Size of the object in the bucket, or null if it isn't there. */
async function remoteSize(Key: string) {
  try {
    const head = await s3.send(new HeadObjectCommand({ Bucket: bucket, Key }))
    return head.ContentLength ?? 0
  } catch (e) {
    if ((e as { name?: string }).name === 'NotFound') return null
    throw e
  }
}

let copied = 0
let skipped = 0
for (const [collection, prefix] of Object.entries(STORAGE_PREFIXES)) {
  const dir = path.resolve('uploads', collection)
  const files = await readdir(dir).catch(() => [] as string[])
  for (const name of files) {
    const file = path.join(dir, name)
    const { size, isFile } = await stat(file).then((s) => ({ size: s.size, isFile: s.isFile() }))
    if (!isFile) continue
    const Key = `${prefix}/${name}`
    if ((await remoteSize(Key)) === size) {
      skipped++
      continue
    }
    if (dryRun) console.log(`would copy ${Key}`)
    else
      await s3.send(
        new PutObjectCommand({
          Bucket: bucket,
          Key,
          Body: createReadStream(file),
          ContentLength: size,
          ContentType: TYPES[path.extname(name).toLowerCase()] ?? 'application/octet-stream',
        }),
      )
    copied++
    if (!dryRun && copied % 100 === 0) console.log(`${copied} copied…`)
  }
}
console.log(
  `${dryRun ? 'Would copy' : 'Copied'} ${copied} files, ${skipped} already in the bucket.`,
)
process.exit(0)
