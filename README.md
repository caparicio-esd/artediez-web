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

## Production build

```bash
pnpm build        # needs the database running and internet access (Google Fonts download)
pnpm start        # serves the build on port 3000 (or: pnpm start -p 3001)
```

Image and PDF URLs are served relative (`/api/media/file/…`), so they work even if `NEXT_PUBLIC_SERVER_URL` points to another port.

`next.config.ts` uses `output: 'standalone'`: the self-contained output lands in `.next/standalone` (`node .next/standalone/server.js`, after copying `public/` and `.next/static/`). Uploads live in `uploads/`, outside the build.

In development Payload syncs the schema to the database automatically (*push*). Before staging/production, switch to migrations: `pnpm payload migrate:create` and `pnpm payload migrate`.

## Scripts

| Script | What it does |
|---|---|
| `pnpm dev` / `pnpm devsafe` | Dev server (`devsafe` clears `.next` first) |
| `pnpm build` / `pnpm start` | Production build / serve it |
| `pnpm lint` | ESLint |
| `pnpm test` | Integration (Vitest) + end-to-end (Playwright) tests |
| `pnpm seed` / `pnpm seed:demo` | Base data / demo content |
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
  lib/queries.ts           front-end reads (Local API + tag cache; no cache in dev)
  lib/urls.ts              canonical URLs (posts, cycles), dates and images
  seed/index.ts            base data
  seed/demo.ts             demo content (pnpm seed:demo)
  seed/demo-secciones.ts   pages, procedures, cycles, projects and partners linked from the menu
  components/admin/        admin UI: dashboard, branding, fonts and account menu
  components/site/         site: header, footer, slider, cards, blocks, views
  app/(frontend)/
    (site)/                home, /blog (index, categories, post), /oferta-educativa
                           (areas and cycle pages), /proyectos, /buscar
    [...slug]/             catch-all: nested CMS pages, registry office procedures
                           and area blogs (/<route>, /<route>/yyyy/mm/dd/<slug>)
  app/(payload)/           admin and API (generated by Payload; theme in custom.scss and _list.scss)
```

### Admin UI

The admin has a custom theme (`custom.scss`, `_list.scss`), dashboard and branding. The stock logout icon at the bottom of the sidebar is replaced by an **account menu** in the top-right corner (`components/admin/AccountMenu`): avatar with initials, name, email and role, "Mi cuenta" and "Cerrar sesión". It closes on Esc or outside click, and only reports a successful logout after checking the session is really gone.

## Security (summary)

- **Closed by default**: without a session, the API returns 403 on every collection except `media` and `documentos` (public files).
- **Public submissions** only on `form-submissions`, `candidaturas` and `suscriptores`: `create` only, behind Turnstile, with internal fields protected.
- **Roles** (`admin`, `secretaria`, `editor`, `area`, `alumno`, `integracion`): only an admin creates users and assigns roles and areas. Users cannot change their own role.
- **`area` role**: edits only posts, cycles and projects from their own areas.
- **`alumno` role**: creates and edits only their own posts, always as drafts.
- **Integrations**: one API key per technical user → `Authorization: users API-Key <key>`.
- **The front end** reads through the Local API, which bypasses access control: `lib/queries.ts` always filters by `_status = published`.

## Next steps

- [ ] Live Preview + `draftMode` for drafts
- [ ] Host split (`artediez.es` / `cms.artediez.es`) with middleware
- [ ] SMTP email (`@payloadcms/email-nodemailer`) and account verification
- [ ] Listmonk hook (subscribers and campaign draft)
- [ ] GDPR retention jobs (submissions and applications)
- [ ] Real content: texts, images, hours tables for every cycle and PDFs (the demo uses placeholders)
- [ ] English version (`/en`) with Payload localization
- [ ] Migrations and a production Dockerfile (`output: 'standalone'` is already enabled)
