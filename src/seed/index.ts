/**
 * Minimal base seed for the IA v1.5 Information Architecture.
 * Usage:
 *   pnpm seed               # idempotent (no-op if `familias` already exist)
 *   SEED_FORCE=1 pnpm seed  # resets base taxonomies and globals
 *
 * For the full deterministic WordPress + design-prototype migration, run:
 *   pnpm wp:transform && pnpm wp:load --reset
 */
import config from '@payload-config'
import { getPayload, type CollectionSlug } from 'payload'
import { DEFAULT_TRAMOS_MANANA, DEFAULT_TRAMOS_TARDE } from '@/lib/horarios'

const ctx = { disableRevalidate: true }
const payload = await getPayload({ config })
const force = process.argv.includes('--force') || process.env.SEED_FORCE === '1'

const { totalDocs } = await payload.count({ collection: 'familias' })
if (totalDocs > 0 && !force) {
  payload.logger.info('Ya existen familias profesionales. Usa `SEED_FORCE=1 pnpm seed` o `pnpm wp:load --reset`.')
  process.exit(0)
}

if (force) {
  const order: CollectionSlug[] = [
    'departamentos',
    'familias',
    'cursos-academicos',
  ]
  for (const collection of order) {
    await payload.delete({ collection, where: { id: { exists: true } }, context: ctx })
  }
}

/* -------- Admin user -------- */
const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@artediez.local'
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'cambia-esto-ya'
const existing = await payload.find({
  collection: 'users',
  where: { email: { equals: adminEmail } },
  limit: 1,
})
if (!existing.docs.length) {
  await payload.create({
    collection: 'users',
    data: { email: adminEmail, password: adminPassword, nombre: 'Administración', roles: ['admin'] },
  })
  payload.logger.info(`Admin creado: ${adminEmail}`)
}

/* -------- 5 Official Professional Families (IA v1.5 order 01..05 & locked design tokens) -------- */
const familiasData = [
  {
    nombre: 'Comunicación gráfica y audiovisual',
    slug: 'comunicacion-grafica',
    tokenColor: 'orange' as const,
    orden: 1,
    resumen: 'Imagen, tipografía, edición, pantalla, animación y fotografía.',
  },
  {
    nombre: 'Artes del libro',
    slug: 'artes-del-libro',
    tokenColor: 'sky' as const,
    orden: 2,
    resumen: 'Grabado, estampación y obra gráfica original.',
  },
  {
    nombre: 'Diseño de producto',
    slug: 'diseno-producto',
    tokenColor: 'sand' as const,
    orden: 3,
    resumen: 'Mobiliario, prototipado, modelismo industrial y maquetismo.',
  },
  {
    nombre: 'Diseño de interiores',
    slug: 'diseno-interiores',
    tokenColor: 'garnet' as const,
    orden: 4,
    resumen: 'Proyectos de decoración, arquitectura efímera y escaparatismo.',
  },
  {
    nombre: 'Diseño de moda',
    slug: 'diseno-moda',
    tokenColor: 'mauve' as const,
    orden: 5,
    resumen: 'Estilismo y modelismo de indumentaria.',
  },
]

const famBySlug: Record<string, number> = {}
for (const fam of familiasData) {
  const created = await payload.create({ collection: 'familias', data: fam, context: ctx })
  famBySlug[fam.slug] = created.id
}

/* -------- Teaching Departments (5 specialty + 6 transversal) -------- */
const departamentosData = [
  { nombre: 'Comunicación gráfica y audiovisual', slug: 'depto-comunicacion-grafica', tipo: 'especialidad-artistica' as const, orden: 1, familiaVinculada: famBySlug['comunicacion-grafica'] },
  { nombre: 'Artes del libro', slug: 'depto-artes-del-libro', tipo: 'especialidad-artistica' as const, orden: 2, familiaVinculada: famBySlug['artes-del-libro'] },
  { nombre: 'Diseño de producto', slug: 'depto-diseno-producto', tipo: 'especialidad-artistica' as const, orden: 3, familiaVinculada: famBySlug['diseno-producto'] },
  { nombre: 'Diseño de interiores', slug: 'depto-diseno-interiores', tipo: 'especialidad-artistica' as const, orden: 4, familiaVinculada: famBySlug['diseno-interiores'] },
  { nombre: 'Diseño de moda', slug: 'depto-diseno-moda', tipo: 'especialidad-artistica' as const, orden: 5, familiaVinculada: famBySlug['diseno-moda'] },
  { nombre: 'Formación y orientación laboral (FOL)', slug: 'depto-fol', tipo: 'transversal-troncal' as const, orden: 6 },
  { nombre: 'Idiomas', slug: 'depto-idiomas', tipo: 'transversal-troncal' as const, orden: 7 },
  { nombre: 'Historia del arte y del diseño', slug: 'depto-historia', tipo: 'transversal-troncal' as const, orden: 8 },
  { nombre: 'Dibujo y expresión plástica', slug: 'depto-dibujo', tipo: 'transversal-troncal' as const, orden: 9 },
  { nombre: 'Medios informáticos', slug: 'depto-medios-informaticos', tipo: 'transversal-troncal' as const, orden: 10 },
  { nombre: 'Relaciones internacionales y movilidad', slug: 'internacionalizacion', tipo: 'coordinacion' as const, orden: 11 },
]
for (const dep of departamentosData) {
  await payload.create({ collection: 'departamentos', data: dep, context: ctx })
}

/* -------- Current Academic Year & Globals -------- */
const curso = await payload.create({
  collection: 'cursos-academicos',
  data: { nombre: '2026-27', inicio: '2026-09-01', fin: '2027-06-30', estado: 'vigente' },
  context: ctx,
})

await payload.updateGlobal({
  slug: 'estructura-horaria',
  data: {
    tramosManana: DEFAULT_TRAMOS_MANANA,
    tramosTarde: DEFAULT_TRAMOS_TARDE,
  },
  context: ctx,
})

await payload.updateGlobal({
  slug: 'ajustes',
  data: {
    cursoVigente: curso.id,
    horarioSecretaria: 'Lunes a viernes, de 08:15 a 21:15 h',
    emails: {
      secretaria: 'escuela@artediez.es',
      jefatura: 'jefaturadeestudios@artediez.es',
      erasmus: 'erasmus@artediez.es',
    },
  },
  context: ctx,
})

payload.logger.info('Seed base IA v1.5 completado.')
process.exit(0)
