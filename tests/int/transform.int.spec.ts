import { existsSync, readFileSync } from 'node:fs'
import path from 'node:path'
import { describe, expect, it } from 'vitest'
import { transformWordPressExport } from '../../scripts/wp-transform/engine'
import type { WPItem } from '../../scripts/wp-transform/types'

const WP_DIR = path.resolve('data/wp')
const hasWpExport = existsSync(path.join(WP_DIR, 'main/pages.json'))

describe.skipIf(!hasWpExport)('Deterministic WordPress → Artediez IA v1.5 Transformer', () => {
  const bundle = hasWpExport ? transformWordPressExport({ wpDir: WP_DIR }) : null!

  it('is 100% deterministic across repeated runs', () => {
    const run2 = transformWordPressExport({ wpDir: WP_DIR })
    const { generatedAt: _g1, ...rest1 } = bundle
    const { generatedAt: _g2, ...rest2 } = run2
    expect(rest1).toEqual(rest2)
  })

  it('accounts for 100% of Spanish pages, English pages, and posts across all 7 blogs with zero orphans', () => {
    const sites = ['main', 'international', 'industrial', 'moda', 'interiores', 'grafico', 'blog-alumnos']
    const rawPagesEs = JSON.parse(readFileSync(path.join(WP_DIR, 'main/pages.json'), 'utf8')) as WPItem[]
    const rawPagesEn = JSON.parse(readFileSync(path.join(WP_DIR, 'main/pages-en.json'), 'utf8')) as WPItem[]
    const ledgerKeys = new Set(bundle.ledger.map((l) => l.sourceKey))

    for (const p of rawPagesEs) {
      expect(ledgerKeys.has(`page:main:${p.id}`), `Missing ES page ${p.id} (${p.slug})`).toBe(true)
    }
    for (const p of rawPagesEn) {
      expect(ledgerKeys.has(`page-en:main:${p.id}`), `Missing EN page ${p.id} (${p.slug})`).toBe(true)
    }
    for (const site of sites) {
      const posts = JSON.parse(readFileSync(path.join(WP_DIR, site, 'posts.json'), 'utf8')) as WPItem[]
      for (const post of posts) {
        expect(ledgerKeys.has(`post:${site}:${post.id}`), `Missing post ${site}:${post.id}`).toBe(true)
      }
    }
  })

  it('produces the exact IA v1.5 5-family order, 14 LOE/LOGSE cycles, shift counts (14/11/9), and unified Actualidad stream', () => {
    expect(bundle.familias).toHaveLength(5)
    expect(bundle.familias.map((f) => f.tokenColor)).toEqual([
      'orange',
      'sky',
      'sand',
      'garnet',
      'mauve',
    ])

    expect(bundle.programasReglados).toHaveLength(14)
    const loe = bundle.programasReglados.filter((p) => p.plan === 'LOE')
    const logse = bundle.programasReglados.filter((p) => p.plan === 'LOGSE')
    expect(loe).toHaveLength(5)
    expect(logse).toHaveLength(9)
    expect(loe.every((p) => p.ectsTotales === 120)).toBe(true)
    expect(logse.every((p) => p.ectsTotales === undefined)).toBe(true)

    const manana = bundle.programasReglados.filter((p) => p.turnos.includes('manana'))
    const tarde = bundle.programasReglados.filter((p) => p.turnos.includes('tarde'))
    expect(manana).toHaveLength(11)
    expect(tarde).toHaveLength(9)

    const modInd = bundle.programasReglados.find((p) => p.slug === 'modelismo-de-indumentaria')
    expect(modInd?.tipoEstudio).toBe('cfgs')
    expect(modInd?.familiaSlug).toBe('diseno-moda')

    const foto = bundle.programasReglados.find((p) => p.slug === 'fotografia')
    expect(foto?.turnos).toEqual(['manana', 'tarde'])

    expect(bundle.modulos.length).toBeGreaterThan(180)
    expect(bundle.capitulosHistoria).toHaveLength(9)
    expect(bundle.tramites.length).toBeGreaterThanOrEqual(15)
    expect(bundle.avisos.length).toBeGreaterThan(0)
    expect(bundle.actualidad.length).toBeGreaterThan(300)
    expect(new Set(bundle.actualidad.map((a) => a.tipo))).toEqual(
      new Set(['noticias', 'actividades', 'exposiciones', 'convocatorias-y-premios']),
    )
    expect(bundle.partners.length).toBeGreaterThanOrEqual(20)
    expect(bundle.gruposHorarios.length).toBeGreaterThanOrEqual(30)

    const famSlugs = new Set(bundle.familias.map((f) => f.slug))
    const progSlugs = new Set(bundle.programasReglados.map((p) => p.slug))
    const cursoNames = new Set(bundle.cursosAcademicos.map((c) => c.nombre))

    for (const prog of bundle.programasReglados) {
      expect(famSlugs.has(prog.familiaSlug)).toBe(true)
      const progMods = bundle.modulos.filter((m) => m.programaSlug === prog.slug)
      expect(progMods.length, `Cycle ${prog.slug} should have parsed modules`).toBeGreaterThanOrEqual(10)
    }
    for (const mod of bundle.modulos) {
      expect(progSlugs.has(mod.programaSlug)).toBe(true)
    }
    for (const g of bundle.gruposHorarios) {
      expect(progSlugs.has(g.programaSlug)).toBe(true)
      expect(cursoNames.has(g.cursoAcademico)).toBe(true)
    }

    // Legacy URLs must redirect to max-3-level IA v1.5 canonical paths
    const redirectMap = new Map(bundle.redirects.map((r) => [r.from, r.to]))
    expect(redirectMap.get('/oferta-educativa/diseno-grafico/fotografia-artistica')).toBe(
      '/estudios/fotografia',
    )
    expect(redirectMap.get('/oferta-educativa/diseno-producto')).toBe(
      '/estudios?familia=diseno-producto',
    )
  })
})
