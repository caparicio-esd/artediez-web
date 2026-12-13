/**
 * Intermediate deterministic schema emitted by `pnpm wp:transform` (`data/transformed/*.json`)
 * and consumed by `pnpm wp:load` to populate Payload CMS (`artediez_v2`), aligned 1:1 with
 * Carlos Escobero's IA v1.5 (`informe-implementacion-artediez-v4.html` + Figma `Artediez – Identidad`).
 */

export type Rendered = { rendered: string }

export type WPItem = {
  id: number
  slug: string
  link: string
  date_gmt: string
  modified_gmt?: string
  title: Rendered
  content: Rendered
  excerpt: Rendered
  parent?: number
  menu_order?: number
  featured_media: number
  categories?: number[]
  tags?: number[]
}

export type WPMedia = {
  id: number
  date_gmt?: string
  modified_gmt?: string
  source_url: string
  alt_text: string
  title: Rendered
  media_details?: { sizes?: Record<string, { source_url: string; width: number }> }
}

export type WPTerm = { id: number; name: string; slug: string; parent: number }

export type Provenance = {
  sourceKey: string
  wpSite: string
  wpId?: number
  wpOriginalUrl: string
  reglaAplicada: string
  createdAt?: string
  updatedAt?: string
}

export type LedgerEntry = {
  sourceKey: string
  wpSite: string
  kind: 'page-es' | 'page-en' | 'post' | 'prototype-pfc'
  wpId?: number
  originalUrl: string
  title: string
  disposition: 'transformed' | 'merged-into-parent' | 'route-container'
  targetCollection?: string
  targetSlug?: string
  canonicalUrl: string
  rule: string
}

export type TargetCursoAcademico = {
  nombre: string
  inicio: string
  fin: string
  estado: 'en-preparacion' | 'vigente' | 'historico'
}

export type TargetFamilia = {
  slug: string
  nombre: string
  nombreEn: string
  orden: number
  codigoOficial: string
  tokenColor: 'orange' | 'sky' | 'sand' | 'garnet' | 'mauve'
  color: string
  resumen: string
  resumenEn: string
  descripcionHtml: string
  descripcionEnHtml?: string
  imagenPortadaUrl?: string
  creditoImagenPortada?: string
  folletoPdfUrl?: string
  pruebaEspecificaHtml?: string
  provenance: Provenance
}

export type TargetDepartamento = {
  slug: string
  nombre: string
  nombreEn: string
  tipo: 'especialidad-artistica' | 'transversal-troncal' | 'coordinacion'
  familiaSlug?: string
  orden: number
  emailContacto?: string
  descripcion: string
}

export type TargetEtiqueta = {
  slug: string
  nombre: string
  grupoEtiqueta: 'disciplina-tecnica' | 'serie-festival' | 'tematica'
}

export type TargetPersonal = {
  slug: string
  nombre: string
  apellidos: string
  cuerpoDocente: 'profesores-apd' | 'maestros-taller-apd' | 'catedraticos-apd' | 'pas'
  especialidadDocente: string
  departamentoSlugs: string[]
  cargos: { cargo: string; ordenOrganigrama: number }[]
  biografiaHtml: string
  webPortfolio?: string
  emailInstitucional?: string
  mostrarEmail?: boolean
  tutorias?: { dia: string; franja: string; despachoModalidad: string }[]
  activo: boolean
}

export type TargetEspacio = {
  slug: string
  nombre: string
  nombreEn?: string
  tipo: 'taller' | 'plato' | 'aula-informatica' | 'biblioteca' | 'salon-exposicion' | 'aula'
  codigoAula?: string
  planta?: string
  familiaSlugs: string[]
  horarioServicio?: string
  descripcionHtml: string
  descripcionEnHtml?: string
  equipamiento: string[]
  provenance: Provenance
}

export type TargetProgramaReglado = {
  slug: string
  nombre: string
  nombreEn?: string
  familiaSlug: string
  tipoEstudio: 'cfgs' | 'cfgm' | 'curso-especializacion' | 'eeaass'
  plan: 'LOE' | 'LOGSE'
  regimenNormativo: 'loe' | 'logse-proyecto-propio' | 'logse' | 'eeaass'
  titulacionOficial: string
  duracionTexto: string
  duracionHoras: number
  cursosLectivos: number
  ectsTotales?: number
  turnos: ('manana' | 'tarde')[]
  turnoEtiqueta: string
  turnoTexto: string
  culminacion: {
    modalidadProyecto: 'proyecto-integrado-2o' | 'pfc-tercer-curso'
    horasProyecto: number
    horasFct: number
    textoPracticas: string
    textoProyecto: string
  }
  heroDisplay: {
    lineaPrincipal: string
    palabraCraft: string
    localImagePath?: string
  }
  queSeAprende: string
  introPlanEstudios?: string
  resumen: string
  descripcionHtml: string
  descripcionEnHtml?: string
  salidasProfesionales: { clave: string; nombre: string; filtrableEnProyectos: boolean }[]
  featuredImageUrl?: string
  decretoBocmPdfUrl?: string
  folletoPdfUrl?: string
  guiaPfcPdfUrl?: string
  provenance: Provenance
}

export type TargetModulo = {
  key: string
  slug: string
  nombre: string
  nombreEn?: string
  programaSlug: string
  departamentoSlug: string
  curso: '1' | '2' | 'pfc'
  horasSemanales?: number
  horasTotales?: number
  ects?: number
  caracter: 'troncal-obligatorio' | 'taller' | 'transversal-fol-empresa' | 'idioma' | 'proyecto' | 'fct'
  esModuloPrincipalLead: boolean
  fueraDeMosaicoSemanal: boolean
  orden: number
  descripcionErasmus: string
  descripcionErasmusEn: string
  provenance: Provenance
}

export type TargetGuiaDocente = {
  key: string
  moduloKey: string
  cursoAcademico: string
  estadoFlujo: 'borrador' | 'en-revision-departamento' | 'validada-jefatura-publicada'
  docentesSlugs: { slug: string; gruposTexto: string }[]
  presentacionHtml: string
  resumenInglesErasmus: string
  unidades: { numero: number; titulo: string; temporalizacion: string; contenidosHtml: string }[]
  metodologiaHtml: string
  instrumentosOrdinaria: { instrumento: string; porcentaje: number; notaMinima?: number }[]
  condicionesPerdidaContinua: string
  evaluacionExtraordinariaHtml: string
  materialesHtml: string
  bibliografia: { referencia: string; tipo: 'basica' | 'complementaria' | 'web'; enlaceIsbn?: string }[]
}

export type TargetGrupoHorario = {
  key: string
  cursoAcademico: string
  programaSlug: string
  curso: '1' | '2'
  letraGrupo: 'A' | 'B' | 'C' | 'Unico'
  turno: 'manana' | 'tarde'
  tutorSlug?: string
  aulaReferencia?: string
  estadoPublicacion: 'provisional' | 'definitivo'
  enlaceExternoLegacy?: string
  celdas: {
    dia: 'L' | 'M' | 'X' | 'J' | 'V'
    codigoTramo: string
    subgrupo: 'completo' | 'G1' | 'G2'
    moduloNombre: string
    aula?: string
  }[]
  provenance: Provenance
}

export type TargetHitoCalendario = {
  key: string
  titulo: string
  cursoAcademico: string
  categoriaHito:
    | 'inicio-lectivo'
    | 'evaluacion-1a-ordinaria'
    | 'evaluacion-2a-ordinaria'
    | 'defensa-pfc'
    | 'pruebas-acceso'
    | 'jornada-institucional'
  alcanceRegimen: 'todos' | 'solo-loe-2o' | 'solo-logse-pfc' | 'solo-1o' | 'solo-2o'
  fechaInicio: string
  fechaFin?: string
  ventanaReclamaciones?: { inicio?: string; fin?: string; notasPlazo?: string }
  descripcionHtml: string
  provenance: Provenance
}

export type TargetDocumento = {
  key: string
  titulo: string
  tipo:
    | 'institucional-centro'
    | 'normativa-oficial'
    | 'impreso-secretaria'
    | 'guia-pfc'
    | 'folleto'
    | 'resolucion-listado'
  numeroImpreso?: string
  codigoPermanente?: string
  cursoAcademico?: string
  sourceUrl: string
  localPath?: string
  esVigente: boolean
  esTablonRgpd: boolean
  caducaPublicacionAt?: string
  familiaSlugs: string[]
  programaSlugs: string[]
  provenance: Provenance
}

export type TargetTramite = {
  slug: string
  titulo: string
  momentoCurso:
    | 'antes-de-entrar'
    | 'admision'
    | 'matricula-y-pagos'
    | 'durante-el-curso'
    | 'al-terminar'
  orden: number
  regimenAplicable: 'todos' | 'solo-loe' | 'solo-logse'
  resumen: string
  paraQuien: string
  datosClave: { etiqueta: string; valor: string }[]
  aviso?: string
  extractoIngles?: string
  casuisticas: { titulo: string; instruccionesHtml: string; impresosUrls: string[] }[]
  plazos: { supuesto: string; textoPlazo: string; inicio?: string; fin?: string }[]
  requisitosHtml?: string
  costes?: {
    conceptos: { concepto: string; importe: string }[]
    formaPago?: string
    bonificacionesHtml?: string
  }
  impresosUrls: string[]
  documentacionPresentar: string[]
  comoPresentarlo: {
    canalPrincipal: 'correo' | 'secretaria-presencial' | 'raices' | 'sede-cam' | 'sede-mec'
    emailDestino?: string
    asuntoCorreo?: string
    canalAlternativoTexto?: string
    enlaceExterno?: string
    instruccionesHtml: string
  }
  quePasaDespuesHtml?: string
  normativaTexto?: string
  normativaUrls: string[]
  tramitesRelacionadosSlugs: string[]
  provenance: Provenance
}

export type TargetAviso = {
  slug: string
  titulo: string
  tipo: 'secretaria' | 'jefatura' | 'proyecto-final'
  cursoDirigido: 'todos' | 'primero' | 'segundo' | 'proyecto-final' | 'egresados'
  todosLosCiclos: boolean
  tokenColor: 'orange' | 'sky' | 'sand' | 'garnet' | 'mauve'
  cursoAcademico: string
  nota?: string
  resumen: string
  contenidoHtml: string
  tituloAdjuntos?: string
  familiaSlugs: string[]
  programaSlugs: string[]
  tramiteRelacionadoSlug?: string
  enlacesRelacionados: { label: string; url: string }[]
  destacado: boolean
  publishedAt: string
  caducaAt: string
  provenance: Provenance
}

export type TargetActualidad = {
  slug: string
  titulo: string
  tipo: 'noticias' | 'actividades' | 'exposiciones' | 'convocatorias-y-premios'
  etiquetaTipo?: string
  ambito: 'familias' | 'escuela' | 'internacional' | 'antiguos-estudiantes'
  extracto: string
  imagenUrl?: string
  contenidoHtml: string
  video?: { url: string; pie?: string }
  enlaceExterno?: { url: string; texto: string }
  datosActividad?: {
    fechaInicio: string
    fechaFin?: string
    horarioTexto?: string
    lugar?: string
    espacioSlug?: string
  }
  datosPremioConvocatoria?: {
    certamen?: string
    anio?: number
    fechaLimite?: string
    premiados?: {
      nombre: string
      perfil: 'estudiante' | 'antiguo-estudiante' | 'profesorado' | 'centro'
    }[]
  }
  cursoAcademico: string
  tokenColor: 'orange' | 'sky' | 'sand' | 'garnet' | 'mauve'
  familiaSlugs: string[]
  programaSlugs: string[]
  partnerSlug?: string
  etiquetaSlugs: string[]
  destacadoPortada: boolean
  publishedAt: string
  provenance: Provenance
}

export type TargetPublicacion = {
  slug: string
  titulo: string
  coleccionEditorial: 'paperback' | 'grapadiez' | 'catalogo' | 'monografia'
  numeroEdicion?: string
  fechaPublicacion: string
  urlExterna?: string
  portadaUrl?: string
  sumarioHtml: string
  provenance: Provenance
}

export type TargetCursoCorto = {
  slug: string
  titulo: string
  modalidadCurso: 'escuela-invierno' | 'escuela-verano' | 'monografico' | 'taller-abierto'
  cursoAcademico: string
  estadoInscripcion: 'finalizado'
  fechaInicio: string
  familiaSlugs: string[]
  resumen: string
  cartelUrl?: string
  contenidoHtml: string
  provenance: Provenance
}

export type TargetProyecto = {
  slug: string
  titulo: string
  tipoProyecto: 'pfc' | 'proyecto-integrado' | 'trabajo-aula' | 'colaboracion-externa'
  programaSlug: string
  familiaSlug: string
  cursoAcademico: string
  salidaProfesionalClave?: string
  creditosTexto: string
  fotografo?: string
  autores: { nombre: string }[]
  resumen: string
  descripcionHtml: string
  imagenPrincipalUrl?: string
  localImagePath?: string
  orientacionImagen: '3:2' | '2:3'
  etiquetaSlugs: string[]
  publishedAt: string
  destacado: boolean
  consentimientoRegistrado: boolean
  provenance: Provenance
}

export type TargetPartner = {
  slug: string
  nombre: string
  pais: string
  ciudad?: string
  web?: string
  familiaSlugs: string[]
  activo: boolean
  provenance: Provenance
}

export type TargetCapituloHistoria = {
  slug: string
  orden: number
  anioEtiqueta: string
  capituloEtiqueta: string
  titulo: string
  tituloEn?: string
  placaCalle: 'Calle del Pacífico, 25' | 'Av. de la Ciudad de Barcelona, 25'
  tokenColorEpoca: 'paper' | 'tint' | 'sand' | 'sky' | 'garnet' | 'mauve' | 'orange'
  palabraRedaction?: string
  periodo: string
  pieImagen?: string
  resumen: string
  contenidoHtml: string
  contenidoEnHtml?: string
  imagenDestacadaUrl?: string
  provenance: Provenance
}

export type TargetPage = {
  slug: string
  parentSlug?: string
  seccionMenu: 'escuela' | 'estudiantes' | 'internacional' | 'empresas' | 'legal' | 'otra'
  titulo: string
  tituloEn?: string
  entradilla?: string
  contenidoHtml: string
  contenidoEnHtml?: string
  bloqueCierreVariante?: 'acceso' | 'secretaria' | 'tramites' | 'contacto' | 'oculto'
  provenance: Provenance
}

export type TargetRedirect = {
  from: string
  to: string
  reason: string
}

export type TransformedBundle = {
  generatedAt: string
  cursosAcademicos: TargetCursoAcademico[]
  familias: TargetFamilia[]
  departamentos: TargetDepartamento[]
  etiquetas: TargetEtiqueta[]
  personal: TargetPersonal[]
  espacios: TargetEspacio[]
  programasReglados: TargetProgramaReglado[]
  modulos: TargetModulo[]
  guiasDocentes: TargetGuiaDocente[]
  cursosCortos: TargetCursoCorto[]
  gruposHorarios: TargetGrupoHorario[]
  hitosCalendario: TargetHitoCalendario[]
  documentos: TargetDocumento[]
  tramites: TargetTramite[]
  avisos: TargetAviso[]
  actualidad: TargetActualidad[]
  publicaciones: TargetPublicacion[]
  proyectos: TargetProyecto[]
  partners: TargetPartner[]
  capitulosHistoria: TargetCapituloHistoria[]
  pages: TargetPage[]
  redirects: TargetRedirect[]
  ledger: LedgerEntry[]
}
