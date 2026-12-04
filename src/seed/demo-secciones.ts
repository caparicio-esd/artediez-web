/**
 * Sections linked from the menu and footer (nested pages, procedures, courses per area,
 * final projects and partners). Imported from demo.ts. All copy is original sample text.
 */
import type { Payload } from 'payload'
import { a, b, doc, h, p, ul } from './lexical'

type Upsert = (collection: never, where: Record<string, unknown>, data: Record<string, unknown>) => Promise<{ id: number }>
type Ctx = {
  payload: Payload
  upsert: Upsert
  areas: Record<string, number>
  categorias: Record<string, number>
  blogs: Record<string, number>
  placeholder: (alt: string, w: number, h: number, palette: string[], seed: number) => Promise<number>
  P: Record<string, string[]>
}

const SECRETARIA = '/la-escuela-de-arte-numero-diez/secretaria'

export async function seedSecciones({ payload, upsert: up, areas, categorias, blogs, placeholder, P }: Ctx) {
  const upsert = up as unknown as (c: string, w: Record<string, unknown>, d: Record<string, unknown>) => Promise<{ id: number }>
  const log = (m: string) => payload.logger.info(m)

  /* -------------------------------------------------------------- extra categories */
  for (const [slug, nombre] of [
    ['conferencias', 'Conferencias'],
    ['exposiciones', 'Exposiciones'],
  ]) {
    categorias[slug] = (await upsert('categorias', { slug: { equals: slug } }, { nombre, slug })).id
  }

  /* -------------------------------------------------------------- nested pages */
  const texto = (...nodes: ReturnType<typeof p>[]) => ({ blockType: 'textoRico', contenido: doc(...nodes) })
  const hero = (titulo: string, subtitulo?: string) => ({ blockType: 'hero', titulo, subtitulo })

  async function page(slug: string, titulo: string, parent: number | null, layout: Record<string, unknown>[]) {
    const where = { and: [{ slug: { equals: slug } }, parent ? { parent: { equals: parent } } : { parent: { exists: false } }] }
    return (await upsert('pages', where, { titulo, slug, parent, layout, _status: 'published' })).id
  }

  // School
  const escuela = await page('la-escuela-de-arte-numero-diez', 'La Escuela', null, [
    hero('Escuela de Arte Número Diez', 'Centro público de enseñanzas artísticas de Artes Plásticas y Diseño en Madrid.'),
    texto(
      p('La Escuela imparte ciclos formativos de grado medio y superior en las principales áreas del diseño: comunicación gráfica y audiovisual, artes del libro, producto, interiores y moda.'),
      p('Su modelo combina talleres, proyectos reales y colaboración con empresas e instituciones, con una fuerte apuesta por la movilidad internacional.'),
    ),
    {
      blockType: 'enlaces',
      titulo: 'Conoce la escuela',
      items: [
        { label: 'Historia de la escuela', tipo: 'externo', url: '/historia-de-la-escuela', descripcion: 'De la escuela de artes y oficios al centro actual.' },
        { label: 'Secretaría', tipo: 'externo', url: SECRETARIA, descripcion: 'Matrícula, becas, títulos y certificados.' },
        { label: 'Premios', tipo: 'externo', url: '/premios', descripcion: 'Reconocimientos del alumnado y del profesorado.' },
        { label: 'Legislación', tipo: 'externo', url: '/legislacion', descripcion: 'Normativa que regula estas enseñanzas.' },
      ],
    },
  ])
  await page('secretaria', 'Secretaría', escuela, [
    hero('Secretaría', 'Todos los trámites administrativos, ordenados por tipo.'),
    texto(p('Atención presencial de lunes a viernes de 9 a 14 h. Para cualquier consulta escribe al correo de Secretaría indicando tu nombre, DNI y ciclo.')),
    { blockType: 'listaTramites', titulo: 'Trámites' },
  ])

  await page('historia-de-la-escuela', 'Historia de la escuela', null, [
    texto(
      p('La Escuela tiene su origen en las antiguas escuelas de artes y oficios madrileñas, orientadas a formar profesionales de los oficios artísticos.'),
      p('Con las sucesivas reformas educativas se incorporaron los ciclos formativos de Artes Plásticas y Diseño, y el centro se especializó en las áreas de diseño que imparte hoy.'),
      p('A lo largo de su historia ha mantenido talleres tradicionales —como el de grabado y estampación— junto a laboratorios digitales y platós.'),
    ),
  ])
  await page('premios', 'Premios', null, [
    texto(p('Selección de reconocimientos obtenidos por el alumnado en certámenes nacionales e internacionales.')),
    { blockType: 'listaPosts', titulo: 'Últimos premios', categoria: categorias.premios, limite: 6 },
  ])
  await page('legislacion', 'Legislación', null, [
    texto(
      p('Las enseñanzas profesionales de Artes Plásticas y Diseño están reguladas por la normativa estatal de educación y por los decretos de currículo de la Comunidad de Madrid.'),
      ul(
        ['Ley Orgánica de Educación y sus modificaciones.'],
        ['Real Decreto de ordenación de las enseñanzas profesionales de Artes Plásticas y Diseño.'],
        ['Decretos de currículo de cada título en la Comunidad de Madrid.'],
        ['Instrucciones de inicio de curso y de evaluación.'],
      ),
    ),
  ])

  // Admissions (nested under /home, a container inherited from WordPress)
  const home = await page('home', 'Inicio', null, [])
  const acceso = await page('acceso', 'Acceso', home, [
    hero('Acceso a los estudios', 'Requisitos, pruebas y calendario de admisión.'),
    texto(p('Para cursar un ciclo de Artes Plásticas y Diseño hay dos vías: el acceso directo con titulación y la prueba de acceso.')),
    {
      blockType: 'enlaces',
      items: [
        { label: 'Requisitos de acceso', tipo: 'externo', url: '/home/acceso/1-requisitos-de-acceso' },
        { label: 'Proceso de admisión 2026-27', tipo: 'externo', url: '/blog/proceso-admision-2026-2027' },
      ],
    },
  ])
  const requisitos = await page('1-requisitos-de-acceso', 'Requisitos de acceso', acceso, [
    texto(
      h('h2', 'Grado superior'),
      p('Bachillerato o equivalente y superar la prueba específica, salvo exención.'),
      h('h2', 'Grado medio'),
      p('Título de ESO o equivalente y superar la prueba específica, salvo exención.'),
      p('Si no tienes la titulación requerida, puedes acceder superando una prueba de madurez además de la específica.'),
    ),
  ])
  await page('exencion-prueba-especifica', 'Acceso directo', requisitos, [
    texto(
      p('Quedan exentos de la prueba específica quienes acrediten determinadas titulaciones relacionadas con las artes plásticas y el diseño, por ejemplo:'),
      ul(['Bachillerato de Artes.'], ['Título de Técnico o Técnico Superior de Artes Plásticas y Diseño de una familia relacionada.'], ['Titulaciones superiores de enseñanzas artísticas.']),
      p('La exención se solicita junto con la inscripción en el proceso de admisión.'),
    ),
  ])
  const sinReq = await page('2-sin-requisitos-de-acceso', 'Acceso sin requisitos académicos', requisitos, [
    texto(p('Quienes no tengan el título exigido pueden acceder superando una prueba de madurez (parte general) y la parte específica.')),
  ])
  await page('3b-parte-especifica', 'Prueba específica', sinReq, [
    texto(
      p('La parte específica valora las aptitudes artísticas y la sensibilidad hacia el diseño mediante ejercicios prácticos.'),
      ul(['Ejercicio de dibujo y representación.'], ['Ejercicio de composición o resolución de un problema de diseño.'], ['Análisis de una imagen o un objeto.']),
      p('Las fechas y el material necesario se publican con la convocatoria anual.'),
    ),
  ])

  // Students
  await page('estudiantes', 'Estudiantes', null, [
    texto(p('Información práctica para el alumnado: horarios, biblioteca, bolsa de empleo y aula virtual.')),
    {
      blockType: 'enlaces',
      items: [
        { label: 'Inscripción bolsa de empleo', tipo: 'externo', url: '/inscripcion-bolsa-de-empleo' },
        { label: 'Biblioteca', tipo: 'externo', url: '/biblioteca' },
        { label: 'Horarios de primero', tipo: 'externo', url: '/blog/horario-grupos-de-primero' },
        { label: 'Horarios de segundo', tipo: 'externo', url: '/blog/horarios-grupos-de-2o' },
      ],
    },
  ])
  await page('inscripcion-bolsa-de-empleo', 'Inscripción bolsa de empleo', null, [
    texto(
      p('La bolsa de empleo pone en contacto a alumnado y titulados con empresas y estudios que buscan perfiles de diseño.'),
      p('Para inscribirte envía tu currículum y portfolio indicando el ciclo cursado. Las ofertas se difunden por correo a las personas inscritas.'),
    ),
  ])
  await page('biblioteca', 'Biblioteca', null, [
    texto(
      p('La biblioteca reúne fondos especializados en diseño, arte, fotografía, tipografía e historia de la ilustración, además de revistas y proyectos finales de promociones anteriores.'),
      p(b('Horario: '), 'de lunes a viernes, en horario de mañana y tarde durante el periodo lectivo.'),
      p('El préstamo es gratuito para el alumnado y el profesorado del centro.'),
    ),
  ])

  // International
  const inter = await page('internacional', 'Internacional', null, [
    hero('Internacional', 'Erasmus+ y movilidad de estudiantes y profesorado.'),
    texto(p('La Escuela participa en el programa Erasmus+ y mantiene acuerdos con centros de diseño de toda Europa.')),
    { blockType: 'listaPosts', titulo: 'Noticias', blog: blogs.internacional, limite: 4 },
  ])
  await page('erasmus', 'Erasmus+', inter, [
    texto(
      p('Gracias a la carta Erasmus de Educación Superior, el alumnado de grado superior puede realizar estancias de estudios o prácticas en otros países europeos.'),
      p('Las convocatorias se publican cada curso con los plazos, requisitos de idioma y destinos disponibles.'),
    ),
  ])
  await page('movilidad-estudiantes', 'Movilidad estudiantes', inter, [
    texto(
      h('h2', 'Estudios'),
      p('Estancias de un semestre en un centro asociado, con reconocimiento de los módulos cursados.'),
      h('h2', 'Prácticas'),
      p('Realización de la fase de formación práctica en empresas o estudios de otro país europeo, también para recién titulados.'),
    ),
  ])
  await page('movilidad-profesorado', 'Movilidad profesorado', inter, [
    texto(p('El profesorado puede participar en estancias de docencia y de formación en centros asociados y en semanas internacionales.')),
  ])
  await page('centros-asociados-partners', 'Centros asociados / Partners', inter, [
    texto(p('Centros con los que la Escuela tiene acuerdo de intercambio vigente.')),
    { blockType: 'listaPartners', titulo: 'Partners' },
  ])
  await page('incoming-students', 'Incoming Students', inter, [
    texto(
      p('Welcome to the School of Art Número Diez. Exchange students can join our higher-level programmes in graphic, product, interior and fashion design.'),
      p('Applications are sent by the home institution. Classes are taught in Spanish; a basic level is recommended.'),
    ),
  ])
  await page('faq', 'Preguntas frecuentes', inter, [
    {
      blockType: 'acordeon',
      items: [
        { pregunta: '¿Quién puede solicitar una movilidad Erasmus+?', respuesta: doc(p('El alumnado matriculado en ciclos de grado superior, a partir del primer curso.')) },
        { pregunta: '¿Se reconocen los módulos cursados fuera?', respuesta: doc(p('Sí, según el acuerdo de aprendizaje firmado antes de la movilidad.')) },
        { pregunta: '¿Hay ayudas económicas?', respuesta: doc(p('Sí, la beca Erasmus+ cubre parte de los gastos de viaje y estancia según el país de destino.')) },
      ],
    },
  ])

  // Contact, legal, English
  await page('contacto', 'Contacto', null, [
    texto(
      p(b('Dirección: '), 'Av. de la Ciudad de Barcelona, 25. 28007 Madrid.'),
      p(b('Teléfonos: '), '915 512 645 · 915 012 241'),
      p(b('Horario del centro: '), 'de lunes a viernes, de 8:15 a 21:15 h.'),
      p('Para trámites administrativos consulta la ', a(SECRETARIA, 'Secretaría'), '.'),
    ),
  ])
  await page('informacion-legal', 'Información legal', null, [
    texto(p('Este sitio web pertenece a un centro público dependiente de la Consejería de Educación de la Comunidad de Madrid. Los contenidos se publican con fines informativos.')),
  ])
  await page('politica-de-privacidad', 'Política de privacidad', null, [
    texto(
      p('Los datos personales que se recogen a través de los formularios se tratan únicamente para atender la solicitud correspondiente y no se ceden a terceros.'),
      p('Puedes ejercer tus derechos de acceso, rectificación y supresión dirigiéndote a la Secretaría del centro.'),
    ),
  ])
  await page('en', 'English', null, [
    hero('School of Art Número Diez', 'Public school of Art and Design in Madrid.'),
    texto(
      p('We offer two-year programmes in graphic and audiovisual communication, book arts, product design, interior design and fashion design.'),
      p('International students: see ', a('/internacional/incoming-students', 'Incoming Students'), '.'),
    ),
  ])
  log('Páginas listas')

  /* -------------------------------------------------------------- procedures */
  const year = 2026
  const tramites = [
    {
      slug: '1-tasas-y-pagos',
      titulo: 'Tasas y pagos de matrícula',
      categoria: 'matricula',
      orden: 1,
      resumen: 'Precios públicos, exenciones y formas de pago.',
      destinatarios: 'Todo el alumnado que formaliza matrícula.',
      requisitos: doc(ul(['Las familias numerosas y otros colectivos tienen exenciones o bonificaciones.'], ['El pago puede fraccionarse en dos plazos.'])),
      procedimiento: doc(p('Genera el impreso de pago desde la secretaría virtual, abónalo en una entidad colaboradora o con tarjeta y adjunta el justificante a la matrícula.')),
    },
    {
      slug: 'pedir-una-beca',
      titulo: 'Solicitar beca del Ministerio de Educación',
      categoria: 'becas',
      orden: 2,
      resumen: 'Becas de carácter general para estudios postobligatorios.',
      destinatarios: 'Alumnado matriculado que cumpla los requisitos económicos y académicos.',
      plazos: [{ descripcion: 'Convocatoria general', inicio: `${year}-03-25`, fin: `${year}-05-14` }],
      procedimiento: doc(p('La solicitud se presenta en la sede electrónica del Ministerio. La Escuela verifica después los datos académicos.')),
      enlaceExterno: 'https://www.educacionfpydeportes.gob.es/',
    },
    {
      slug: 'convalidar',
      titulo: 'Solicitar convalidaciones',
      categoria: 'expediente',
      orden: 3,
      resumen: 'Convalidación de módulos cursados en otros estudios.',
      destinatarios: 'Alumnado con estudios previos relacionados.',
      plazos: [{ descripcion: 'Con la matrícula', inicio: `${year}-07-01`, fin: `${year}-10-15` }],
      procedimiento: doc(p('Presenta la solicitud en Secretaría con la certificación académica de los estudios cursados. Mientras se resuelve, debes asistir a clase.')),
    },
    {
      slug: '11-necesito-un-certificado',
      titulo: 'Necesito un certificado',
      categoria: 'titulos-certificados',
      orden: 4,
      resumen: 'Certificados de matrícula, notas o estudios terminados.',
      destinatarios: 'Alumnado actual y antiguo.',
      procedimiento: doc(p('Solicítalo por correo a Secretaría indicando el tipo de certificado. Los de matrícula son inmediatos; los académicos pueden tardar unos días.')),
    },
    {
      slug: 'solicitar-titulos',
      titulo: 'Solicitar mi título',
      categoria: 'titulos-certificados',
      orden: 5,
      resumen: 'Expedición del título de Técnico o Técnico Superior.',
      destinatarios: 'Alumnado que ha superado todos los módulos del ciclo.',
      requisitos: doc(ul(['Haber superado todos los módulos, la formación práctica y el proyecto.'], ['Abonar la tasa de expedición de título.'])),
      procedimiento: doc(p('Presenta en Secretaría la solicitud y el justificante de pago. Recibirás un resguardo con validez oficial hasta que llegue el título.')),
    },
  ]
  for (const t of tramites) await upsert('tramites', { slug: { equals: t.slug } }, { ...t, _status: 'published' })
  log('Trámites listos')

  /* -------------------------------------------------------------- courses per area */
  const ciclos: [string, string, string, 'superior' | 'medio', string][] = [
    ['grafica-impresa', 'Gráfica Impresa', 'diseno-grafico', 'superior', 'Diseño editorial, identidad y producción gráfica para soportes impresos.'],
    ['grafica-interactiva', 'Gráfica Interactiva', 'diseno-grafico', 'superior', 'Diseño de interfaces, web y productos digitales interactivos.'],
    ['animacion', 'Animación', 'diseno-grafico', 'superior', 'Animación 2D y 3D, motion graphics y narrativa audiovisual.'],
    ['grabado-y-estampacion', 'Grabado y Técnicas de Estampación', 'artes-del-libro', 'superior', 'Técnicas tradicionales y contemporáneas de grabado y edición de obra gráfica.'],
    ['mobiliario', 'Mobiliario', 'area-de-diseno-industrial', 'superior', 'Diseño y desarrollo de mobiliario, del concepto al prototipo.'],
    ['modelismo-industrial', 'Modelismo y Maquetismo', 'area-de-diseno-industrial', 'superior', 'Realización de modelos, maquetas y prototipos de producto.'],
    ['arquitectura-efimera', 'Arquitectura Efímera', 'diseno-de-interiores', 'superior', 'Stands, exposiciones, escenografía e instalaciones temporales.'],
    ['escaparatismo', 'Escaparatismo', 'diseno-de-interiores', 'superior', 'Diseño de escaparates y espacios comerciales.'],
    ['proyectos-y-direccion-de-obras-de-decoracion', 'Proyectos y Dirección de Obras de Decoración', 'diseno-de-interiores', 'superior', 'Proyecto y dirección de obras de interiorismo.'],
    ['modelismo-de-indumentaria', 'Modelismo de Indumentaria', 'diseno-de-moda', 'superior', 'Patronaje, escalado y confección de prendas.'],
    ['estilismo-de-indumentaria', 'Estilismo de Indumentaria', 'diseno-de-moda', 'superior', 'Estilismo para moda, publicidad, cine y espectáculo.'],
  ]
  const cicloIds: Record<string, number> = {}
  for (const [slug, nombre, area, nivel, resumen] of ciclos) {
    cicloIds[slug] = (
      await upsert('ciclos', { slug: { equals: slug } }, {
        nombre,
        slug,
        area: areas[area],
        nivel,
        cursos: 2,
        titulacion: `Técnico Superior de Artes Plásticas y Diseño en ${nombre}`,
        resumen,
        descripcion: doc(p(resumen), p('Consulta el plan de estudios y los horarios en Secretaría. Ficha de ejemplo para la demo.')),
        _status: 'published',
      })
    ).id
  }
  // Illustration (from the base seed) may still point at the old area
  const { docs: ilu } = await payload.find({ collection: 'ciclos', where: { slug: { equals: 'ilustracion' } }, limit: 1, depth: 0, draft: true })
  if (ilu[0]) cicloIds.ilustracion = ilu[0].id
  else
    cicloIds.ilustracion = (
      await upsert('ciclos', { slug: { equals: 'ilustracion' } }, {
        nombre: 'Ilustración',
        slug: 'ilustracion',
        area: areas['diseno-grafico'],
        nivel: 'superior',
        resumen: 'Ilustración editorial, publicitaria y de autor.',
        _status: 'published',
      })
    ).id
  log('Ciclos listos')

  /* -------------------------------------------------------------- projects and partners */
  const proyectos: [string, string, string, string[], string[], number][] = [
    ['cuaderno-de-campo-urbano', 'Cuaderno de campo urbano', 'ilustracion', ['Lucía Marín'], P.naranja, 61],
    ['tipos-de-barrio', 'Tipos de barrio', 'grafica-impresa', ['Daniel Ortega', 'Sara Gil'], P.ocre, 62],
    ['silla-plegable-pliega', 'Pliega, silla plegable', 'mobiliario', ['Marta Ruiz'], P.verde, 63],
    ['pabellon-de-sombras', 'Pabellón de sombras', 'arquitectura-efimera', ['Iván Prieto'], P.azul, 64],
    ['coleccion-marea', 'Colección Marea', 'modelismo-de-indumentaria', ['Elena Castro'], P.fucsia, 65],
    ['luz-de-invierno', 'Luz de invierno', 'fotografia-artistica', ['Pablo Herrero'], P.gris, 66],
  ]
  const { docs: foto } = await payload.find({ collection: 'ciclos', where: { slug: { equals: 'fotografia-artistica' } }, limit: 1, depth: 0, draft: true })
  if (foto[0]) cicloIds['fotografia-artistica'] = foto[0].id
  for (const [slug, titulo, ciclo, autores, pal, seed] of proyectos) {
    const imagenPrincipal = await placeholder(`Proyecto final · ${titulo}`, 1200, 900, pal, seed)
    const galeria = [await placeholder(`Proyecto final · ${titulo} · detalle`, 1200, 900, pal, seed + 100)]
    await upsert('proyectos', { slug: { equals: slug } }, {
      titulo,
      slug,
      ciclo: cicloIds[ciclo],
      autores: autores.map((nombre) => ({ nombre })),
      descripcion: doc(p('Proyecto final de ciclo. Texto de ejemplo para la demo: memoria, proceso y resultado se documentan aquí.')),
      imagenPrincipal,
      galeria,
      cesionDerechos: true,
      _status: 'published',
    })
  }
  const partners = [
    ['Malta College of Arts, Science and Technology', 'Malta', 'Paola', 'https://www.mcast.edu.mt/'],
    ['Escola Superior de Artes e Design', 'Portugal', 'Matosinhos', 'https://www.esad.pt/'],
    ['Accademia di Belle Arti di Bologna', 'Italia', 'Bolonia', 'https://www.ababo.it/'],
    ['Hochschule für Gestaltung', 'Alemania', 'Offenbach', 'https://www.hfg-offenbach.de/'],
  ]
  for (const [nombre, pais, ciudad, web] of partners) await upsert('partners', { nombre: { equals: nombre } }, { nombre, pais, ciudad, web })
  log('Proyectos y partners listos')

  /* -------------------------------------------------------------- news linked from the menu */
  const cat = (...s: string[]) => s.map((x) => categorias[x])
  const extra = [
    {
      slug: 'documentos-institucionales-24-25',
      titulo: 'Documentos institucionales',
      categorias: cat('escuela'),
      publishedAt: '2026-09-01T10:00:00.000Z',
      extracto: 'Proyecto educativo, normas de convivencia y programación general anual.',
      contenido: doc(
        p('Documentos que definen la organización y el funcionamiento del centro:'),
        ul(['Proyecto educativo de centro.'], ['Plan de convivencia y normas de organización.'], ['Programación general anual.'], ['Plan de igualdad.']),
      ),
    },
    {
      slug: 'proceso-admision-2026-2027',
      titulo: 'Proceso de admisión 2026-27',
      categorias: cat('escuela', 'noticias'),
      publishedAt: '2026-04-15T10:00:00.000Z',
      extracto: 'Calendario de inscripción, pruebas de acceso y matrícula para el curso 2026-27.',
      contenido: doc(
        p('El proceso de admisión tiene tres fases:'),
        ul(['Inscripción en la prueba de acceso o solicitud de acceso directo.'], ['Realización de la prueba y publicación de resultados.'], ['Adjudicación de plazas y matrícula.']),
        p('Consulta los ', a('/home/acceso/1-requisitos-de-acceso', 'requisitos de acceso'), ' antes de inscribirte.'),
      ),
    },
    {
      slug: 'conferencia-diseno-y-territorio',
      titulo: 'Conferencia: diseño y territorio',
      categorias: cat('actividades', 'conferencias'),
      publishedAt: '2026-11-10T10:00:00.000Z',
      extracto: 'Charla abierta sobre diseño y producción local en el salón de actos.',
      contenido: doc(p('Charla abierta al alumnado de todos los ciclos sobre la relación entre diseño, oficio y producción local.')),
    },
    {
      slug: 'exposicion-proyectos-finales',
      titulo: 'Exposición de proyectos finales',
      categorias: cat('actividades', 'exposiciones', 'proyectos'),
      publishedAt: '2026-06-20T10:00:00.000Z',
      extracto: 'Muestra de los proyectos finales de la última promoción.',
      contenido: doc(p('La exposición reúne una selección de proyectos finales de todas las áreas. Consulta la ', a('/proyectos', 'muestra online'), '.')),
    },
  ]
  for (const post of extra) await upsert('posts', { slug: { equals: post.slug } }, { ...post, blog: blogs.general, _status: 'published' })
  log('Noticias de menú listas')
}
