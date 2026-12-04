import type { CollectionConfig, Field, Tab } from 'payload'

/**
 * Editor layout helpers. Unnamed tabs only group fields in the admin: the stored data keeps
 * the same shape, so they can be rearranged at any time without a migration.
 */
export const tabs = (...list: [label: string, fields: Field[]][]): Field => ({
  type: 'tabs',
  tabs: list.map(([label, fields]): Tab => ({ label, fields })),
})

/**
 * Spanish labels for field names that Payload would otherwise show as-is ("titulacion",
 * "imagenDestacada"). Only fields without an explicit label get one.
 */
const LABELS: Record<string, string> = {
  titulo: 'Título',
  nombre: 'Nombre',
  extracto: 'Extracto',
  contenido: 'Contenido',
  imagenDestacada: 'Imagen destacada',
  imagen: 'Imagen',
  imagenPrincipal: 'Imagen principal',
  galeria: 'Galería',
  blog: 'Blog',
  categorias: 'Categorías',
  categoria: 'Categoría',
  area: 'Área',
  areas: 'Áreas',
  ciclo: 'Ciclo',
  ciclos: 'Ciclos',
  adjuntos: 'Adjuntos',
  evento: 'Evento',
  inicio: 'Inicio',
  fin: 'Fin',
  lugar: 'Lugar',
  inscripcionUrl: 'Enlace de inscripción',
  autor: 'Autor',
  autores: 'Autores',
  nivel: 'Nivel',
  titulacion: 'Titulación',
  turno: 'Turno',
  resumen: 'Resumen',
  descripcion: 'Descripción',
  modulos: 'Módulos',
  curso: 'Curso',
  horas: 'Horas',
  tipo: 'Tipo',
  texto: 'Texto',
  planEstudios: 'Plan de estudios (PDF)',
  folleto: 'Folleto (PDF)',
  horarios: 'Horarios',
  grupo: 'Grupo',
  documento: 'Documento',
  proyectos: 'Proyectos finales',
  memoria: 'Memoria (PDF)',
  video: 'Vídeo',
  destacado: 'Destacado',
  orden: 'Orden',
  destinatarios: 'Destinatarios',
  plazos: 'Plazos',
  requisitos: 'Requisitos',
  procedimiento: 'Procedimiento',
  formularios: 'Formularios',
  enlaceExterno: 'Enlace externo',
  pais: 'País',
  ciudad: 'Ciudad',
  codigoErasmus: 'Código Erasmus',
  web: 'Web',
  logo: 'Logo',
  ruta: 'Ruta',
  menu: 'Menú',
  label: 'Texto',
  url: 'URL',
  color: 'Color',
  layout: 'Bloques de contenido',
  parent: 'Página padre',
  breadcrumbs: 'Ruta de migas',
  subtitulo: 'Subtítulo',
  documentos: 'Documentos',
  items: 'Elementos',
  enlaces: 'Enlaces',
  limite: 'Límite',
  alt: 'Texto alternativo',
  roles: 'Roles',
  email: 'Correo electrónico',
  telefonos: 'Teléfonos',
  numero: 'Número',
  direccion: 'Dirección',
  horario: 'Horario',
  redes: 'Redes sociales',
  red: 'Red',
  columnas: 'Columnas',
  referencia: 'Documento enlazado',
}

/**
 * Adds the labels IN PLACE. Field objects are shared between collections and globals (linkFields),
 * and Payload's own sanitising relies on that sharing when it decides which nested fields are
 * localized; copying them changed the database schema (the menus' `label` columns).
 */
function label(fields: Field[]): Field[] {
  for (const f of fields) {
    const o = f as Field & {
      name?: string
      label?: unknown
      fields?: Field[]
      tabs?: Tab[]
      blocks?: { fields: Field[] }[]
    }
    if (o.name && o.label === undefined && LABELS[o.name]) o.label = LABELS[o.name]
    if (o.fields) label(o.fields)
    if (o.tabs) o.tabs.forEach((t) => label(t.fields))
    if (o.blocks) o.blocks.forEach((b) => label(b.fields))
  }
  return fields
}

/** Applies the Spanish labels to every field of a collection (nested ones included). */
export const withLabels = <T extends Pick<CollectionConfig, 'fields'>>(c: T): T => {
  label(c.fields)
  return c
}
