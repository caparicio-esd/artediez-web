# artediez-web

New website for the Escuela de Arte Número Diez: **Payload CMS 3 + Next.js 16 + PostgreSQL** in a single app.
The public site reproduces the look of the current site (artediez.es), with all content managed from the CMS.

> The site and the admin UI are in Spanish; code, comments and docs are in English.

## Getting started

Requirements: Node 22+ (or 24), pnpm 10, and Docker (or a local Postgres).

```bash
cp .env.example .env               # then set PAYLOAD_SECRET: openssl rand -hex 32
pnpm install
pnpm db:up                         # Postgres 17 in Docker (localhost:5432)
pnpm seed                          # base data + admin user
pnpm dev                           # http://localhost:3000
```

- Site: http://localhost:3000
- Admin: http://localhost:3000/admin, with the credentials from `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` in `.env`
- GraphQL: `POST /api/graphql` (requires a JWT or an API key)

Without Docker: use Postgres.app or `brew install postgresql@17`, create the `artediez` user and database, and adjust `DATABASE_URL`.

Reseed from scratch: `SEED_FORCE=1 pnpm seed`.

### Server URL and ports

`NEXT_PUBLIC_SERVER_URL` should match the URL you actually serve on. Payload uses it for CORS and CSRF: a cookie-authenticated request (saving a document, logging out…) coming from an origin it does not trust is treated as anonymous, so logout silently fails and the session stays alive.

To make local work less fragile, when the server URL is `localhost` the origins `localhost:3000`–`3009` (and `127.0.0.1`) are trusted too (`src/payload.config.ts`). In any other environment only `NEXT_PUBLIC_SERVER_URL` and `EXTRA_ORIGINS` are trusted.

## Real content (import from artediez.es)

The current site is WordPress (multisite + WPML). Its public REST API is exported to a local cache and imported into Payload:

```bash
pnpm export:wp     # downloads posts, pages, categories and media metadata to data/wp/ (gitignored)
pnpm seed:wp       # imports them; images and PDFs are downloaded once and uploaded to media/documentos
```

Run `pnpm seed` and `pnpm seed:demo` first: the importer relies on the areas, blogs, menu and footer they create. It is idempotent (matches by slug/path and updates in place; `data/wp/uploaded.json` remembers uploaded files) and, unless you pass `--no-prune`, ends with a prune (below) that leaves only the imported content. `pnpm export:wp --refresh` re-downloads the JSON.

What it imports:

- **Pages** with the same nested paths as WordPress, the HTML converted to Lexical (tables included).
- **Courses**: each `/oferta-educativa/<area>/<ciclo>` page becomes a cycle, parsed into qualification, duration, ECTS, schedule, placements, careers, description and the **hours table** (modules).
- **Posts** of the main blog and the six area blogs, with their categories and featured image, plus **areas and cycles**. WordPress has no such taxonomy: they come from the blog (each area blog belongs to its area) and from the categories and tags named after a cycle or area (`ilustracion`, `escaparatismo`, `diseno-de-interiores`…; table in `src/seed/import-wp.ts`). Tags themselves are not imported. Pages have no taxonomy, in WordPress or here.
- **Original dates**: posts keep their WordPress publication date (`publishedAt`, also used in their URL), and posts, pages, cycles and files keep WordPress's creation and modification dates as `createdAt`/`updatedAt`. A post published from the admin without a date gets today's on its first publish.
- **Images** referenced by the content and **PDFs** linked from it (artediez.es and public bulletins), with links rewritten to the new URLs. Links to the site itself are stored relative (`/oferta-educativa/…`, `/api/documentos/file/…`); only external sites keep an absolute URL.
- **Home slider** images.
- **English pages** (WPML) into the `en` locale of the matching page or cycle, plus a redirect from each old English URL (`/en/courses/…`) to its new one. English pages with no Spanish counterpart are listed in the import log.

**Images and PDFs.** artediez.es answers automated requests for `wp-content/uploads` with an anti-bot page, so the importer cannot download most files (it checks each download's real type, skips the blocked ones and prints a count). Links to files it could not import keep their relative WordPress path (`/wp-content/uploads/…`), which `next.config.ts` redirects to `LEGACY_FILES_URL` (default `https://artediez.es`; empty = no redirect). Put a copy of the site's `wp-content/uploads` folder (hosting backup or FTP) in `data/wp/uploads/`, or point `WP_UPLOADS_DIR` at it, and run `pnpm seed:wp` again: files are then read from disk, with the same layout as on the server (`2024/05/x.jpg`, `sites/5/…` for the area blogs).

Not imported: navigation menus (not public in the API; the demo seed builds them), comments, tags, final projects and Erasmus partners (none on the current site's API).

**Pruning** (`pnpm db:prune`, `--dry-run` to only report; `pnpm seed:wp` runs it at the end; code in `src/seed/prune.ts`):

- removes the demo content with no counterpart on artediez.es: the six demo final projects, the four demo partners, the `premios` categories and the *Artes del Libro* area (only when nothing real uses them), and the placeholder images of the home slider and headers;
- keeps only the latest version of each document (plus its latest published one, if the latest is a draft);
- deletes images and PDFs that nothing references (fields, rich text, links), files under `uploads/` without a record, and stale entries of `data/wp/uploaded.json`.

Back up first if the admin has content of its own (`docker compose exec postgres pg_dump -U artediez -Fc artediez > backup.dump`): unreferenced uploads go too.

### Import status (December 2026)

Last run: 88 pages, 14 cycles with their hours tables, 735 posts across the seven blogs, 38 English pages and 65 redirects.

Known gaps:

- **Images and PDFs**: 4,213 of about 4,300 files could not be downloaded, almost all blocked by the anti-bot page. Missing images are dropped and PDF links still point at artediez.es. This is fixed by the uploads copy described above; no copy is available yet.
- **English pages without a Spanish counterpart**: `/en/home/admission/4`, `5`, `7`, `8`, `9` and `10` (schedules, placement allocation, objectives and academic structure, work experience…) are not imported. They need a matching Spanish page, or an entry in the `EN` table of `src/seed/import-wp.ts`.
- **Final projects** (`/proyectos`), **Erasmus partners** and the **home slider and headers** are empty: the demo was pruned and artediez.es has no data for them (the slider images are behind the anti-bot page). They are loaded from the admin, or by the importer once the uploads copy is available.
- **Dead links in the original content** (full list in the content report below): links point at posts that do not exist on artediez.es either, at the separate Paperback magazine site, or at Registrar's office pages under their old slugs. Examples (e.g. `/blog/premios/premio-a-la-excelencia-europea-2007`, `/blog/proceso-admision-2025-2026`, `/blog/proyectos/poemario-ilustrado-zaida-escobar-morales`). They 404 here too and must be fixed or removed in the CMS.
- **Live Preview** has been checked through the preview route, not yet visually inside the admin.

## Demo content (replica of artediez.es)

After `pnpm seed`, load the demo content:

```bash
pnpm seed:demo
```

It is **additive and idempotent**: it creates or updates by slug and deletes nothing, so it can be rerun. It loads:

- **Home page** (global): slider, the three intro columns, featured news and header images.
- **News** for the main blog (with card colour) and one post per area blog.
- **Photography cycle** in full, including the hours-per-subject table.
- **Area blogs** with their route (`international`, `industrial`, `moda`, `interiores`, `grafico`, `blog-alumnos`), menu and sidebar text.
- **Everything linked from the menu and footer** (`seed/demo-secciones.ts`): nested pages (School, Registry office, Admissions and requirements, Students, International and its subpages, Contact, legal pages, `/en`), five procedures, each area's cycles (without hours tables), six final projects, four partners and the news linked from the menu.
- **Menu and footer** (only when empty; `SEED_FORCE=1 pnpm seed:demo` overwrites them).
- Aligns area slugs with the current site's URLs (`diseno-grafico`, `area-de-diseno-industrial`, `diseno-de-interiores`, `diseno-de-moda`).

Images are abstract placeholders generated with `sharp` and texts are samples: nothing is downloaded from the current site.

Demo pages (same URLs as the current site):

| Page | URL |
|---|---|
| Home | `/` |
| News post | `/blog/admitidos-pfc-26-27-definitivos-e-instrucciones-de-matriculacion` |
| Cycle page | `/oferta-educativa/diseno-grafico/fotografia-artistica` |
| International blog post | `/international/2026/11/25/artediez-participa-en-las-jornadas-internacionales-de-mcast-en-malta` |
| Area blog index | `/international` |
| Courses · Area | `/oferta-educativa` · `/oferta-educativa/diseno-grafico` |
| News · Category | `/blog` · `/blog/category/actividades` |
| Final projects | `/proyectos` · `/proyectos?ciclo=mobiliario` · `/proyectos/tipos-de-barrio` |
| Nested page · Procedure | `/home/acceso/1-requisitos-de-acceso` · `/la-escuela-de-arte-numero-diez/secretaria/convalidar` |
| Search | `/buscar?s=horarios` |

Every internal link (menu, footer, sidebars and content) returns 200: 133 URLs checked by crawling the build from the home page.

Old prototype URLs (`/ciclos/<slug>`) and URLs with a wrong area or date redirect (308) to the canonical one.

### Caching

In production, front-end reads are cached with `unstable_cache` and invalidated by tag on publish (`hooks/revalidate.ts`). **There is no cache in development**, so changes made in the admin or by the seeds show up on reload.

Seeds run outside the server and cannot invalidate its cache. If a production build is already serving when you run a seed, the data cache (`.next/cache/fetch-cache`) keeps the old data, including 404s for pages that did not exist yet, **and it survives `pnpm build`**. Clear it after seeding:

```bash
rm -rf .next/cache/fetch-cache && pnpm build
```

## Preview and drafts

Pages, posts, cycles, projects and procedures have drafts with autosave.

- **Preview** (button in the document view) and **Live Preview** (the page beside the editor, refreshed on every autosave) open `/next/preview?collection=…&id=…&locale=…`. That route checks the admin session, turns on Next.js draft mode and redirects to the document's public URL. The target path is computed from the document, never taken from the query string.
- In draft mode the site reads the latest draft of every document and skips the cache; a yellow banner (hidden inside Live Preview) offers to leave it via `POST /next/exit-preview`.

## Languages

Spanish is served at the root and English under `/en` (`/en/blog/…`, `/en/oferta-educativa/…`). All front-end routes live under `app/(frontend)/[lang]`; `src/proxy.ts` rewrites unprefixed URLs to `/es/…` internally and redirects `/es/…` to the root.

- Content is localized in Payload (`es` default, `en` with fallback to Spanish), so an untranslated field shows the Spanish text.
- Interface strings are in `src/lib/i18n.ts`. Server components read the locale with `getLocale()` (`next/root-params`) and use the site `Link`, which adds the `/en` prefix.
- Old URLs stored in **Sistema → Redirecciones** are honoured by the catch-all route before it returns 404.

## Content explorer (`/next-ui`)

A second front end over the same data, for checking the information architecture rather than the design. It answers **the same paths as the public site** under `/next-ui` (`/next-ui/oferta-educativa/diseno-grafico/ilustracion`, `/next-ui/en/blog/…`), so any public URL can be inspected by adding the prefix.

- Each document shows **every field** it has in the database (properties, blocks, the cycle's hours table, deadlines…), its publish status and whether it has its own English version.
- A **Relations** panel lists what it is connected to: parent, children and sibling pages; blog, categories, areas and cycles of a post; the cycles, projects, documents and news of an area or cycle; lists configured in page blocks; links in its content; documents that link to it (searched in the rich text); and the menu entries that point at it.
- Explorer-only routes list each collection: `/next-ui/_/pages`, `/_/posts`, `/_/ciclos`, `/_/documentos`, `/_/media`, `/_/partners`… and `/next-ui/_/<collection>/<id>` shows a record with the documents that use it.
- Its own root layout and stylesheet (`app/(next-ui)/next-ui`), read straight from the Local API on every request (published documents, no cache). The proxy leaves `/next-ui` alone.

## Content report

`reports/informe-contenido.xlsx` is a spreadsheet with every public document and its Spanish/English status, plus every broken link, redirect and external link with the page it appears on. Rebuild it with the site running:

```bash
pnpm payload run scripts/content-inventory.ts data/report/inventory.json
python3 scripts/link-check.py http://localhost:3000 data/report/inventory.json data/report/links.json --external
python3 scripts/content-report.py data/report/inventory.json data/report/links.json reports/informe-contenido.xlsx
```

`content-inventory.ts` reads each document in both languages with fallback off, so it can tell a real translation from a missing one or a copy of the Spanish text. `link-check.py` crawls from every inventory URL in both languages, without following redirects, and requests external sites only with `--external` (never artediez.es). The spreadsheet's summary sheet uses formulas over the other sheets, so it updates if rows are edited.

## Media storage (`MEDIA_STORAGE`)

Uploaded files (images, PDFs and the CVs sent with job applications) can live in two places, chosen with `MEDIA_STORAGE` in `.env`:

| Value | Where | When |
|---|---|---|
| `local` (default) | On disk, `uploads/media`, `uploads/documentos`, `uploads/candidaturas` (not in git) | Development, or a single server with a persistent volume |
| `s3` | An S3-compatible bucket (Cloudflare R2, AWS S3, MinIO), folders `media/`, `documentos/`, `candidaturas/` | Staging/production, several instances, or when the files shouldn't live on the app server |

The switch is in `src/lib/storage.ts` (Payload's `@payloadcms/storage-s3` adapter). To move to a bucket:

1. Fill `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY` and, for R2 or MinIO, `S3_ENDPOINT` (see `.env.example`).
2. `pnpm media:sync --dry-run`, then `pnpm media:sync`: copies `uploads/*` to the bucket under the same names. It skips files already there with the same size, deletes nothing and can be re-run.
3. Set `MEDIA_STORAGE=s3` and restart.

Going back is setting `local` again: new uploads made while on `s3` exist only in the bucket.

Files are still served through Payload (`/api/<collection>/file/…`), so access rules keep working and CVs stay private. With `S3_PUBLIC_URL` set (the bucket's public URL or its CDN), images and PDFs link there directly; CVs never do.

Switching modes doesn't change the database: the adapter's `prefix` column is always created (`alwaysInsertFields`). With `MEDIA_STORAGE=s3` and a missing `S3_*` value, the app refuses to start and says which one.

## Production build

```bash
pnpm build        # needs the database running and internet access (Google Fonts download)
pnpm start        # serves the build on port 3000 (or: pnpm start -p 3001)
```

Links to the site itself are rendered relative (`/api/media/file/…`, `/blog/…`), so they work even if `NEXT_PUBLIC_SERVER_URL` points to another port. Only origins set in the environment stay absolute: the bucket or CDN in `S3_PUBLIC_URL`, and `LEGACY_FILES_URL` for old WordPress files.

`next.config.ts` uses `output: 'standalone'`: the self-contained output lands in `.next/standalone` (`node .next/standalone/server.js`, after copying `public/` and `.next/static/`). Uploads live in `uploads/`, outside the build, unless `MEDIA_STORAGE=s3` (see [Media storage](#media-storage-media_storage)).

In development Payload syncs the schema to the database automatically (*push*). Production uses the migrations in `src/migrations`: create one with `pnpm payload migrate:create <name>` for every schema change.

**Deploying to a VM** with Docker (PostgreSQL, the app and Caddy with HTTPS), backups and data transfer: see [deploy/README.md](deploy/README.md).

## Scripts

| Script | What it does |
|---|---|
| `pnpm dev` / `pnpm devsafe` | Dev server (`devsafe` clears `.next` first) |
| `pnpm build` / `pnpm start` | Production build / serve it |
| `pnpm lint` | ESLint |
| `pnpm test` | Integration (Vitest) + end-to-end (Playwright) tests |
| `pnpm seed` / `pnpm seed:demo` | Base data / demo content |
| `pnpm export:wp` / `pnpm seed:wp` | Export / import the real artediez.es content |
| `pnpm media:sync` | Copy `uploads/` to the S3/R2 bucket (`--dry-run` to list only) |
| `pnpm db:prune` | Remove demo leftovers, old versions and unreferenced files (`--dry-run` to report only) |
| `pnpm generate:types` / `pnpm generate:importmap` | Regenerate `payload-types.ts` / the admin import map |
| `pnpm db:up` / `pnpm db:down` | Start / stop Postgres in Docker |

## Project structure

```
src/
  access/index.ts          roles and access helpers (hasRole, roles(), scoped(), adminOrSelf…)
  blocks/index.ts          page blocks (hero, text, lists, gallery, accordion, links)
  collections/
    contenido.ts           posts, pages, ciclos, proyectos, tramites, partners
    taxonomias.ts          areas, categorias, blogs, cursos-academicos
    uploads.ts             media, documentos (PDF), candidaturas (PDF), suscriptores
    Users.ts               native auth, roles and areas, API keys, login lockout
  fields/                  slug (auto-generated) and internal/external links
  globals/index.ts         home page, header, footer, settings (current year, emails, notice)
  hooks/
    revalidate.ts          Next revalidateTag on publish/edit/delete
    turnstile.ts           anti-bot check on public submissions (x-turnstile-token header)
  lib/queries.ts           front-end reads (Local API, locale + draft aware, tag cache per locale)
  lib/i18n.ts              locales, localePath(), interface strings
  lib/request.ts           request locale (next/root-params) and draft mode
  lib/storage.ts           MEDIA_STORAGE: uploads on disk or in an S3/R2 bucket
  lib/urls.ts              canonical URLs (posts, cycles), dates and images
  proxy.ts                 locale routing (/ → es, /en → en)
  seed/index.ts            base data
  seed/demo.ts             demo content (pnpm seed:demo)
  seed/demo-secciones.ts   pages, procedures, cycles, projects and partners linked from the menu
  seed/import-wp.ts        import of the real content (pnpm seed:wp)
  seed/prune.ts            database prune (pnpm db:prune, end of seed:wp)
  migrations/              database migrations applied in production (pnpm payload migrate:create)
scripts/wp-export.mjs      export of artediez.es through the WordPress REST API (pnpm export:wp)
scripts/content-*.{ts,py}, link-check.py   content report (reports/informe-contenido.xlsx)
  components/admin/        admin UI: dashboard, branding, fonts and account menu
  components/site/         site: header, footer, slider, cards, blocks, views
  app/(frontend)/
    [lang]/(site)/         home, /blog (index, categories, post), /oferta-educativa
                           (areas and cycle pages), /proyectos, /buscar
    [lang]/[...slug]/      catch-all: nested CMS pages, registry office procedures, area blogs
                           (/<route>, /<route>/yyyy/mm/dd/<slug>) and stored redirects
    next/preview, next/exit-preview   draft mode on/off
  app/(next-ui)/next-ui/   content explorer: same paths, every field and relation
  lib/next-ui/, components/next-ui/   its data layer (path resolution, relations, backlinks) and UI
  app/(payload)/           admin and API (generated by Payload; theme in custom.scss and _list.scss)
Dockerfile                 production image (standalone build)
deploy/                    VM deployment: compose stack, Caddy, scripts (deploy/README.md)
```

### Admin UI

The admin has a custom theme (`custom.scss`, `_list.scss`), dashboard and branding. The theme aims at an internal tool rather than a website, inspired by MLflow: cool greys and one blue accent, a dark top bar with the breadcrumbs, a compact sidebar, tool-sized titles, dense tables and square controls. The stock logout icon at the bottom of the sidebar is replaced by an **account menu** in the top-right corner (`components/admin/AccountMenu`): avatar with initials, name, email and role, "Mi cuenta" and "Cerrar sesión". It closes on Esc or outside click, and only reports a successful logout after checking the session is really gone.

## Security (summary)

- **Closed by default**: without a session, the API returns 403 on every collection except `media` and `documentos` (public files).
- **Public submissions** only on `form-submissions`, `candidaturas` and `suscriptores`: `create` only, behind Turnstile, with internal fields protected.
- **Roles** (`admin`, `secretaria`, `editor`, `area`, `alumno`, `integracion`): only an admin creates users and assigns roles and areas. Users cannot change their own role.
- **`area` role**: edits only posts, cycles and projects from their own areas.
- **`alumno` role**: creates and edits only their own posts, always as drafts.
- **Integrations**: one API key per technical user → `Authorization: users API-Key <key>`.
- **The front end** reads through the Local API, which bypasses access control: `lib/queries.ts` always filters by `_status = published`.

## Next steps

- [ ] Host split (`artediez.es` / `cms.artediez.es`) with middleware
- [ ] SMTP email (`@payloadcms/email-nodemailer`) and account verification
- [ ] Listmonk hook (subscribers and campaign draft)
- [ ] GDPR retention jobs (submissions and applications)
- [ ] Real final projects (`proyectos`) and partners; English translations of the remaining pages and posts
- [ ] Migrations and a production Dockerfile (`output: 'standalone'` is already enabled)
