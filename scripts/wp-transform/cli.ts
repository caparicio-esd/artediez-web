/**
 * Stage 1 CLI: Pure offline deterministic transformer (`pnpm wp:transform`).
 *
 * Reads `data/wp/` (+ `/Users/apabook/Downloads/artediez.es/grafica-impresa.html` if present)
 * and writes normalized IA v1.5 / v4 target JSON collections and an audit report to `data/transformed/`.
 * Does not require PostgreSQL or network access.
 */
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { transformWordPressExport } from './engine'

const OUT_DIR = path.resolve(process.argv[2] || 'data/transformed')
const t0 = performance.now()

const bundle = transformWordPressExport({
  wpDir: process.env.WP_DATA_DIR || 'data/wp',
  designPrototypeDir: process.env.DESIGN_PROTOTYPE_DIR || '/Users/apabook/Downloads/artediez.es',
})

await mkdir(OUT_DIR, { recursive: true })

// Remove retired pre-v1.5 JSON files if present from an earlier run
for (const retired of [
  'convocatorias.json',
  'actividades.json',
  'noticias.json',
  'premios.json',
  'experiencias-movilidad.json',
]) {
  await unlink(path.join(OUT_DIR, retired)).catch(() => null)
}

const files: Record<string, unknown> = {
  'cursos-academicos.json': bundle.cursosAcademicos,
  'familias.json': bundle.familias,
  'departamentos.json': bundle.departamentos,
  'etiquetas.json': bundle.etiquetas,
  'personal.json': bundle.personal,
  'espacios.json': bundle.espacios,
  'programas-reglados.json': bundle.programasReglados,
  'modulos.json': bundle.modulos,
  'guias-docentes.json': bundle.guiasDocentes,
  'cursos-cortos.json': bundle.cursosCortos,
  'grupos-horarios.json': bundle.gruposHorarios,
  'hitos-calendario.json': bundle.hitosCalendario,
  'documentos.json': bundle.documentos,
  'tramites.json': bundle.tramites,
  'avisos.json': bundle.avisos,
  'actualidad.json': bundle.actualidad,
  'publicaciones.json': bundle.publicaciones,
  'proyectos.json': bundle.proyectos,
  'partners.json': bundle.partners,
  'capitulos-historia.json': bundle.capitulosHistoria,
  'pages.json': bundle.pages,
  'redirects.json': bundle.redirects,
  '_ledger.json': bundle.ledger,
}

for (const [name, data] of Object.entries(files)) {
  await writeFile(path.join(OUT_DIR, name), JSON.stringify(data, null, 2))
}

const byRule = new Map<string, number>()
for (const entry of bundle.ledger) {
  byRule.set(entry.rule, (byRule.get(entry.rule) ?? 0) + 1)
}

const byActualidadTipo = new Map<string, number>()
for (const item of bundle.actualidad) {
  byActualidadTipo.set(item.tipo, (byActualidadTipo.get(item.tipo) ?? 0) + 1)
}

const reportLines = [
  '# Deterministic WordPress → Artediez IA v1.5 (v4) Transformation Report',
  '',
  `Generated in **${(performance.now() - t0).toFixed(0)} ms** into \`${OUT_DIR}\`.`,
  '',
  '## Target Collection Counts',
  '',
  '| Target Collection | Records |',
  '| :--- | ---: |',
  `| \`familias\` (agrupación sin página propia) | ${bundle.familias.length} |`,
  `| \`departamentos\` | ${bundle.departamentos.length} |`,
  `| \`cursos-academicos\` | ${bundle.cursosAcademicos.length} |`,
  `| \`programas-reglados\` (\`/estudios/{ciclo}\`) | ${bundle.programasReglados.length} |`,
  `| \`modulos\` (mosaico 10×3 + fuera de plan semanal) | ${bundle.modulos.length} |`,
  `| \`guias-docentes\` | ${bundle.guiasDocentes.length} |`,
  `| \`cursos-cortos\` | ${bundle.cursosCortos.length} |`,
  `| \`grupos-horarios\` | ${bundle.gruposHorarios.length} |`,
  `| \`hitos-calendario\` | ${bundle.hitosCalendario.length} |`,
  `| \`personal\` | ${bundle.personal.length} |`,
  `| \`espacios\` | ${bundle.espacios.length} |`,
  `| \`tramites\` (\`/acceso-y-tramites/{slug}\`) | ${bundle.tramites.length} |`,
  `| \`avisos\` (\`/tablon/{slug}\`) | ${bundle.avisos.length} |`,
  `| \`actualidad\` (\`/actualidad/{slug}\` · 4 tipos) | ${bundle.actualidad.length} |`,
  ...[...byActualidadTipo.entries()].map(([t, n]) => `| ↳ \`actualidad:${t}\` | ${n} |`),
  `| \`publicaciones\` | ${bundle.publicaciones.length} |`,
  `| \`proyectos\` (estudiantes) | ${bundle.proyectos.length} |`,
  `| \`partners\` | ${bundle.partners.length} |`,
  `| \`capitulos-historia\` (\`/escuela#historia\`) | ${bundle.capitulosHistoria.length} |`,
  `| \`pages\` (institucionales IA v1.5) | ${bundle.pages.length} |`,
  `| \`documentos\` (PDFs e impresos numerados) | ${bundle.documentos.length} |`,
  `| \`etiquetas\` | ${bundle.etiquetas.length} |`,
  `| \`redirects\` (308 legacy → IA v1.5) | ${bundle.redirects.length} |`,
  `| **Total Ledger Items Accounted** | **${bundle.ledger.length}** |`,
  '',
  '## Applied Deterministic Rules Breakdown',
  '',
  '| Rule | Items |',
  '| :--- | ---: |',
  ...[...byRule.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([r, n]) => `| \`${r}\` | ${n} |`),
  '',
]

await writeFile(path.join(OUT_DIR, '_report.md'), reportLines.join('\n'))

console.log(`[wp:transform] Wrote ${Object.keys(files).length} files to ${OUT_DIR} in ${(performance.now() - t0).toFixed(0)} ms.`)
console.log(
  `[wp:transform] Summary: ${bundle.familias.length} familias, ${bundle.programasReglados.length} ciclos, ${bundle.modulos.length} módulos, ${bundle.tramites.length} trámites, ${bundle.avisos.length} avisos Tablón, ${bundle.actualidad.length} entradas Actualidad, ${bundle.proyectos.length} proyectos, ${bundle.partners.length} partners, ${bundle.gruposHorarios.length} horarios, ${bundle.pages.length} páginas, ${bundle.redirects.length} redirects.`,
)
