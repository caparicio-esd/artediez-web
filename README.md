# artediez-web (Backend IA v1.5 / v4 · Branch `feat/backend-ia-v2`)

Backend CMS and Information Architecture for **Escuela de Arte Número Diez (Artediez)** built on **Payload CMS 3 + Next.js 16 + PostgreSQL**.

> **Language convention:** The public site and `/admin` UI are in Spanish (strictly using *estudiantes* and *profesorado*, and sentence-case cycle/family names); source code, comments, and repository documentation are in English.

This branch (`feat/backend-ia-v2`) implements the domain-driven institutional architecture aligned 1:1 with the **IA v1.5 / Implementation Report v4** (`informe-implementacion-artediez-v4.html` and Figma `Artediez – Identidad`: **7 main menu entries, max 3-level URLs, 5 professional families, 14 LOE/LOGSE degree cycles**), paired with a **2-stage deterministic WordPress + prototype migration pipeline**.

---

## Quick Start (Isolated `artediez_v2` Database)

Requirements: Node 22+ (or 24), pnpm 10, and Docker (or local PostgreSQL 17).

```bash
cp .env.example .env               # set PAYLOAD_SECRET and DATABASE_URL_V2
pnpm install
pnpm db:up                         # starts PostgreSQL 17 in Docker (localhost:5432)

# Create the isolated v2 database if it does not exist yet:
docker compose exec postgres createdb -U artediez artediez_v2

# Run the deterministic 2-stage transformation & load pipeline:
pnpm wp:transform                  # Stage 1: data/wp/ → data/transformed/*.json (~150 ms)
pnpm wp:load --reset               # Stage 2: loads all IA v1.5 collections, 6 globals & 6 RBAC users

pnpm dev                           # http://localhost:3000
```

### Local Entry Points

| URL | Purpose |
|---|---|
| `http://localhost:3000` | IA v1.5 Backend Gateway, canonical 308 redirect resolver, and quick links |
| `http://localhost:3000/admin` | Payload CMS Admin UI (whitelisted semantic Lexical editor, `ScheduleGrid`, `MigrationInspector`) |
| `http://localhost:3000/next-ui` | Relational IA v1.5 Explorer — inspects `/estudios`, `/acceso-y-tramites`, `/tablon`, `/actualidad`, `/escuela`, `/estudiantes`, `/internacional` |
| `http://localhost:3000/documentos/vigente/pec` | Permanent PDF alias route (`/documentos/vigente/[codigo]`) with RGPD `410 Gone` expiration enforcement |

---

## Information Architecture & Canonical Routes (IA v1.5)

### Main Menu (7 Entries · Max 3 URL Levels)

1. **Estudios** (`/estudios`, `/estudios/{ciclo}`) — The 5 professional families group the 14 cycles on `/estudios` (`?familia={slug}`, `?turno=manana|tarde` → `Todos 14 · Mañana 11 · Tarde 9`) without intermediate family pages. Distinguishes **5 LOE cycles** (`2.000 h`, `120 ECTS`, `200 h` FCT, *Proyecto integrado*) from **9 LOGSE cycles** (`ectsTotales: null`, *2 cursos y proyecto final*), and separates the `10 × 3` 30h weekly curriculum mosaic from `fueraDeMosaicoSemanal` modules.
2. **Acceso y trámites** (`/acceso-y-tramites`, `/acceso-y-tramites/{slug}`) — Grouped into 5 academic-year moments (`01 Antes de entrar` … `05 Al terminar`) plus `06 — Impresos` numbered PDFs (`numeroImpreso`) and auto-computed open-deadline procedures (*«En estas fechas · Trámites con plazo abierto»*). Each procedure shares a fixed skeleton (`paraQuien`, 3 `datosClave`, `comoPresentarlo` with copyable `asuntoCorreo`, `tramitesRelacionados`, and linked `avisos`) plus 8 optional modules that activate when populated.
3. **Estudiantes** (`/estudiantes`, `/estudiantes/{horarios,calendario,proyecto-final,practicas,bolsa-de-empleo,biblioteca,servicios-digitales}`) + **Tablón** (`/tablon`, `/tablon/{slug}`).
4. **Proyectos** (`/proyectos`, `/proyectos/{slug}`) — Provisional menu entry (`esProvisionalArchive: true`) that hides automatically once `archive.artediez.es` (`archiveActivo: true`) launches. Enforces `3:2` / `2:3` aspect ratio detection and mandatory `consentimientoRegistrado` (plus `autorizacionFamiliaMenores` when minors appear).
5. **Actualidad** (`/actualidad`, `/actualidad/{slug}`) — Single unified editorial stream replacing the 7 legacy WordPress blogs across 4 filters (`noticias`, `actividades`, `exposiciones`, `convocatorias-y-premios`) and the 5 families, reusing Erasmus+ stories on `/internacional` via `partnerRelacionado`.
6. **Escuela** (`/escuela`) — Single scroll narrative page combining `escuela` global + 9 ordered `capitulos-historia` (`1871`..`Hoy`, street-plate switch `Calle del Pacífico, 25` → `Av. de la Ciudad de Barcelona, 25`) + institutional documents, alongside `/escuela/{instalaciones-y-talleres,equipo-y-departamentos,transparencia,contacto}`.
7. **Internacional** (`/internacional`, `/internacional/{erasmus,movilidad-estudiantes,movilidad-profesorado,incoming-students,centros-asociados,faq}`).

*(Footer legal bar starts with **Empresas** `/empresas` followed by legal/accessibility pages.)*

### Design Guardrails Enforced in CMS

- **Closed Family Palette (`01..05`)**: `01 Comunicación gráfica y audiovisual` (`orange` `#ff9f8a`), `02 Artes del libro` (`sky` `#a9c9ff`), `03 Diseño de producto` (`sand` `#f3d6bd`), `04 Diseño de interiores` (`garnet` `#d9929f`), `05 Diseño de moda` (`mauve` `#c7b2e6`). Hex color is read-only and derived strictly from `tokenColor`.
- **Controlled Semantic Rich Text**: `h1`, text alignment, indentation, inline colors, and arbitrary font sizes are disabled in Lexical; editors can only author paragraphs, `h2`/`h3`, lists, quotes, semantic tables, links, and `.ficha` key-value blocks (`FichaDatos`).
- **Breakpoints**: Live Preview configured at `375 px` (mobile), `810 px` (tablet), and `1440 px` (desktop).

---

## Deterministic Migration Pipeline (`scripts/wp-transform/`)

Full documentation lives in [scripts/wp-transform/README.md](scripts/wp-transform/README.md).

```bash
pnpm wp:transform          # Stage 1: deterministic transform → data/transformed/*.json + _report.md
pnpm wp:load --reset       # Stage 2: clean load into PostgreSQL + local media/PDFs + 6 globals + RBAC users
```

---

## Scripts Reference

| Script | Description |
|---|---|
| `pnpm dev` / `pnpm devsafe` | Start Next.js + Payload dev server (`devsafe` clears `.next` first) |
| `pnpm build` / `pnpm start` | Standalone Next.js 16 production build / start |
| `pnpm lint` | Run ESLint across the workspace |
| `pnpm test:int` | Run Vitest integration suite (`transform.int.spec.ts` + `api.int.spec.ts`) |
| `pnpm wp:transform` | Deterministic Stage 1 transformer (`data/wp` → `data/transformed`) |
| `pnpm wp:load` | Idempotent Stage 2 Payload loader (`--reset` for clean reload) |
| `pnpm seed` | Minimal base IA v1.5 seed (admin + 5 families + 11 departments + globals) |
| `pnpm db:prune` | Prune old `_v` versions, unreferenced uploads, and stray local files |
| `pnpm generate:types` / `pnpm generate:importmap` | Regenerate `src/payload-types.ts` and the Payload admin import map |
