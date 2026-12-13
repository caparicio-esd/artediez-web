import { getPayload, type Payload } from 'payload'
import { beforeAll, describe, expect, it } from 'vitest'
import { packCourseMosaic } from '@/lib/mosaic'
import config from '@/payload.config'

let payload: Payload

describe('Artediez Backend IA v1.5 (v4) · Local API, RBAC & RGPD', () => {
  beforeAll(async () => {
    const payloadConfig = await config
    payload = await getPayload({ config: payloadConfig })
  })

  it('exposes the 5 official professional families (01..05), 14 LOE/LOGSE degree cycles, and 7-entry main menu', async () => {
    const familias = await payload.find({ collection: 'familias', sort: 'orden', limit: 20 })
    expect(familias.totalDocs).toBe(5)
    expect(familias.docs.map((f) => f.tokenColor)).toEqual([
      'orange',
      'sky',
      'sand',
      'garnet',
      'mauve',
    ])

    const programas = await payload.find({
      collection: 'programas-reglados',
      where: { _status: { equals: 'published' } },
      limit: 50,
    })
    expect(programas.totalDocs).toBe(14)

    const loe = programas.docs.filter((p) => p.plan === 'LOE')
    const logse = programas.docs.filter((p) => p.plan === 'LOGSE')
    expect(loe).toHaveLength(5)
    expect(logse).toHaveLength(9)
    expect(loe.every((p) => p.ectsTotales === 120)).toBe(true)
    expect(logse.every((p) => p.ectsTotales == null)).toBe(true)

    const modulos = await payload.count({ collection: 'modulos' })
    expect(modulos.totalDocs).toBeGreaterThanOrEqual(200)

    const header = await payload.findGlobal({ slug: 'header' })
    expect(header.nav?.map((n) => n.url)).toEqual([
      '/estudios',
      '/acceso-y-tramites',
      '/estudiantes',
      '/proyectos',
      '/actualidad',
      '/escuela',
      '/internacional',
    ])

    const actualidad = await payload.count({
      collection: 'actualidad',
      where: { _status: { equals: 'published' } },
    })
    expect(actualidad.totalDocs).toBeGreaterThan(300)
  })

  it('blocks publishing student projects without registered image/diffusion consent', async () => {
    const { docs: progs } = await payload.find({
      collection: 'programas-reglados',
      limit: 1,
      depth: 0,
    })
    expect(progs.length).toBe(1)

    await expect(
      payload.create({
        collection: 'proyectos',
        draft: false,
        data: {
          titulo: 'Proyecto sin consentimiento (test)',
          slug: 'proyecto-sin-consentimiento-test',
          tipoProyecto: 'pfc',
          programa: progs[0].id,
          consentimientoRegistrado: false,
          _status: 'published',
        },
        context: { disableRevalidate: true },
      }),
    ).rejects.toThrow(/consentimiento/i)
  })

  it('enforces RBAC and the 3-tier syllabus workflow + 100% evaluation weight invariant', async () => {
    const { docs: docenteUsers } = await payload.find({
      collection: 'users',
      where: { email: { equals: 'docente.demo@artediez.local' } },
      limit: 1,
    })
    const docente = docenteUsers[0]
    expect(docente).toBeDefined()

    // A faculty user (`docente`) cannot create Tablón (`avisos`) items when `overrideAccess: false`
    await expect(
      payload.create({
        collection: 'avisos',
        user: docente,
        overrideAccess: false,
        draft: true,
        data: {
          titulo: 'Intento no autorizado',
          slug: 'intento-no-autorizado-test',
          tipo: 'secretaria',
          cursoDirigido: 'todos',
          _status: 'draft',
        },
      }),
    ).rejects.toThrow()

    // Syllabus assigned to `docente`: attempting to self-publish (`validada-jefatura-publicada`)
    // is automatically downgraded to `en-revision-departamento` + `_status: draft`.
    const personalId =
      typeof docente.perfilPersonal === 'object' ? docente.perfilPersonal?.id : docente.perfilPersonal
    const { docs: guias } = await payload.find({
      collection: 'guias-docentes',
      where: { 'docentesAsignados.docente': { equals: personalId } },
      draft: true,
      limit: 1,
    })
    expect(guias.length).toBeGreaterThan(0)
    const guia = guias[0]
    const originalStatus = guia.estadoFlujo
    const originalInstrumentos = guia.instrumentosOrdinaria

    const validInstrumentos = [
      { instrumento: 'Proyectos prácticos de taller', porcentaje: 70 },
      { instrumento: 'Memoria proyectual y defensa oral', porcentaje: 30 },
    ]

    try {
      const updated = await payload.update({
        collection: 'guias-docentes',
        id: guia.id,
        user: docente,
        overrideAccess: false,
        draft: true,
        data: {
          estadoFlujo: 'validada-jefatura-publicada',
          _status: 'published',
          instrumentosOrdinaria: validInstrumentos,
        },
        context: { disableRevalidate: true },
      })
      expect(updated.estadoFlujo).toBe('en-revision-departamento')
      expect(updated._status).toBe('draft')

      // Publishing (`_status: 'published'`) with evaluation weights not summing to 100% must fail
      await expect(
        payload.update({
          collection: 'guias-docentes',
          id: guia.id,
          draft: false,
          data: {
            _status: 'published',
            instrumentosOrdinaria: [
              { instrumento: 'Proyecto 1', porcentaje: 40 },
              { instrumento: 'Proyecto 2', porcentaje: 35 },
            ],
          },
          context: { disableRevalidate: true },
        }),
      ).rejects.toThrow(/Ponderación en convocatoria ordinaria/)
    } finally {
      await payload.update({
        collection: 'guias-docentes',
        id: guia.id,
        draft: true,
        data: {
          estadoFlujo: originalStatus,
          instrumentosOrdinaria:
            Array.isArray(originalInstrumentos) &&
            originalInstrumentos.reduce((s, r) => s + Number(r.porcentaje ?? 0), 0) === 100
              ? originalInstrumentos
              : validInstrumentos,
        },
        context: { disableRevalidate: true },
      })
    }
  })

  it('hides expired RGPD bulletin board PDFs from anonymous reads while keeping them visible to Secretaría', async () => {
    const { docs: secUsers } = await payload.find({
      collection: 'users',
      where: { email: { equals: 'secretaria@artediez.local' } },
      limit: 1,
    })
    const secretaria = secUsers[0]
    expect(secretaria).toBeDefined()

    const { docs: allDocs } = await payload.find({
      collection: 'documentos',
      limit: 1,
      depth: 0,
    })
    expect(allDocs.length).toBeGreaterThan(0)
    const targetDoc = allDocs[0]

    await payload.update({
      collection: 'documentos',
      id: targetDoc.id,
      data: {
        esTablonRgpd: true,
        caducaPublicacionAt: '2020-01-01T00:00:00.000Z',
      },
      context: { disableRevalidate: true },
    })

    try {
      // Anonymous read (`overrideAccess: false`, no user) must NOT see the expired nominal PDF
      const anonRes = await payload.find({
        collection: 'documentos',
        where: { id: { equals: targetDoc.id } },
        overrideAccess: false,
      })
      expect(anonRes.totalDocs).toBe(0)

      // Secretaría (`overrideAccess: false`, `user: secretaria`) CAN still audit the expired nominal PDF
      const secRes = await payload.find({
        collection: 'documentos',
        where: { id: { equals: targetDoc.id } },
        user: secretaria,
        overrideAccess: false,
      })
      expect(secRes.totalDocs).toBe(1)
    } finally {
      await payload.update({
        collection: 'documentos',
        id: targetDoc.id,
        data: {
          esTablonRgpd: targetDoc.esTablonRgpd ?? false,
          caducaPublicacionAt: targetDoc.caducaPublicacionAt ?? null,
        },
        context: { disableRevalidate: true },
      })
    }
  })

  it('packs Gráfica impresa 30h weekly subjects into an exact 10×3 mosaic and populates 9 history chapters + 37 schedule groups', async () => {
    const { docs: giDocs } = await payload.find({
      collection: 'programas-reglados',
      where: { slug: { equals: 'grafica-impresa' } },
      limit: 1,
    })
    expect(giDocs).toHaveLength(1)

    const { docs: mods } = await payload.find({
      collection: 'modulos',
      where: { programa: { equals: giDocs[0].id } },
      sort: 'orden',
      limit: 50,
    })
    const y1 = mods
      .filter((m) => m.curso === '1' && !m.fueraDeMosaicoSemanal)
      .map((m) => ({
        id: m.id,
        nombre: m.nombre,
        horas: m.horasSemanales || 2,
        isLead: Boolean(m.esModuloPrincipalLead),
      }))
    const y2 = mods
      .filter((m) => m.curso === '2' && !m.fueraDeMosaicoSemanal)
      .map((m) => ({
        id: m.id,
        nombre: m.nombre,
        horas: m.horasSemanales || 2,
        isLead: Boolean(m.esModuloPrincipalLead),
      }))

    const m1 = packCourseMosaic(y1)
    const m2 = packCourseMosaic(y2)
    expect(m1.reduce((acc, t) => acc + t.horas, 0)).toBe(30)
    expect(m1.reduce((acc, t) => acc + t.colSpan * t.rowSpan, 0)).toBe(30)
    expect(m1.every((t) => t.colStart >= 1 && t.colStart + t.colSpan - 1 <= 10)).toBe(true)
    expect(m1.every((t) => t.rowStart >= 1 && t.rowStart + t.rowSpan - 1 <= 3)).toBe(true)
    expect(m2.reduce((acc, t) => acc + t.horas, 0)).toBe(30)
    expect(m2.reduce((acc, t) => acc + t.colSpan * t.rowSpan, 0)).toBe(30)

    const capitulos = await payload.count({
      collection: 'capitulos-historia',
      where: { _status: { equals: 'published' } },
    })
    expect(capitulos.totalDocs).toBe(9)

    const horarios = await payload.count({
      collection: 'grupos-horarios',
      where: { _status: { equals: 'published' } },
    })
    expect(horarios.totalDocs).toBe(37)
  })
})
