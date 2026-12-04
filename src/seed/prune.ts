/**
 * Leaves the database with only the current state of the imported content (data/wp/):
 *
 *   1. Demo content that has no counterpart on the real site (see DEMO below).
 *   2. Old versions: each document keeps its latest version and its latest published one.
 *   3. Images and PDFs that nothing references any more (fields, rich text, links, globals).
 *   4. Files under uploads/ that belong to no media/documentos record (local storage only).
 *   5. Entries of data/wp/uploaded.json pointing at records that no longer exist.
 *
 * Run on its own with `pnpm db:prune [--dry-run]`; `pnpm seed:wp` runs it at the end.
 */
import { sql } from '@payloadcms/db-postgres'
import { existsSync } from 'node:fs'
import { readdir, readFile, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import type { Payload } from 'payload'
import { MEDIA_STORAGE } from '../lib/storage'

/** What the demo seeds (seed/index.ts, demo.ts, demo-secciones.ts) create and artediez.es lacks. */
const DEMO = {
  proyectos: ['cuaderno-de-campo-urbano', 'tipos-de-barrio', 'silla-plegable-pliega', 'pabellon-de-sombras', 'coleccion-marea', 'luz-de-invierno'],
  partners: [
    'Malta College of Arts, Science and Technology',
    'Escola Superior de Artes e Design',
    'Accademia di Belle Arti di Bologna',
    'Hochschule für Gestaltung',
  ],
  categorias: ['premios', 'premios-de-alumnos'],
  areas: ['artes-del-libro'],
}

const UPLOADED_MAP = path.resolve('data/wp/uploaded.json')

type Options = { dryRun?: boolean; log?: (m: string) => void }
type Row = Record<string, unknown>

export async function pruneDatabase(payload: Payload, { dryRun = false, log = console.log }: Options = {}) {
  const db = (payload.db as unknown as { drizzle: { execute: (q: unknown) => Promise<{ rows: Row[] }> } }).drizzle
  const q = async <T = Row,>(query: unknown) => (await db.execute(query)).rows as T[]
  const ctx = { disableRevalidate: true }
  const verb = dryRun ? 'would delete' : 'deleted'

  /* ---------------------------------------------------------------- 1. demo content */

  const fromData = new Set<string>() // `${collection}:${id}` of every file the importer uploaded
  if (existsSync(UPLOADED_MAP)) {
    for (const [key, id] of Object.entries(JSON.parse(await readFile(UPLOADED_MAP, 'utf8')) as Record<string, number>))
      fromData.add(`${key.split(':')[0]}:${id}`)
  }

  const demo = async (collection: 'proyectos' | 'partners' | 'categorias' | 'areas', field: string, values: string[]) => {
    const { docs } = await payload.find({ collection, where: { [field]: { in: values } }, limit: 100, depth: 0, draft: true, pagination: false })
    return docs.map((d) => d.id as number)
  }
  const proyectos = await demo('proyectos', 'slug', DEMO.proyectos)
  const partners = await demo('partners', 'nombre', DEMO.partners)
  // A demo taxonomy term goes only when nothing real uses it.
  const inUse = async (collection: 'posts' | 'ciclos' | 'blogs', field: string, id: number) =>
    (await payload.count({ collection, where: { [field]: { equals: id } } })).totalDocs > 0
  const categorias: number[] = []
  for (const id of await demo('categorias', 'slug', DEMO.categorias)) if (!(await inUse('posts', 'categorias', id))) categorias.push(id)
  const areas: number[] = []
  for (const id of await demo('areas', 'slug', DEMO.areas))
    if (!(await inUse('ciclos', 'area', id)) && !(await inUse('posts', 'areas', id)) && !(await inUse('blogs', 'area', id))) areas.push(id)

  // Home page images that were not imported (the demo's placeholders).
  const portada = await payload.findGlobal({ slug: 'portada', depth: 0 })
  const ids = (v: unknown) => ((v as (number | { id: number })[] | null | undefined) ?? []).map((x) => (typeof x === 'object' ? x.id : x))
  const keep = (list: number[]) => list.filter((id) => fromData.has(`media:${id}`))
  const slides = ids(portada.slides)
  const cabeceras = ids(portada.cabeceras)
  const portadaDemo = slides.length - keep(slides).length + cabeceras.length - keep(cabeceras).length

  log(
    `demo: ${verb} ${proyectos.length} proyectos, ${partners.length} partners, ${categorias.length} categorías, ` +
      `${areas.length} áreas, ${portadaDemo} imágenes de portada`,
  )
  if (!dryRun) {
    if (proyectos.length) await payload.delete({ collection: 'proyectos', where: { id: { in: proyectos } }, context: ctx })
    if (partners.length) await payload.delete({ collection: 'partners', where: { id: { in: partners } }, context: ctx })
    if (categorias.length) await payload.delete({ collection: 'categorias', where: { id: { in: categorias } }, context: ctx })
    if (areas.length) await payload.delete({ collection: 'areas', where: { id: { in: areas } }, context: ctx })
    if (portadaDemo)
      await payload.updateGlobal({ slug: 'portada', data: { slides: keep(slides), cabeceras: keep(cabeceras) }, context: ctx })
  }

  /* ---------------------------------------------------------------- 2. old versions */

  const versionTables = (
    await q<{ t: string }>(sql`select table_name t from information_schema.tables where table_schema = 'public' and table_name ~ '^_[a-z_]+_v$'`)
  ).map((r) => r.t)
  for (const t of versionTables) {
    const table = sql.identifier(t)
    // Per document: the newest version, and the newest published one (what the site serves).
    const keepIds = sql`
      select id from (select distinct on (parent_id) id from ${table} order by parent_id, latest desc nulls last, updated_at desc, id desc) a
      union
      select id from (select distinct on (parent_id) id from ${table} where version__status = 'published' order by parent_id, updated_at desc, id desc) b`
    const [{ n }] = await q<{ n: number }>(sql`select count(*)::int n from ${table} where id not in (${keepIds})`)
    if (n) log(`${t}: ${verb} ${n} old versions`)
    if (n && !dryRun) await q(sql`delete from ${table} where id not in (${keepIds})`)
  }

  /* ---------------------------------------------------------------- 3. unreferenced uploads */

  // Every foreign key to media/documentos, except the uploads' own locale rows and admin bookkeeping.
  const fks = await q<{ tbl: string; col: string; target: string }>(sql`
    select c.conrelid::regclass::text tbl, a.attname col, c.confrelid::regclass::text target
    from pg_constraint c join pg_attribute a on a.attrelid = c.conrelid and a.attnum = any (c.conkey)
    where c.contype = 'f' and c.confrelid::regclass::text in ('media', 'documentos')
      and a.attname <> '_parent_id' and c.conrelid::regclass::text not like 'payload\\_%'`)
  const used = { media: new Set<number>(), documentos: new Set<number>() }
  for (const { tbl, col, target } of fks) {
    const rows = await q<{ id: number }>(sql`select distinct ${sql.identifier(col)} id from ${sql.identifier(tbl)} where ${sql.identifier(col)} is not null`)
    for (const r of rows) used[target as 'media' | 'documentos'].add(Number(r.id))
  }

  // Rich text and other JSON: upload nodes by id, and links to files by their file name.
  const jsonCols = await q<{ tbl: string; col: string }>(sql`
    select table_name tbl, column_name col from information_schema.columns
    where table_schema = 'public' and data_type = 'jsonb' and table_name not like 'payload\\_%'`)
  let text = ''
  for (const { tbl, col } of jsonCols) {
    const rows = await q<{ t: string }>(sql`select ${sql.identifier(col)}::text t from ${sql.identifier(tbl)} where ${sql.identifier(col)} is not null`)
    for (const r of rows) text += r.t + '\n'
  }
  for (const m of text.matchAll(/"type": "upload", "value": (\d+)[^\n]*?"relationTo": "(media|documentos)"/g))
    used[m[2] as 'media' | 'documentos'].add(Number(m[1]))
  // Menus, buttons and link fields hold plain URLs (/api/<collection>/file/<name>).
  const urlCols = await q<{ tbl: string; col: string }>(sql`
    select table_name tbl, column_name col from information_schema.columns
    where table_schema = 'public' and data_type in ('character varying', 'text') and column_name ~ '(^|_)url$'
      and table_name not in ('media', 'documentos', 'candidaturas') and table_name not like 'payload\\_%'`)
  for (const { tbl, col } of urlCols) {
    const rows = await q<{ t: string }>(sql`select ${sql.identifier(col)} t from ${sql.identifier(tbl)} where ${sql.identifier(col)} like '%/file/%'`)
    for (const r of rows) text += r.t + '\n'
  }

  const records: Record<'media' | 'documentos', { id: number; files: string[] }[]> = { media: [], documentos: [] }
  for (const r of await q<Row>(sql`select id, filename, sizes_thumbnail_filename, sizes_card_filename, sizes_hero_filename from media`))
    records.media.push({ id: Number(r.id), files: [r.filename, r.sizes_thumbnail_filename, r.sizes_card_filename, r.sizes_hero_filename].filter(Boolean) as string[] })
  for (const r of await q<Row>(sql`select id, filename from documentos`)) records.documentos.push({ id: Number(r.id), files: [r.filename as string].filter(Boolean) })

  const linked = (files: string[]) => files.some((f) => text.includes(`/file/${f}`) || text.includes(`/file/${encodeURIComponent(f)}`))
  for (const collection of ['media', 'documentos'] as const) {
    const orphans = records[collection].filter((r) => !used[collection].has(r.id) && !linked(r.files)).map((r) => r.id)
    log(`${collection}: ${verb} ${orphans.length} of ${records[collection].length} unreferenced`)
    if (orphans.length && !dryRun) {
      await payload.delete({ collection, where: { id: { in: orphans } }, context: ctx })
      records[collection] = records[collection].filter((r) => !orphans.includes(r.id))
    }
  }

  /* ---------------------------------------------------------------- 4. stray files */

  if (MEDIA_STORAGE === 'local') {
    for (const collection of ['media', 'documentos'] as const) {
      const dir = path.resolve('uploads', collection)
      if (!existsSync(dir)) continue
      const known = new Set(records[collection].flatMap((r) => r.files))
      const stray = (await readdir(dir)).filter((f) => !f.startsWith('.') && !known.has(f))
      log(`uploads/${collection}: ${verb} ${stray.length} files without a record`)
      if (!dryRun) for (const f of stray) await unlink(path.join(dir, f))
    }
  }

  /* ---------------------------------------------------------------- 5. import map */

  if (existsSync(UPLOADED_MAP)) {
    const map = JSON.parse(await readFile(UPLOADED_MAP, 'utf8')) as Record<string, number>
    const alive = { media: new Set(records.media.map((r) => r.id)), documentos: new Set(records.documentos.map((r) => r.id)) }
    const stale = Object.keys(map).filter((k) => !alive[k.split(':')[0] as 'media' | 'documentos']?.has(map[k]))
    log(`data/wp/uploaded.json: ${verb} ${stale.length} stale entries`)
    if (stale.length && !dryRun) {
      for (const k of stale) delete map[k]
      await writeFile(UPLOADED_MAP, JSON.stringify(map, null, 1))
    }
  }
}
