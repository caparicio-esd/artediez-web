#!/usr/bin/env node
/**
 * Downloads the current artediez.es content (WordPress multisite + WPML) through its public
 * REST API into data/wp/*.json, so the importer (src/seed/import-wp.ts) can run repeatedly
 * without hitting the live site. Only public, published content is read.
 *
 *   node scripts/wp-export.mjs            # every site
 *   node scripts/wp-export.mjs --refresh  # re-download files that already exist
 *
 * Output (one folder per site: "main" plus each area blog):
 *   data/wp/<site>/{posts,pages,categories,tags,media}.json   and   data/wp/main/pages-en.json
 * Media metadata is limited to the items referenced by the exported content.
 */
import { existsSync } from 'node:fs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'

const BASE = 'https://artediez.es'
export const SITES = ['main', 'international', 'industrial', 'moda', 'interiores', 'grafico', 'blog-alumnos']
const OUT = path.resolve('data/wp')
const refresh = process.argv.includes('--refresh')
const UA = 'artediez-web content migration'

const api = (site) => `${BASE}${site === 'main' ? '' : `/${site}`}/wp-json/wp/v2`

async function get(url, tries = 3) {
  for (let i = 1; ; i++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } })
      if (!res.ok) throw new Error(`${res.status} ${url}`)
      return { json: await res.json(), headers: res.headers }
    } catch (err) {
      if (i >= tries) throw err
      await new Promise((r) => setTimeout(r, 1000 * i))
    }
  }
}

/** Every item of a collection endpoint, following X-WP-TotalPages. */
async function all(url) {
  const sep = url.includes('?') ? '&' : '?'
  const first = await get(`${url}${sep}per_page=100&page=1`)
  const pages = Number(first.headers.get('x-wp-totalpages') || 1)
  const items = [...first.json]
  for (let p = 2; p <= pages; p++) items.push(...(await get(`${url}${sep}per_page=100&page=${p}`)).json)
  return items
}

async function save(site, name, load) {
  const file = path.join(OUT, site, `${name}.json`)
  if (existsSync(file) && !refresh) return JSON.parse(await readFile(file, 'utf8'))
  const data = await load()
  await mkdir(path.dirname(file), { recursive: true })
  await writeFile(file, JSON.stringify(data, null, 1))
  console.log(`${site}/${name}: ${data.length}`)
  return data
}

/** IDs of attachments referenced as featured images or as wp-image-<id> classes in the HTML. */
function referencedMedia(items) {
  const ids = new Set()
  for (const it of items) {
    if (it.featured_media) ids.add(it.featured_media)
    for (const m of (it.content?.rendered ?? '').matchAll(/wp-image-(\d+)/g)) ids.add(Number(m[1]))
  }
  return [...ids]
}

for (const site of SITES) {
  const root = api(site)
  const posts = await save(site, 'posts', () => all(`${root}/posts?status=publish`))
  const pages = site === 'main' ? await save(site, 'pages', () => all(`${root}/pages?status=publish`)) : []
  if (site === 'main') await save(site, 'pages-en', () => all(`${root}/pages?status=publish&lang=en`))
  await save(site, 'categories', () => all(`${root}/categories`))
  await save(site, 'tags', () => all(`${root}/tags`))
  await save(site, 'media', async () => {
    const ids = referencedMedia([...posts, ...pages])
    const out = []
    for (let i = 0; i < ids.length; i += 100) {
      const chunk = ids.slice(i, i + 100)
      out.push(...(await get(`${root}/media?per_page=100&include=${chunk.join(',')}`)).json)
    }
    return out
  })
}
// The home page slider is theme markup, not REST content: keep the HTML for the importer.
const homeFile = path.join(OUT, 'home.html')
if (!existsSync(homeFile) || refresh) {
  const res = await fetch(`${BASE}/`, { headers: { 'User-Agent': UA } })
  await writeFile(homeFile, await res.text())
  console.log('home.html')
}
console.log('done →', OUT)
