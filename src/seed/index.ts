/**
 * Base development data.  Usage:  pnpm seed
 * Idempotent: does nothing if areas already exist (`SEED_FORCE=1 pnpm seed` wipes and reseeds).
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import { slugify } from '@/fields/slug'

const ctx = { disableRevalidate: true }

const richText = (...paragraphs: string[]) => ({
  root: {
    type: 'root',
    format: '' as const,
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: paragraphs.map((text) => ({
      type: 'paragraph',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      textFormat: 0,
      children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
    })),
  },
})

const payload = await getPayload({ config })
const force = process.argv.includes('--force') || process.env.SEED_FORCE === '1'

const { totalDocs } = await payload.count({ collection: 'areas' })
if (totalDocs > 0 && !force) {
  payload.logger.info('Ya hay datos. Usa `SEED_FORCE=1 pnpm seed` para repoblar.')
  process.exit(0)
}

if (force) {
  for (const collection of [
    'posts', 'proyectos', 'ciclos', 'tramites', 'pages', 'partners',
    'blogs', 'categorias', 'cursos-academicos', 'areas',
  ] as const) {
    await payload.delete({ collection, where: { id: { exists: true } }, context: ctx })
  }
}

/* -------- Admin user -------- */
const adminEmail = process.env.SEED_ADMIN_EMAIL || 'admin@artediez.local'
const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'cambia-esto-ya'
const existing = await payload.find({ collection: 'users', where: { email: { equals: adminEmail } }, limit: 1 })
if (!existing.docs.length) {
  await payload.create({
    collection: 'users',
    data: { email: adminEmail, password: adminPassword, nombre: 'Administración', roles: ['admin'] },
  })
  payload.logger.info(`Admin creado: ${adminEmail} / ${adminPassword}`)
}

/* -------- Taxonomies -------- */
const areasData = [
  { nombre: 'Comunicación Gráfica y Audiovisual', slug: 'grafico', color: '#E4572E' },
  { nombre: 'Artes del Libro', slug: 'artes-del-libro', color: '#29335C' },
  { nombre: 'Diseño de Producto', slug: 'industrial', color: '#F3A712' },
  { nombre: 'Diseño de Interiores', slug: 'interiores', color: '#669BBC' },
  { nombre: 'Diseño de Moda', slug: 'moda', color: '#A8C686' },
]
const areas: Record<string, number> = {}
for (const a of areasData) {
  const doc = await payload.create({ collection: 'areas', data: a, context: ctx })
  areas[a.slug] = doc.id
}

const categorias: Record<string, number> = {}
for (const nombre of [
  'Noticias', 'Proyectos', 'Escuela', 'Actividades', 'Eventos',
  'Talleres', 'Conferencias', 'Exposiciones', 'Premios de alumnos',
]) {
  const doc = await payload.create({ collection: 'categorias', data: { nombre, slug: slugify(nombre) }, context: ctx })
  categorias[doc.slug] = doc.id
}

const blogs: Record<string, number> = {}
for (const b of [
  { nombre: 'General', slug: 'general' },
  { nombre: 'Gráfico', slug: 'grafico', area: areas.grafico },
  { nombre: 'Industrial', slug: 'industrial', area: areas.industrial },
  { nombre: 'Interiores', slug: 'interiores', area: areas.interiores },
  { nombre: 'Moda', slug: 'moda', area: areas.moda },
  { nombre: 'Internacional', slug: 'internacional' },
  { nombre: 'Alumnos', slug: 'alumnos' },
]) {
  const doc = await payload.create({ collection: 'blogs', data: b, context: ctx })
  blogs[b.slug] = doc.id
}

const curso = await payload.create({
  collection: 'cursos-academicos',
  data: { nombre: '2026-27', inicio: '2026-09-01', fin: '2027-06-30' },
  context: ctx,
})
await payload.updateGlobal({
  slug: 'ajustes',
  data: {
    cursoVigente: curso.id,
    horarioSecretaria: 'Lunes a viernes, 10:00–13:00',
    emails: {
      secretaria: 'escuela@artediez.es',
      jefatura: 'jefaturadeestudios@artediez.es',
      erasmus: 'erasmus@artediez.es',
    },
  },
  context: ctx,
})

/* -------- Sample content -------- */
const ciclo = await payload.create({
  collection: 'ciclos',
  data: {
    nombre: 'Ilustración',
    slug: 'ilustracion',
    area: areas.grafico,
    nivel: 'superior',
    duracionHoras: 2000,
    titulacion: 'Técnico Superior de Artes Plásticas y Diseño en Ilustración',
    resumen: 'Ciclo formativo de grado superior de la familia de Comunicación Gráfica y Audiovisual.',
    descripcion: richText('Contenido de ejemplo. Sustituir por el texto real del ciclo.'),
    modulos: [
      { nombre: 'Dibujo aplicado a la ilustración', curso: '1', horas: 150 },
      { nombre: 'Técnicas de expresión gráfica', curso: '1', horas: 125 },
      { nombre: 'Proyectos de ilustración', curso: '2', horas: 200 },
    ],
    salidas: [{ texto: 'Ilustrador/a editorial' }, { texto: 'Ilustrador/a publicitario/a' }],
    _status: 'published',
  },
  context: ctx,
})

await payload.create({
  collection: 'posts',
  data: {
    titulo: 'Bienvenida al curso 2026-27',
    slug: 'bienvenida-curso-2026-27',
    extracto: 'Post de ejemplo creado por el seed.',
    contenido: richText('Este es un post de ejemplo.', 'Edítalo o bórralo desde el panel.'),
    blog: blogs.general,
    categorias: [categorias.noticias, categorias.escuela],
    areas: [areas.grafico],
    ciclos: [ciclo.id],
    publishedAt: new Date().toISOString(),
    _status: 'published',
  },
  context: ctx,
})

await payload.create({
  collection: 'tramites',
  data: {
    titulo: 'Anulación de matrícula',
    slug: 'anular-matricula',
    categoria: 'matricula',
    orden: 10,
    resumen: 'Cómo solicitar la anulación de matrícula y en qué plazos.',
    destinatarios: 'Alumnado matriculado en el curso vigente.',
    plazos: [{ descripcion: 'Plazo ordinario', inicio: '2027-01-15', fin: '2027-04-30' }],
    _status: 'published',
  },
  context: ctx,
})

const iso = (d: number) => new Date(Date.now() + d * 86_400_000).toISOString().slice(0, 10)
await payload.create({
  collection: 'tramites',
  data: {
    titulo: 'Solicitud de título',
    slug: 'solicitar-titulos',
    categoria: 'titulos-certificados',
    orden: 20,
    resumen: 'Solicitud del título de Técnico Superior al finalizar los estudios.',
    plazos: [
      { descripcion: 'Convocatoria de diciembre', inicio: iso(-10), fin: iso(20) },
      { descripcion: 'Convocatoria de enero', inicio: iso(25), fin: iso(45) },
    ],
    _status: 'published',
  },
  context: ctx,
})

await payload.create({
  collection: 'pages',
  data: {
    titulo: 'La escuela',
    slug: 'la-escuela',
    layout: [
      { blockType: 'hero', titulo: 'Escuela de Arte Número Diez', subtitulo: 'Página de ejemplo' },
      { blockType: 'textoRico', contenido: richText('Contenido de ejemplo de una página por bloques.') },
      { blockType: 'listaPosts', titulo: 'Últimas noticias', limite: 3 },
    ],
    _status: 'published',
  },
  context: ctx,
})

payload.logger.info('Seed completado.')
process.exit(0)
