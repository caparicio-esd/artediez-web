/**
 * Demo content that mirrors the structure of artediez.es
 * (home page, news post, course page and international blog post).
 *
 *   pnpm seed:demo
 *
 * Additive and idempotent: creates or updates by slug, never deletes.
 * Images are locally generated placeholders; all copy is sample text.
 */
import config from '@payload-config'
import { getPayload, type CollectionSlug } from 'payload'
import sharp from 'sharp'
import { slugify } from '@/fields/slug'
import { a, b, doc, i, img, p, ul } from './lexical'
import { seedSecciones } from './demo-secciones'

const ctx = { disableRevalidate: true }
const payload = await getPayload({ config })
const log = (m: string) => payload.logger.info(m)

/* ------------------------------------------------------------------ helpers */

async function upsert<T extends Record<string, unknown>>(
  collection: CollectionSlug,
  where: Record<string, unknown>,
  data: T,
): Promise<{ id: number }> {
  const { docs } = await payload.find({ collection, where: where as never, limit: 1, depth: 0, draft: true })
  if (docs[0]) {
    return (await payload.update({ collection, id: docs[0].id, data: data as never, context: ctx })) as { id: number }
  }
  return (await payload.create({ collection, data: data as never, context: ctx, draft: false })) as { id: number }
}

/** Abstract placeholder image (coloured shapes on a background) generated with sharp. */
async function placeholder(alt: string, w: number, h: number, palette: string[], seed: number) {
  const existing = await payload.find({ collection: 'media', where: { alt: { equals: alt } }, limit: 1, depth: 0 })
  if (existing.docs[0]) return existing.docs[0].id

  let s = seed
  const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647)
  const shapes = Array.from({ length: 7 }, (_, k) => {
    const c = palette[k % palette.length]
    const x = rnd() * w
    const y = rnd() * h
    const r = (0.15 + rnd() * 0.45) * Math.min(w, h)
    return rnd() > 0.5
      ? `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${0.55 + rnd() * 0.4}"/>`
      : `<rect x="${x - r}" y="${y - r / 2}" width="${r * 2}" height="${r}" fill="${c}" opacity="${0.5 + rnd() * 0.4}" transform="rotate(${rnd() * 60 - 30} ${x} ${y})"/>`
  }).join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}">
    <defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${palette[0]}"/><stop offset="1" stop-color="#1a1a1a"/></linearGradient>
    <filter id="n"><feTurbulence baseFrequency="0.9" numOctaves="2"/><feColorMatrix values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.08 0"/></filter></defs>
    <rect width="100%" height="100%" fill="url(#g)"/>${shapes}<rect width="100%" height="100%" filter="url(#n)"/></svg>`
  const data = await sharp(Buffer.from(svg)).jpeg({ quality: 82 }).toBuffer()
  const name = `${slugify(alt).slice(0, 40)}-${seed}.jpg`
  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: 'image/jpeg', name, size: data.length },
    context: ctx,
  })
  return doc.id
}

const P = {
  ocre: ['#b59a01', '#f3d36b', '#5c4a00', '#ffffff'],
  fucsia: ['#e002d8', '#ff9df5', '#3b0038', '#f5f5f5'],
  azul: ['#548dbf', '#a9d0f5', '#14304d', '#ffffff'],
  verde: ['#39dd02', '#b9ff9c', '#0f3d00', '#ffffff'],
  rojo: ['#db021b', '#ff8a96', '#3d0007', '#ffffff'],
  naranja: ['#c05114', '#f3a712', '#2a1205', '#fff4e0'],
  gris: ['#6b6b6b', '#d0d0d0', '#222222', '#f3a712'],
}

/* ------------------------------------------------------------------ taxonomies */

// Areas use the slugs from the current URLs (/oferta-educativa/<area>/…)
const areaSlugs: [string, string, string, string][] = [
  ['grafico', 'diseno-grafico', 'Comunicación Gráfica y Audiovisual', '#E4572E'],
  ['artes-del-libro', 'artes-del-libro', 'Artes del Libro', '#29335C'],
  ['industrial', 'area-de-diseno-industrial', 'Diseño de Producto', '#F3A712'],
  ['interiores', 'diseno-de-interiores', 'Diseño de Interiores', '#669BBC'],
  ['moda', 'diseno-de-moda', 'Diseño de Moda', '#A8C686'],
]
const areas: Record<string, number> = {}
for (const [old, slug, nombre, color] of areaSlugs) {
  const doc = await upsert('areas', { or: [{ slug: { equals: old } }, { slug: { equals: slug } }] }, { nombre, slug, color })
  areas[slug] = doc.id
}

const categorias: Record<string, number> = {}
for (const nombre of ['Noticias', 'Proyectos', 'Escuela', 'Actividades', 'Eventos', 'Talleres', 'Premios']) {
  const slug = slugify(nombre)
  categorias[slug] = (await upsert('categorias', { slug: { equals: slug } }, { nombre, slug })).id
}

const blogDefs = [
  {
    slug: 'internacional',
    nombre: 'Internacional',
    ruta: 'international',
    descripcion: 'Intercambios y erasmus+',
    acerca:
      'Este blog pertenece al área de internacional de la escuela artediez.\n\n' +
      'La Escuela de Arte número diez es un centro público con una larga trayectoria en las enseñanzas de Artes Plásticas y Diseño.\n\n' +
      'En ella se imparten enseñanzas artísticas de todas las áreas del Diseño: Diseño Gráfico, Diseño de Interiores, Diseño Industrial y Diseño de Moda.',
    menu: [
      { label: 'Movilidad Estudiantes', url: '/internacional/movilidad-estudiantes' },
      { label: 'Movilidad Profesores', url: '/internacional/movilidad-profesorado' },
      { label: 'Noticias', url: '/international' },
    ],
  },
  { slug: 'industrial', nombre: 'Diseño de producto', ruta: 'industrial', area: areas['area-de-diseno-industrial'] },
  { slug: 'moda', nombre: 'Diseño de moda', ruta: 'moda', area: areas['diseno-de-moda'] },
  { slug: 'interiores', nombre: 'Diseño de interiores', ruta: 'interiores', area: areas['diseno-de-interiores'] },
  { slug: 'grafico', nombre: 'Diseño gráfico', ruta: 'grafico', area: areas['diseno-grafico'] },
  { slug: 'alumnos', nombre: 'Alumnos', ruta: 'blog-alumnos' },
  { slug: 'general', nombre: 'General', ruta: '' },
]
const blogs: Record<string, number> = {}
for (const def of blogDefs) blogs[def.slug] = (await upsert('blogs', { slug: { equals: def.slug } }, def)).id
log('Taxonomías listas')

/* ------------------------------------------------------------------ images */

const slides = [
  await placeholder('Carrusel · taller de papel', 1600, 520, P.ocre, 11),
  await placeholder('Carrusel · estudio de fotografía', 1600, 520, P.azul, 12),
  await placeholder('Carrusel · exposición de moda', 1600, 520, P.fucsia, 13),
  await placeholder('Carrusel · maquetas de interiores', 1600, 520, P.verde, 14),
  await placeholder('Carrusel · grabado y estampación', 1600, 520, P.rojo, 15),
]
const cabeceras = [
  await placeholder('Cabecera · tipos móviles', 1920, 420, P.gris, 21),
  await placeholder('Cabecera · plató', 1920, 420, P.naranja, 22),
  await placeholder('Cabecera · aula de dibujo', 1920, 420, P.azul, 23),
]
const imgMalta = await placeholder('Jornadas internacionales en Malta', 1000, 1300, P.naranja, 31)
const imgAnimacion = await placeholder('Cartel del ciclo de animación', 800, 600, P.gris, 32)
const imgBlogs = {
  industrial: await placeholder('Identidad y percepción · objeto', 800, 1000, P.ocre, 41),
  moda: await placeholder('Alegorías de la naturaleza · editorial', 800, 1050, P.verde, 42),
  interiores: await placeholder('Itinerarios sonoros · instalación', 800, 600, P.azul, 43),
  grafico: await placeholder('Ilustración seleccionada', 800, 800, P.rojo, 44),
  alumnos: await placeholder('Álbum ilustrado premiado', 800, 660, P.fucsia, 45),
}
const imgFoto = await placeholder('Plató de fotografía', 1920, 420, P.ocre, 51)
log('Imágenes listas')

/* ------------------------------------------------------------------ course: Photography */

const modulos = [
  ['Formación y orientación laboral', '1', 2],
  ['Fundamentos de la representación y la expresión visual', '1', 4],
  ['Historia de la fotografía', '1', 3],
  ['Lenguaje y tecnología audiovisual', '1', 8],
  ['Medios informáticos', '1', 3],
  ['Teoría de la imagen', '1', 2],
  ['Teoría fotográfica', '1', 8],
  ['Informática aplicada a la fotografía', '2', 4],
  ['Iniciativa emprendedora', '2', 2],
  ['Lengua extranjera profesional', '2', 2],
  ['Proyectos de fotografía', '2', 10],
  ['Técnica fotográfica', '2', 9],
  ['Técnicas finales fotográficas', '2', 3],
] as const

await upsert(
  'ciclos',
  { slug: { equals: 'fotografia-artistica' } },
  {
    nombre: 'Fotografía',
    slug: 'fotografia-artistica',
    area: areas['diseno-grafico'],
    nivel: 'superior',
    duracionHoras: 2000,
    cursos: 2,
    ects: 120,
    titulacion: 'Técnico Superior de Artes Plásticas y Diseño en Fotografía (LOE)',
    turno: '1º curso turno tarde // 2º curso turno de mañana\nturno de mañana: 8.15 a 15.15 h · turno de tarde: 14.15 a 21.15 h',
    practicas: 'en 2º curso',
    resumen: 'Ciclo de grado superior de la familia de Comunicación Gráfica y Audiovisual.',
    descripcion: doc(
      p('El ciclo forma en los procesos de creación, composición, técnica y estilo fotográfico, con una intención estética y comunicativa: contar y transmitir a través de la imagen.'),
      p('La formación combina teoría y práctica para trabajar como profesional en los distintos campos de la fotografía: documental, artística, de objeto o de representación.'),
    ),
    modulos: [
      ...modulos.map(([nombre, curso, horas]) => ({ nombre, curso, horas, tipo: 'semanal' })),
      { nombre: 'Módulo de Proyecto Integrado', curso: '2', horas: 50, tipo: 'total' },
      { nombre: 'Fase formación práctica', curso: '2', horas: 200, tipo: 'total' },
    ],
    salidas: [
      { texto: 'fotografía de moda' },
      { texto: 'arquitectura' },
      { texto: 'producto' },
      { texto: 'publicitaria' },
    ],
    imagen: imgFoto,
    _status: 'published',
  },
)
log('Ciclo Fotografía listo')

/* ------------------------------------------------------------------ news (main blog) */

const cat = (...s: string[]) => s.map((x) => categorias[x])

const posts = [
  {
    slug: 'admitidos-pfc-26-27-definitivos-e-instrucciones-de-matriculacion',
    titulo: 'ADMITIDOS PFC 26-27 definitivos e instrucciones de MATRICULACIÓN',
    color: '#b59a01',
    categorias: cat('noticias', 'proyectos'),
    publishedAt: '2026-10-26T10:00:00.000Z',
    firma: 'Jefatura de estudios Artediez',
    extracto: 'Listados definitivos de proyectos finales admitidos e instrucciones para formalizar la matrícula.',
    contenido: doc(
      p('Cada tribunal ha publicado los listados definitivos. Consulta a continuación cómo acceder a los de tu especialidad:'),
      ul(
        [b('GRABADO Y ESTAMPACIÓN:'), ' sin cambios respecto al listado provisional.'],
        [b('DISEÑO DE INTERIORES:'), ' las calificaciones definitivas están en el aula virtual de cada ciclo.'],
        [b('DISEÑO DE MODA:'), ' el listado se publica en el aula virtual (curso «Proyecto Final») y en el tablón de la Escuela.'],
        [b('COMUNICACIÓN GRÁFICA Y AUDIOVISUAL:'), ' consulta el aula virtual de tu ciclo con tus credenciales de EducaMadrid.'],
      ),
      p('Para acceder como invitado, selecciona ', b('Entrar como invitado'), ' e introduce la contraseña que recibiste en el correo del formulario de entrega.'),
      p(b('INSTRUCCIONES PARA LA MATRICULACIÓN DE LOS ALUMNOS ADMITIDOS')),
      ul(['La matrícula se realiza a través de la ', a('/la-escuela-de-arte-numero-diez/secretaria', 'Secretaría virtual'), '.'], ['Revisa los ', a('/la-escuela-de-arte-numero-diez/secretaria/1-tasas-y-pagos', 'precios públicos y formas de pago'), ' antes de empezar.']),
      p(b('PLAZO DE MATRICULACIÓN: '), 'consulta las fechas en el calendario de actuaciones.'),
    ),
  },
  {
    slug: 'listados-provisionales-de-anteproyectos-admitidos-pfc-26-27',
    titulo: 'LISTADOS PROVISIONALES de anteproyectos aptos_no aptos. PFC 26-27',
    color: '#e002d8',
    categorias: cat('escuela', 'noticias', 'proyectos'),
    publishedAt: '2026-10-20T10:00:00.000Z',
    firma: 'Jefatura de estudios Artediez',
    extracto: 'Publicados los listados provisionales de anteproyectos de proyecto final.',
    contenido: doc(p('Los listados provisionales de anteproyectos aptos y no aptos están disponibles en el aula virtual de cada ciclo.'), p('Hay un plazo de tres días hábiles para presentar alegaciones.')),
  },
  {
    slug: 'panorama-de-la-animacion-polaca',
    titulo: 'Panorama de la Animación Polaca. JUEVES 22 DE OCTUBRE EN ARTEDIEZ',
    imagenDestacada: imgAnimacion,
    categorias: cat('actividades', 'eventos', 'noticias', 'proyectos', 'talleres'),
    publishedAt: '2026-10-15T10:00:00.000Z',
    extracto: 'Proyección y coloquio sobre el cine de animación polaco contemporáneo.',
    contenido: doc(p('Sesión de proyección y coloquio abierta al alumnado de todos los ciclos.'), p(b('Jueves 22 de octubre'), ' · salón de actos.')),
  },
  {
    slug: 'horarios-grupos-de-2o',
    titulo: 'HORARIOS 26-27 GRUPOS SEGUNDO',
    color: '#548dbf',
    categorias: cat('escuela', 'noticias'),
    publishedAt: '2026-09-10T10:00:00.000Z',
    extracto: 'Horarios de los grupos de segundo curso.',
    contenido: doc(p('Consulta los horarios de los grupos de segundo curso para el curso 2026-27.')),
  },
  {
    slug: 'horario-grupos-de-primero',
    titulo: 'HORARIOS 26-27 GRUPOS PRIMERO',
    color: '#39dd02',
    categorias: cat('escuela', 'noticias'),
    publishedAt: '2026-09-09T10:00:00.000Z',
    extracto: 'Horarios de los grupos de primer curso.',
    contenido: doc(p('Consulta los horarios de los grupos de primer curso para el curso 2026-27.')),
  },
  {
    slug: 'entrega-anteproyecto-pfcs-2026-27',
    titulo: 'ENTREGA ANTEPROYECTO PFCs 2026-27',
    color: '#db021b',
    categorias: cat('escuela', 'noticias', 'proyectos'),
    publishedAt: '2026-09-30T10:00:00.000Z',
    extracto: 'Plazos e instrucciones para la entrega del anteproyecto.',
    contenido: doc(p('El anteproyecto se entrega a través del formulario habilitado en el aula virtual de cada ciclo.')),
  },
]

const destacadas: number[] = []
for (const post of posts) {
  const doc = await upsert('posts', { slug: { equals: post.slug } }, { ...post, blog: blogs.general, _status: 'published' })
  destacadas.push(doc.id)
}

/* ------------------------------------------------------------------ area blog posts */

const blogPosts = [
  {
    blog: 'internacional',
    slug: 'artediez-participa-en-las-jornadas-internacionales-de-mcast-en-malta',
    titulo: 'Artediez participa en las Jornadas Internacionales de MCAST en Malta',
    publishedAt: '2026-11-25T10:00:00.000Z',
    firma: 'Coordinador Erasmus',
    imagenDestacada: imgMalta,
    extracto:
      'Del 16 al 20 de noviembre, el Departamento de Internacionalización representó a la Escuela en la International Staff Week del Malta College of Arts, Science and Technology.',
    contenido: doc(
      p(
        'Del 16 al 20 de noviembre de 2026, el Departamento de Internacionalización representó a la Escuela en el ',
        i('International Staff Week Programme'),
        ' del ',
        b('Malta College of Arts, Science and Technology (MCAST)'),
        '. El encuentro reunió a responsables de programas Erasmus+ de nueve países europeos para compartir experiencias, conocer otros modelos educativos y abrir nuevas vías de cooperación.',
      ),
      img(imgMalta),
      p('Durante la semana se visitaron talleres y estudios del instituto y se plantearon futuras movilidades de estudiantes y profesorado.'),
    ),
  },
  {
    blog: 'industrial',
    slug: 'identidad-y-percepcion',
    titulo: 'IDENTIDAD Y PERCEPCIÓN',
    publishedAt: '2026-11-20T10:00:00.000Z',
    imagenDestacada: imgBlogs.industrial,
    extracto: 'Mirar al otro para entender cómo miramos.',
  },
  {
    blog: 'moda',
    slug: 'alegorias-de-la-naturaleza',
    titulo: 'Alegorías de la naturaleza',
    publishedAt: '2026-11-12T10:00:00.000Z',
    imagenDestacada: imgBlogs.moda,
    extracto: 'Proyecto de estilismo que reivindica la relación entre la naturaleza y quienes dependemos de ella.',
  },
  {
    blog: 'interiores',
    slug: 'ciclo-de-arquitectura-efimera-itinerarios-sonoros',
    titulo: 'Ciclo de Arquitectura Efímera en el taller «ITINERARIOS SONOROS» de Medialab-Prado',
    publishedAt: '2026-11-05T10:00:00.000Z',
    imagenDestacada: imgBlogs.interiores,
    extracto: 'El alumnado de Arquitectura Efímera participa en un taller de instalaciones sonoras.',
  },
  {
    blog: 'grafico',
    slug: 'ilustracion-seleccionada-certamenes-internacionales',
    titulo: 'Una antigua alumna de Ilustración, seleccionada en dos certámenes internacionales',
    publishedAt: '2026-10-28T10:00:00.000Z',
    imagenDestacada: imgBlogs.grafico,
    extracto: 'Su trabajo ha sido elegido en dos convocatorias de prestigio del ámbito de la ilustración.',
  },
  {
    blog: 'alumnos',
    slug: 'premio-apim-nuevos-talentos',
    titulo: 'PREMIO APIM · NUEVOS TALENTOS',
    publishedAt: '2026-10-22T10:00:00.000Z',
    imagenDestacada: imgBlogs.alumnos,
    extracto: 'Un álbum ilustrado autobiográfico en cuatro tiempos gana en la categoría de nuevos talentos.',
  },
]

for (const bp of blogPosts) {
  await upsert(
    'posts',
    { slug: { equals: bp.slug } },
    {
      ...bp,
      blog: blogs[bp.blog],
      contenido: 'contenido' in bp ? bp.contenido : doc(p(bp.extracto)),
      _status: 'published',
    },
  )
}
log('Entradas listas')

/* ------------------------------------------------------------------ globals */

await payload.updateGlobal({
  slug: 'portada',
  context: ctx,
  data: {
    slides,
    cabeceras,
    destacadas,
    intro: [
      {
        contenido: doc(
          p('La Escuela Artediez es ', b('un Centro público en Madrid.')),
          p(
            'En ella se imparten ',
            a('/oferta-educativa', 'enseñanzas de AA.PP y DISEÑO'),
            ': ',
            a('/oferta-educativa/diseno-grafico', 'C. Gráfica y audiovisual, Artes del libro'),
            ', ',
            a('/oferta-educativa/diseno-de-interiores', 'Diseño de Interiores'),
            ', ',
            a('/oferta-educativa/area-de-diseno-industrial', 'Diseño de Producto'),
            ' y ',
            a('/oferta-educativa/diseno-de-moda', 'D. de Moda.'),
          ),
        ),
      },
      {
        contenido: doc(
          p('En la actualidad, sus enseñanzas se encuadran en el Espacio Europeo de Educación Superior.'),
          p('Artediez ha firmado la ', i('Erasmus Charter for Higher Education.')),
        ),
      },
      {
        contenido: doc(
          p(
            'La Escuela es miembro de ',
            a('http://www.escuelasdearte.es/', 'CEA'),
            ', Confed. de Escuelas de AA.PP y Diseño, de ',
            a('http://www.acesea.es/', 'ACESEA'),
            ', Asociación Española de Centros Sup. de Enseñanzas Artísticas y ',
            a('http://www.dimad.org', 'DIMAD'),
            ', Asociación de Diseñadores de Madrid.',
          ),
        ),
      },
    ],
  },
})

await seedSecciones({ payload, upsert: upsert as never, areas, categorias, blogs, placeholder, P })

const L = (label: string, url: string) => ({ label, tipo: 'externo' as const, url })

const header = await payload.findGlobal({ slug: 'header', depth: 0 })
if (!header.nav?.length || process.env.SEED_FORCE === '1') {
  await payload.updateGlobal({
    slug: 'header',
    context: ctx,
    data: {
      nav: [
        {
          ...L('Escuela', '/la-escuela-de-arte-numero-diez'),
          children: [
            L('Descripción', '/la-escuela-de-arte-numero-diez'),
            L('Historia de la escuela', '/historia-de-la-escuela'),
            L('Premios', '/premios'),
            L('Legislación', '/legislacion'),
            L('Documentos institucionales', '/blog/documentos-institucionales-24-25'),
          ],
        },
        {
          ...L('Acceso', '/home/acceso'),
          children: [
            L('Requisitos de acceso', '/home/acceso/1-requisitos-de-acceso'),
            L('Acceso directo', '/home/acceso/1-requisitos-de-acceso/exencion-prueba-especifica'),
            L('Acceso por prueba específica', '/home/acceso/1-requisitos-de-acceso/2-sin-requisitos-de-acceso/3b-parte-especifica'),
            L('Proceso de admisión 2026-27', '/blog/proceso-admision-2026-2027'),
          ],
        },
        {
          ...L('Secretaría', '/la-escuela-de-arte-numero-diez/secretaria'),
          children: [
            L('TASAS y PAGOS de matrícula', '/la-escuela-de-arte-numero-diez/secretaria/1-tasas-y-pagos'),
            L('Solicitar BECA del Ministerio de Educación', '/la-escuela-de-arte-numero-diez/secretaria/pedir-una-beca'),
            L('Solicitar ANULACIÓN de matrícula', '/la-escuela-de-arte-numero-diez/secretaria/anular-matricula'),
            L('Solicitar CONVALIDACIONES', '/la-escuela-de-arte-numero-diez/secretaria/convalidar'),
            L('Necesito un CERTIFICADO', '/la-escuela-de-arte-numero-diez/secretaria/11-necesito-un-certificado'),
            L('Solicitar mi TÍTULO', '/la-escuela-de-arte-numero-diez/secretaria/solicitar-titulos'),
          ],
        },
        {
          ...L('Oferta Educativa', '/oferta-educativa'),
          children: [
            L('Comunicación Gráfica y Audiovisual', '/oferta-educativa/diseno-grafico'),
            L('Fotografía', '/oferta-educativa/diseno-grafico/fotografia-artistica'),
            L('Ilustración', '/oferta-educativa/diseno-grafico/ilustracion'),
            L('Artes del Libro', '/oferta-educativa/artes-del-libro'),
            L('Diseño de Producto', '/oferta-educativa/area-de-diseno-industrial'),
            L('Diseño de Interiores', '/oferta-educativa/diseno-de-interiores'),
            L('Diseño de Moda', '/oferta-educativa/diseno-de-moda'),
            L('Muestras de proyectos finales', '/proyectos'),
          ],
        },
        {
          ...L('Estudiantes', '/estudiantes'),
          children: [
            L('Inscripción bolsa de empleo', '/inscripcion-bolsa-de-empleo'),
            L('Biblioteca', '/biblioteca'),
            L('HORARIOS 26-27 GRUPOS PRIMERO', '/blog/horario-grupos-de-primero'),
            L('HORARIOS 26-27 GRUPOS SEGUNDO', '/blog/horarios-grupos-de-2o'),
          ],
        },
        {
          ...L('Internacional', '/internacional'),
          children: [
            L('Erasmus+', '/internacional/erasmus'),
            L('Movilidad estudiantes', '/internacional/movilidad-estudiantes'),
            L('Movilidad profesorado', '/internacional/movilidad-profesorado'),
            L('Centros asociados / Partners', '/internacional/centros-asociados-partners'),
            L('Blog', '/international'),
          ],
        },
        L('Contacto', '/contacto'),
      ],
    },
  })
}

const footer = await payload.findGlobal({ slug: 'footer', depth: 0 })
if (!footer.columnas?.length || process.env.SEED_FORCE === '1') {
  await payload.updateGlobal({
    slug: 'footer',
    context: ctx,
    data: {
      horario: 'El centro abre de lunes a viernes, de 08,15 a 21,15 horas.',
      direccion: 'Av. de la Ciudad de Barcelona, 25.\n28007 Madrid.',
      telefonos: [{ numero: '915 512 645' }, { numero: '915 012 241' }],
      columnas: [
        {
          titulo: 'Escuela',
          enlaces: [
            L('Descripción', '/la-escuela-de-arte-numero-diez'),
            L('Historia de la escuela', '/historia-de-la-escuela'),
            L('Noticias', '/blog'),
            L('Actividades', '/blog/category/actividades'),
            L('Premios', '/premios'),
            L('ACCESO a los estudios', '/home/acceso'),
            L('Secretaría', '/la-escuela-de-arte-numero-diez/secretaria'),
            L('Legislación', '/legislacion'),
          ],
        },
        {
          titulo: 'Alumnos',
          enlaces: [L('Muestra de proyectos finales', '/proyectos'), L('Inscripción bolsa de empleo', '/inscripcion-bolsa-de-empleo')],
        },
        { titulo: 'Legal', enlaces: [L('Información Legal', '/informacion-legal'), L('Política de privacidad', '/politica-de-privacidad')] },
        {
          titulo: 'Oferta Educativa',
          enlaces: [
            L('Comunicación Gráfica y Audiovisual', '/oferta-educativa/diseno-grafico'),
            L('Fotografía', '/oferta-educativa/diseno-grafico/fotografia-artistica'),
            L('Ilustración', '/oferta-educativa/diseno-grafico/ilustracion'),
            L('Artes del Libro', '/oferta-educativa/artes-del-libro'),
            L('Diseño de Producto', '/oferta-educativa/area-de-diseno-industrial'),
            L('Diseño de Interiores', '/oferta-educativa/diseno-de-interiores'),
            L('Diseño de Moda', '/oferta-educativa/diseno-de-moda'),
          ],
        },
        {
          titulo: 'Internacional',
          enlaces: [
            L('Erasmus+', '/internacional/erasmus'),
            L('Movilidad estudiantes', '/internacional/movilidad-estudiantes'),
            L('Centros asociados / Partners', '/internacional/centros-asociados-partners'),
            L('Incoming Students', '/internacional/incoming-students'),
          ],
        },
        {
          titulo: 'Actividades',
          enlaces: [L('Conferencias', '/blog/category/conferencias'), L('Exposiciones', '/blog/category/exposiciones'), L('Talleres', '/blog/category/talleres')],
        },
        {
          titulo: 'Blogs',
          enlaces: [
            L('Diseño Gráfico', '/grafico'),
            L('Diseño de producto', '/industrial'),
            L('Diseño de Interiores', '/interiores'),
            L('Diseño de Moda', '/moda'),
            L('Internacional', '/international'),
          ],
        },
      ],
    },
  })
}

log('Globals listos. Demo completada.')
process.exit(0)
