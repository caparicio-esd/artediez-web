/**
 * Prunes the database down to the current content: demo leftovers, old versions, unreferenced
 * images/PDFs, stray files under uploads/ and stale entries of data/wp/uploaded.json.
 * See src/seed/prune.ts for the details.
 *
 *   pnpm db:prune            # prune
 *   pnpm db:prune --dry-run  # only report what would go
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import { pruneDatabase } from '../src/seed/prune'

const payload = await getPayload({ config })
await pruneDatabase(payload, {
  dryRun: process.argv.includes('--dry-run'),
  log: (m) => payload.logger.info(`[prune] ${m}`),
})
process.exit(0)
