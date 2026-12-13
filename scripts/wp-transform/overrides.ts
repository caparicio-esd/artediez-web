/**
 * Declarative classification overrides and canonical domain constants for `wp:transform`,
 * aligned with Carlos Escobero's IA v1.5 (`informe-implementacion-artediez-v4.html` and
 * Figma `Artediez – Identidad` nodes `369:31`, `363:173`, `451:3994`, `452:4023`).
 */

export type PostTargetKind =
  | 'aviso'
  | 'actualidad-noticias'
  | 'actualidad-actividades'
  | 'actualidad-exposiciones'
  | 'actualidad-convocatorias-y-premios'
  | 'publicacion'
  | 'curso-corto'
  | 'proyecto-aula'
  | 'horario-source'

export const POST_OVERRIDES: Record<
  string,
  {
    kind: PostTargetKind
    subType?: string
    certamen?: string
    note?: string
  }
> = {
  'main:horarios-grupos-de-2o': { kind: 'horario-source', note: 'Parsed into grupos-horarios AND kept as Tablón aviso' },
  'main:horario-grupos-de-primero': { kind: 'horario-source', note: 'Parsed into grupos-horarios AND kept as Tablón aviso' },
  'main:documentos-institucionales-24-25': { kind: 'aviso', note: 'Drive links extracted to documentos; notice archived' },
  'main:escuela-de-invierno-artediez-5-y-6-de-marzo': { kind: 'curso-corto', subType: 'escuela-invierno' },
  'main:escuela-de-verano-artediez-2019': { kind: 'curso-corto', subType: 'escuela-verano' },
  'main:nuevo-numero-de-la-revista-de-artediez-paperback': { kind: 'publicacion', subType: 'paperback' },
  'main:inauguramos-paperback-10-articulo-juegos-serios': { kind: 'publicacion', subType: 'paperback' },
  'main:vuelve-grapadiez-abierta-la-convocatoria-del-fanzine-barra-libre': { kind: 'publicacion', subType: 'grapadiez' },
  'main:fanzine-grapa-10': { kind: 'publicacion', subType: 'grapadiez' },
}

/**
 * Canonical 5 families in the exact order and palette of Figma `Portada de Estudios` (`452:4023`):
 *   01 Comunicación gráfica y audiovisual (#ff9f8a · orange)
 *   02 Artes del libro (#a9c9ff · sky)
 *   03 Diseño de producto (#f3d6bd · sand)
 *   04 Diseño de interiores (#d9929f · garnet)
 *   05 Diseño de moda (#c7b2e6 · mauve)
 */
export const FAMILIAS_BASE = [
  {
    slug: 'comunicacion-grafica',
    legacyAreaSlug: 'diseno-grafico',
    wpAreaPageId: 896,
    wpExamPageId: 13890,
    nombre: 'Comunicación gráfica y audiovisual',
    nombreEn: 'Graphic and Audiovisual Communication',
    orden: 1,
    codigoOficial: 'CGA',
    tokenColor: 'orange' as const,
    color: '#ff9f8a',
    resumen: 'Animación, fotografía, gráfica impresa, gráfica interactiva e ilustración.',
    resumenEn: 'Animation, photography, print design, interactive media and illustration.',
    imagenPortadaUrl: 'https://artediez.es/wp-content/uploads/sites/12/2020/02/05-lourdes-asencio-leap.jpg',
    creditoImagenPortada: 'Ilustración de Lourdes Asencio, antigua estudiante',
  },
  {
    slug: 'artes-del-libro',
    legacyAreaSlug: 'artes-del-libro',
    wpAreaPageId: undefined,
    wpExamPageId: 13902,
    nombre: 'Artes del libro',
    nombreEn: 'Book Arts',
    orden: 2,
    codigoOficial: 'AAL',
    tokenColor: 'sky' as const,
    color: '#a9c9ff',
    resumen: 'Grabado calcográfico, xilografía, serigrafía, litografía y edición de obra gráfica.',
    resumenEn: 'Printmaking, etching, woodcut, screenprinting, lithography and artist books.',
    imagenPortadaUrl: 'https://artediez.es/wp-content/uploads/sites/7/2021/03/IMG_5412.jpg',
    creditoImagenPortada: 'Publicaciones de Francesca Aiello, premio APIM',
  },
  {
    slug: 'diseno-producto',
    legacyAreaSlug: 'area-de-diseno-industrial',
    wpAreaPageId: 2098,
    wpExamPageId: 13920,
    nombre: 'Diseño de producto',
    nombreEn: 'Product Design',
    orden: 3,
    codigoOficial: 'DIN',
    tokenColor: 'sand' as const,
    color: '#f3d6bd',
    resumen: 'Mobiliario, modelismo industrial y modelismo y maquetismo.',
    resumenEn: 'Furniture design, industrial model-making and scale models.',
    imagenPortadaUrl:
      'https://artediez.es/wp-content/uploads/sites/11/2026/10/26-27_MASKS_JAIME-LOPEZ-FANDO_MG_3620-copia-3-scaled.jpg',
    creditoImagenPortada: 'Proyecto Identidad y percepción, Diseño de producto',
  },
  {
    slug: 'diseno-interiores',
    legacyAreaSlug: 'diseno-de-interiores',
    wpAreaPageId: 904,
    wpExamPageId: 13908,
    nombre: 'Diseño de interiores',
    nombreEn: 'Interior Design',
    orden: 4,
    codigoOficial: 'DINT',
    tokenColor: 'garnet' as const,
    color: '#d9929f',
    resumen: 'Proyectos y dirección de obras de decoración, arquitectura efímera y escaparatismo.',
    resumenEn: 'Interior decoration project management, ephemeral architecture and window dressing.',
    imagenPortadaUrl: 'https://artediez.es/wp-content/uploads/sites/6/2020/11/IMG20201113191051.jpg',
    creditoImagenPortada: 'Taller Itinerarios sonoros, Arquitectura efímera',
  },
  {
    slug: 'diseno-moda',
    legacyAreaSlug: 'diseno-de-moda',
    wpAreaPageId: 905,
    wpExamPageId: 13925,
    nombre: 'Diseño de moda',
    nombreEn: 'Fashion Design',
    orden: 5,
    codigoOficial: 'AAI',
    tokenColor: 'mauve' as const,
    color: '#c7b2e6',
    resumen: 'Estilismo de indumentaria y modelismo de indumentaria.',
    resumenEn: 'Fashion styling and garment pattern-making & construction.',
    imagenPortadaUrl:
      'https://artediez.es/wp-content/uploads/sites/5/2021/04/WhatsApp-Image-2021-03-16-at-22.00.36-1.jpeg',
    creditoImagenPortada: 'Proyecto Alegorías de la naturaleza, Diseño de moda',
  },
] as const

export type CicloMetaEntry = {
  canonicalSlug: string
  nombreOficial: string
  familiaSlug: string
  plan: 'LOE' | 'LOGSE'
  regimen: 'loe' | 'logse-proyecto-propio' | 'logse'
  duracionHoras: number
  ectsTotales?: number
  horasFct: number
  turnos: ('manana' | 'tarde')[]
  turnoEtiqueta: string
  turnoTexto: string
  lineaPrincipal: string
  palabraCraft: string
  enPageId?: number
}

/**
 * Authoritative 14-cycle data from Figma `451:3994` (`Tabla de ciclos`) and `informe-implementacion-artediez-v4.html`:
 * - Sentence-case official names (no `nombreCorto`).
 * - `modelismo-de-indumentaria` fixed as CFGS Superior in `diseno-moda` (LOGSE, 2.025 h, 75 h FCT, Tarde).
 * - `grabado-y-estampacion` placed in `artes-del-libro` (LOGSE, 1.950 h, 75 h FCT, Mañana).
 * - Shift filter counts on `/estudios`: Todos = 14, Mañana = 11, Tarde = 9.
 */
export const CICLO_META: Record<string, CicloMetaEntry> = {
  animacion: {
    canonicalSlug: 'animacion',
    nombreOficial: 'Animación',
    familiaSlug: 'comunicacion-grafica',
    plan: 'LOE',
    regimen: 'loe',
    duracionHoras: 2000,
    ectsTotales: 120,
    horasFct: 200,
    turnos: ['manana', 'tarde'],
    turnoEtiqueta: 'Mañana y tarde',
    turnoTexto: 'Mañana, de 08:15 a 15:15\nTarde, de 14:15 a 21:15',
    lineaPrincipal: 'Animación',
    palabraCraft: 'audiovisual',
  },
  'fotografia-artistica': {
    canonicalSlug: 'fotografia',
    nombreOficial: 'Fotografía',
    familiaSlug: 'comunicacion-grafica',
    plan: 'LOE',
    regimen: 'loe',
    duracionHoras: 2000,
    ectsTotales: 120,
    horasFct: 200,
    turnos: ['manana', 'tarde'],
    turnoEtiqueta: '1.º tarde, 2.º mañana',
    turnoTexto: '1.er curso en turno de tarde (14:15 a 21:15)\n2.º curso en turno de mañana (08:15 a 15:15)',
    lineaPrincipal: 'Fotografía',
    palabraCraft: 'contemporánea',
    enPageId: 3577,
  },
  'grafica-impresa': {
    canonicalSlug: 'grafica-impresa',
    nombreOficial: 'Gráfica impresa',
    familiaSlug: 'comunicacion-grafica',
    plan: 'LOE',
    regimen: 'loe',
    duracionHoras: 2000,
    ectsTotales: 120,
    horasFct: 200,
    turnos: ['manana', 'tarde'],
    turnoEtiqueta: 'Mañana y tarde',
    turnoTexto: 'Mañana, de 08:15 a 15:15\nTarde, de 14:15 a 21:15',
    lineaPrincipal: 'Gráfica',
    palabraCraft: 'impresa',
    enPageId: 3573,
  },
  'grafica-interactiva': {
    canonicalSlug: 'grafica-interactiva',
    nombreOficial: 'Gráfica interactiva',
    familiaSlug: 'comunicacion-grafica',
    plan: 'LOE',
    regimen: 'loe',
    duracionHoras: 2000,
    ectsTotales: 120,
    horasFct: 200,
    turnos: ['tarde'],
    turnoEtiqueta: 'Tarde',
    turnoTexto: 'Tarde, de 14:15 a 21:15',
    lineaPrincipal: 'Gráfica',
    palabraCraft: 'interactiva',
  },
  ilustracion: {
    canonicalSlug: 'ilustracion',
    nombreOficial: 'Ilustración',
    familiaSlug: 'comunicacion-grafica',
    plan: 'LOE',
    regimen: 'loe',
    duracionHoras: 2000,
    ectsTotales: 120,
    horasFct: 200,
    turnos: ['manana', 'tarde'],
    turnoEtiqueta: 'Mañana y tarde',
    turnoTexto: 'Mañana, de 08:15 a 15:15\nTarde, de 14:15 a 21:15',
    lineaPrincipal: 'Ilustración',
    palabraCraft: 'editorial',
    enPageId: 3575,
  },
  'grabado-y-estampacion': {
    canonicalSlug: 'grabado-y-estampacion',
    nombreOficial: 'Grabado y estampación',
    familiaSlug: 'artes-del-libro',
    plan: 'LOGSE',
    regimen: 'logse',
    duracionHoras: 1950,
    horasFct: 75,
    turnos: ['manana'],
    turnoEtiqueta: 'Mañana',
    turnoTexto: 'Mañana, de 08:15 a 15:15',
    lineaPrincipal: 'Grabado y',
    palabraCraft: 'estampación',
    enPageId: 3579,
  },
  mobiliario: {
    canonicalSlug: 'mobiliario',
    nombreOficial: 'Mobiliario',
    familiaSlug: 'diseno-producto',
    plan: 'LOGSE',
    regimen: 'logse-proyecto-propio',
    duracionHoras: 1975,
    horasFct: 75,
    turnos: ['manana'],
    turnoEtiqueta: 'Mañana',
    turnoTexto: 'Mañana, de 08:15 a 15:15',
    lineaPrincipal: 'Mobiliario',
    palabraCraft: 'y objeto',
    enPageId: 3583,
  },
  'modelismo-industrial': {
    canonicalSlug: 'modelismo-industrial',
    nombreOficial: 'Modelismo industrial',
    familiaSlug: 'diseno-producto',
    plan: 'LOGSE',
    regimen: 'logse-proyecto-propio',
    duracionHoras: 1975,
    horasFct: 75,
    turnos: ['manana'],
    turnoEtiqueta: 'Mañana',
    turnoTexto: 'Mañana, de 08:15 a 15:15',
    lineaPrincipal: 'Modelismo',
    palabraCraft: 'industrial',
    enPageId: 3585,
  },
  'modelismo-y-maquetismo': {
    canonicalSlug: 'modelismo-y-maquetismo',
    nombreOficial: 'Modelismo y maquetismo',
    familiaSlug: 'diseno-producto',
    plan: 'LOGSE',
    regimen: 'logse-proyecto-propio',
    duracionHoras: 1960,
    horasFct: 75,
    turnos: ['tarde'],
    turnoEtiqueta: 'Tarde',
    turnoTexto: 'Tarde, de 14:15 a 21:15',
    lineaPrincipal: 'Modelismo y',
    palabraCraft: 'maquetismo',
    enPageId: 3587,
  },
  'proyectos-y-direccion-de-obras-de-decoracion': {
    canonicalSlug: 'proyectos-y-direccion-de-obras-de-decoracion',
    nombreOficial: 'Proyectos y dirección de obras de decoración',
    familiaSlug: 'diseno-interiores',
    plan: 'LOGSE',
    regimen: 'logse-proyecto-propio',
    duracionHoras: 1950,
    horasFct: 60,
    turnos: ['manana', 'tarde'],
    turnoEtiqueta: 'Mañana y tarde',
    turnoTexto: 'Mañana, de 08:15 a 15:15\nTarde, de 14:15 a 21:15',
    lineaPrincipal: 'Proyectos y dirección',
    palabraCraft: 'de decoración',
    enPageId: 3561,
  },
  'arquitectura-efimera': {
    canonicalSlug: 'arquitectura-efimera',
    nombreOficial: 'Arquitectura efímera',
    familiaSlug: 'diseno-interiores',
    plan: 'LOGSE',
    regimen: 'logse-proyecto-propio',
    duracionHoras: 1950,
    horasFct: 60,
    turnos: ['manana'],
    turnoEtiqueta: 'Mañana',
    turnoTexto: 'Mañana, de 08:15 a 15:15',
    lineaPrincipal: 'Arquitectura',
    palabraCraft: 'efímera',
    enPageId: 3559,
  },
  escaparatismo: {
    canonicalSlug: 'escaparatismo',
    nombreOficial: 'Escaparatismo',
    familiaSlug: 'diseno-interiores',
    plan: 'LOGSE',
    regimen: 'logse-proyecto-propio',
    duracionHoras: 1980,
    horasFct: 60,
    turnos: ['manana'],
    turnoEtiqueta: 'Mañana',
    turnoTexto: 'Mañana, de 08:15 a 15:15',
    lineaPrincipal: 'Escaparatismo',
    palabraCraft: 'comercial',
    enPageId: 3563,
  },
  'estilismo-de-indumentaria': {
    canonicalSlug: 'estilismo-de-indumentaria',
    nombreOficial: 'Estilismo de indumentaria',
    familiaSlug: 'diseno-moda',
    plan: 'LOGSE',
    regimen: 'logse-proyecto-propio',
    duracionHoras: 2025,
    horasFct: 75,
    turnos: ['manana', 'tarde'],
    turnoEtiqueta: 'Mañana y tarde',
    turnoTexto: 'Mañana, de 08:15 a 15:15\nTarde, de 14:15 a 21:15',
    lineaPrincipal: 'Estilismo de',
    palabraCraft: 'indumentaria',
    enPageId: 3569,
  },
  'modelismo-de-indumentaria': {
    canonicalSlug: 'modelismo-de-indumentaria',
    nombreOficial: 'Modelismo de indumentaria',
    familiaSlug: 'diseno-moda',
    plan: 'LOGSE',
    regimen: 'logse-proyecto-propio',
    duracionHoras: 2025,
    horasFct: 75,
    turnos: ['tarde'],
    turnoEtiqueta: 'Tarde',
    turnoTexto: 'Tarde, de 14:15 a 21:15',
    lineaPrincipal: 'Modelismo de',
    palabraCraft: 'indumentaria',
    enPageId: 3567,
  },
}

export const HISTORIA_META: Record<
  number,
  {
    orden: number
    anioEtiqueta: string
    capituloEtiqueta: string
    tituloCorto: string
    periodo: string
    placaCalle: 'Calle del Pacífico, 25' | 'Av. de la Ciudad de Barcelona, 25'
    tokenColorEpoca: 'paper' | 'tint' | 'sand' | 'sky' | 'garnet' | 'mauve' | 'orange'
    palabraRedaction?: string
    pieImagen?: string
    enPageId?: number
  }
> = {
  781: {
    orden: 1,
    anioEtiqueta: '1871',
    capituloEtiqueta: 'Capítulo 1 · La enseñanza en la Restauración',
    tituloCorto: 'Formar a quien trabaja',
    periodo: '1871 – 1886',
    placaCalle: 'Calle del Pacífico, 25',
    tokenColorEpoca: 'paper',
    palabraRedaction: 'OFICIO',
    pieImagen: 'Archivo · La Ilustración de Madrid, 1872',
    enPageId: 3519,
  },
  778: {
    orden: 2,
    anioEtiqueta: '1886',
    capituloEtiqueta: 'Capítulo 2 · Las escuelas de distrito',
    tituloCorto: 'Las artes aplicadas toman cuerpo',
    periodo: '1886 – 1907',
    placaCalle: 'Calle del Pacífico, 25',
    tokenColorEpoca: 'tint',
  },
  775: {
    orden: 3,
    anioEtiqueta: '1907',
    capituloEtiqueta: 'Capítulo 3 · La creación de la escuela',
    tituloCorto: 'Nace la sección décima',
    periodo: '1907 – 1919',
    placaCalle: 'Calle del Pacífico, 25',
    tokenColorEpoca: 'sand',
    pieImagen: 'Archivo · Madrid, 1907',
  },
  772: {
    orden: 4,
    anioEtiqueta: '1919',
    capituloEtiqueta: 'Capítulo 4 · La escuela de la calle del Pacífico',
    tituloCorto: 'Un local que se queda pequeño',
    periodo: '1919 – 1931',
    placaCalle: 'Calle del Pacífico, 25',
    tokenColorEpoca: 'paper',
    pieImagen: 'Archivo · aula de artes y oficios, 1900-1918',
  },
  769: {
    orden: 5,
    anioEtiqueta: '1931',
    capituloEtiqueta: 'Capítulo 5 · La Segunda República',
    tituloCorto: 'Reformas que no llegan',
    periodo: '1931 – 1939',
    placaCalle: 'Calle del Pacífico, 25',
    tokenColorEpoca: 'garnet',
    palabraRedaction: 'enseñan',
    enPageId: 3521,
  },
  766: {
    orden: 6,
    anioEtiqueta: 'Posguerra',
    capituloEtiqueta: 'Capítulo 6 · Posguerra y continuidad de los talleres',
    tituloCorto: 'Las clases continúan tras el frente',
    periodo: '1939 – 1970',
    placaCalle: 'Calle del Pacífico, 25',
    tokenColorEpoca: 'tint',
  },
  763: {
    orden: 7,
    anioEtiqueta: '1970',
    capituloEtiqueta: 'Capítulo 7 · Artes Aplicadas y Oficios Artísticos',
    tituloCorto: 'Nuevas especialidades y crecimiento',
    periodo: '1970 – 1984',
    placaCalle: 'Calle del Pacífico, 25',
    tokenColorEpoca: 'sky',
    enPageId: 3523,
  },
  760: {
    orden: 8,
    anioEtiqueta: '1984',
    capituloEtiqueta: 'Capítulo 8 · Transición al diseño contemporáneo',
    tituloCorto: 'Del oficio tradicional a la cultura del proyecto',
    periodo: '1984 – 2000',
    placaCalle: 'Av. de la Ciudad de Barcelona, 25',
    tokenColorEpoca: 'mauve',
    enPageId: 3525,
  },
  755: {
    orden: 9,
    anioEtiqueta: 'Hoy',
    capituloEtiqueta: 'Capítulo 9 · Artediez hoy',
    tituloCorto: 'Cinco familias y catorce ciclos en la misma dirección',
    periodo: 'Actualidad',
    placaCalle: 'Av. de la Ciudad de Barcelona, 25',
    tokenColorEpoca: 'orange',
    pieImagen: 'La escuela hoy · Av. de la Ciudad de Barcelona, 25',
    enPageId: 3527,
  },
}
