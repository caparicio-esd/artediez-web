# Deterministic WordPress & Prototype Transformer (`scripts/wp-transform`)

Two-stage deterministic migration pipeline that transforms the legacy **artediez.es** WordPress Multisite + WPML export (`data/wp/`) and the new editorial design prototype (`Downloads/artediez.es`) into the **Payload CMS IA v1.5 Information Architecture** (aligned 1:1 with `informe-implementacion-artediez-v4.html` and Figma `Artediez – Identidad`).

---

## Architecture Overview

The pipeline is split into two decoupled stages:

```
data/wp/{main,international,industrial,moda,interiores,grafico,blog-alumnos}/*.json
  + Downloads/artediez.es/grafica-impresa.html (optional local design prototype)
  + scripts/wp-transform/overrides.ts (declarative human overrides)
         │
         ▼  Stage 1: `pnpm wp:transform` (pure, offline, ~150 ms, no DB needed)
data/transformed/*.json (23 canonical JSON files + `_report.md` audit ledger)
         │
         ▼  Stage 2: `pnpm wp:load [--reset]` (Payload Local API → PostgreSQL `artediez_v2`)
PostgreSQL (`DATABASE_URL_V2`) + local media/PDF uploads + 6 Globals + 6 RBAC test users
```

### Why two stages?

1. **100 % Determinism & Speed**: Stage 1 (`engine.ts`) runs in ~150 ms without touching PostgreSQL or the network. Running it twice on the same `data/wp/` input yields byte-identical JSON (`tests/int/transform.int.spec.ts`).
2. **Zero Silent Drops (Ledger Audit)**: Every single source item (`110` ES pages + `44` EN WPML pages + `735` posts across 7 blogs + `35` prototype PFCs = **`924` items**) is recorded in `data/transformed/_ledger.json` and summarized in `data/transformed/_report.md` with `0` orphans.
3. **Max-3-Level Canonical URLs (IA v1.5)**:
   - `/estudios` & `/estudios/{ciclo}` (families group cycles via `/estudios?familia={slug}`, without creating separate family landing pages)
   - `/acceso-y-tramites` & `/acceso-y-tramites/{slug}` (5 `momentoCurso` groups + numbered `06 — Impresos` + auto-computed open-deadline procedures)
   - `/tablon` & `/tablon/{slug}` (operational notices from `secretaria`, `jefatura`, `proyecto-final` with auto-expiration)
   - `/actualidad` & `/actualidad/{slug}` (single unified editorial stream replacing the 7 legacy blogs across 4 types: `noticias`, `actividades`, `exposiciones`, `convocatorias-y-premios`)
   - `/escuela` (narrative scroll page with 9 inline history chapters `#historia` and institutional documents) + `/escuela/{instalaciones-y-talleres,equipo-y-departamentos,transparencia,contacto}`
   - `/estudiantes` & `/estudiantes/{horarios,calendario,proyecto-final,practicas,bolsa-de-empleo,biblioteca,servicios-digitales}`
   - `/internacional` & `/internacional/{erasmus,movilidad-estudiantes,movilidad-profesorado,incoming-students,centros-asociados,faq}`
   - `/empresas` & legal footer pages

---

## CLI Commands & Options

### Stage 1 — Pure Transformation (`cli.ts`)

```bash
pnpm wp:transform [outDir]
```

- `outDir` (optional): Output directory for the transformed JSON bundle. Defaults to `data/transformed`.
- `WP_DATA_DIR` (env, optional): Path to the WordPress REST export cache (`data/wp`).
- `DESIGN_PROTOTYPE_DIR` (env, optional): Path to the local HTML/CSS design prototype folder (`/Users/apabook/Downloads/artediez.es` when present).

**Generated files in `data/transformed/`:**

| File | Target Collection / Purpose |
|---|---|
| `_report.md` | Human-readable classification audit, `Actualidad` type breakdown, and orphan check |
| `_ledger.json` | Complete source-to-target traceability (`924` entries: `sourceKey`, `rule`, `canonicalUrl`) |
| `redirects.json` | 308 permanent redirects from every legacy WordPress URL (`es` + `en`) to its canonical IA v1.5 URL |
| `cursos-academicos.json` | `cursos-academicos` (`2012-13` … `2026-27`, `2026-27` marked active) |
| `familias.json` | `familias` in exact IA v1.5 order `01..05`: `orange`, `sky`, `sand`, `garnet`, `mauve` |
| `departamentos.json` | `departamentos` (5 specialty + 6 transversal teaching departments) |
| `etiquetas.json` | `etiquetas` |
| `programas-reglados.json` | `programas-reglados` (14 official cycles: 5 `LOE` with `120 ECTS` + 9 `LOGSE` with `null` ECTS; shift counts `14 / 11 / 9`) |
| `modulos.json` | `modulos` (curriculum subjects split between the `10 × 3` 30h weekly mosaic and `fueraDeMosaicoSemanal` for FCT/PFC) |
| `guias-docentes.json` | `guias-docentes` (sample syllabi across workflow states `borrador` → `validada-jefatura-publicada`) |
| `cursos-cortos.json` | `cursos-cortos` (Escuela de Verano / Invierno) |
| `grupos-horarios.json` | `grupos-horarios` (37 class groups parsed from `/horarios` + seeded weekly slot grids with `G1`/`G2` workshop splits) |
| `hitos-calendario.json` | `hitos-calendario` |
| `personal.json` | `personal` (board + sample faculty profiles linked to RBAC users) |
| `espacios.json` | `espacios` (workshops and facilities extracted from `/instalaciones` + `/en/facilities`) |
| `tramites.json` | `tramites` (`/acceso-y-tramites/{slug}`: fixed skeleton + 8 optional modules, copyable `asuntoCorreo`, `plazos`, `costes`) |
| `avisos.json` | `avisos` (`/tablon/{slug}`: Secretaría, Jefatura, Proyecto final notices with `caducaAt` and `destacado`) |
| `actualidad.json` | `actualidad` (`/actualidad/{slug}`: unified stream across `noticias`, `actividades`, `exposiciones`, `convocatorias-y-premios`, plus linked Erasmus+ `partnerSlug`) |
| `publicaciones.json` | `publicaciones` (Paperback / editorial items) |
| `proyectos.json` | `proyectos` (student works with `creditosTexto`, `orientacionImagen` `3:2`/`2:3`, and `consentimientoRegistrado`) |
| `partners.json` | `partners` (43 Erasmus+ partner schools with country & city) |
| `capitulos-historia.json` | `capitulos-historia` (9 ordered chapters `1871`..`Hoy` for `/escuela#historia`, with street-plate switch and epoch palette) |
| `pages.json` | `pages` (structured institutional pages under `/estudiantes/*`, `/internacional/*`, `/escuela/*`, `/empresas`, and legal footer routes) |
| `documentos.json` | `documentos` (local PDFs + numbered `numeroImpreso` forms and `codigoPermanente` aliases) |

---

### Stage 2 — Idempotent Payload Loader (`load.ts`)

```bash
pnpm wp:load                  # idempotent upsert into DATABASE_URL_V2 (or DATABASE_URL)
pnpm wp:load --reset          # wipes content collections cleanly in FK order, then loads fresh
pnpm wp:load data/transformed # custom input bundle directory
```

**Key behaviours of `load.ts`:**

1. **Database isolation (`DATABASE_URL_V2`)**: Connects to `artediez_v2`, leaving the legacy `artediez` v1 database untouched.
2. **Offline-safe Media & PDFs**: Resolves local files from `data/wp/files/`, `uploads/`, and `Downloads/artediez.es/images/`. Never triggers network requests to `artediez.es`.
3. **Whitelisted Semantic Lexical + Canonical Link Rewriting**: Normalizes body `<h1>` tags to `<h2>` (reserving `<h1>` for page titles), strips arbitrary inline styling, and rewrites internal WordPress links directly to their canonical IA v1.5 URLs.
4. **6 Globals Hydrated**: Populates `header` (7 main menu entries, `archiveActivo: false`, `inglesActivo: false`), `footer` (6 sitemap columns + legal line starting with `Empresas`), `escuela` (narrative opening + 4 archive photo slots + institutional PDFs), `portada`, `ajustes`, and `estructura-horaria`.
5. **Original Timestamps & Provenance**: Preserves original WordPress `createdAt` / `updatedAt` and populates the read-only `origenMigracion` group visible in `/admin` via `MigrationInspector`.

---

## Reclassifying Content (`overrides.ts`)

To override how any WordPress page or post is classified without modifying `engine.ts`, edit `scripts/wp-transform/overrides.ts` and re-run:

```bash
pnpm wp:transform && pnpm wp:load --reset
pnpm test:int
```
