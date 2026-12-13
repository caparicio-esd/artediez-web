import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { authenticated, hasRole, roles, scoped } from '@/access'
import { tabs } from '@/fields/admin'
import { origenMigracionField } from '@/fields/migracion'
import { slugField } from '@/fields/slug'
import { revalidateCollection } from '@/hooks/revalidate'

const drafts = { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 25 }

/**
 * Enforces the 3-tier syllabus approval workflow:
 * - `docente` can only save drafts (`borrador`) or submit to department review (`en-revision-departamento`).
 * - `jefe-departamento` can validate to `en-revision-departamento` or return for correction (`devuelta-correccion`),
 *   but only `jefatura` / `admin` can publish (`validada-jefatura-publicada` + `_status = published`).
 */
const enforceSyllabusWorkflow: CollectionBeforeChangeHook = async ({ data, req }) => {
  if (data.modulo) {
    const modId = typeof data.modulo === 'object' ? data.modulo.id : data.modulo
    const mod = await req.payload.findByID({
      collection: 'modulos',
      id: modId,
      depth: 0,
      req,
    })
    if (mod) {
      data.programa = typeof mod.programa === 'object' ? mod.programa.id : mod.programa
      data.departamento =
        typeof mod.departamento === 'object' ? mod.departamento?.id : mod.departamento
      if (!data.tituloGuia) {
        let cursoNombre = ''
        if (data.cursoAcademico) {
          const cId =
            typeof data.cursoAcademico === 'object' ? data.cursoAcademico.id : data.cursoAcademico
          const c = await req.payload
            .findByID({ collection: 'cursos-academicos', id: cId, depth: 0, req })
            .catch(() => null)
          cursoNombre = c?.nombre ? ` · ${c.nombre}` : ''
        }
        data.tituloGuia = `${mod.nombre}${cursoNombre}`
      }
    }
  }

  if (req.user && !hasRole(req.user, 'admin', 'jefatura')) {
    data._status = 'draft'
    if (data.estadoFlujo === 'validada-jefatura-publicada') {
      data.estadoFlujo = 'en-revision-departamento'
    }
  } else if (data.estadoFlujo === 'validada-jefatura-publicada') {
    data._status = 'published'
  }

  return data
}

const validatePercentageSum = (rows: unknown) => {
  if (!Array.isArray(rows) || rows.length === 0) return true
  const sum = rows.reduce((acc, r) => acc + Number((r as { porcentaje?: number })?.porcentaje ?? 0), 0)
  return Math.abs(sum - 100) < 0.01 || `La suma de porcentajes debe ser 100 % (actual: ${sum} %).`
}

/* ------------------------------------------------------------------ 1. Programas Reglados (14 Ciclos) */

export const ProgramasReglados: CollectionConfig = {
  slug: 'programas-reglados',
  dbName: 'prog_reg',
  labels: { singular: 'Ciclo formativo', plural: 'Ciclos formativos (14)' },
  admin: {
    group: '1. Oferta Académica',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'familia', 'plan', 'duracionHoras', 'ectsTotales', 'turnoEtiqueta', '_status'],
    description:
      'Usar siempre el nombre oficial con minúscula inicial tras la primera palabra («Gráfica impresa», «Modelismo y maquetismo»). Ruta canónica: /estudios/{slug}.',
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('jefatura', 'editor'),
    update: scoped({ full: ['jefatura', 'editor'], familiaField: 'familia' }),
    delete: roles('jefatura'),
  },
  hooks: {
    ...revalidateCollection('programas-reglados'),
    beforeChange: [
      ({ data }) => {
        // Sync `plan` (LOE / LOGSE) with `regimenNormativo` and clear ECTS on LOGSE cycles.
        if (data.plan === 'LOGSE') {
          data.ectsTotales = null
          if (!data.regimenNormativo || data.regimenNormativo === 'loe') {
            data.regimenNormativo = 'logse'
          }
        } else if (data.plan === 'LOE') {
          data.regimenNormativo = 'loe'
        }
        return data
      },
    ],
  },
  fields: [
    {
      name: 'nombre',
      label: 'Nombre oficial del ciclo',
      type: 'text',
      required: true,
      localized: true,
    },
    slugField('nombre'),
    {
      name: 'activoEnOferta',
      label: 'Activo en oferta actual',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    tabs(
      [
        'Ficha académica (LOE / LOGSE)',
        [
          {
            type: 'row',
            fields: [
              {
                name: 'familia',
                label: 'Familia profesional',
                type: 'relationship',
                relationTo: 'familias',
                required: true,
                admin: { width: '40%' },
              },
              {
                name: 'tipoEstudio',
                label: 'Grado',
                type: 'select',
                required: true,
                defaultValue: 'cfgs',
                options: [
                  { label: 'Ciclo formativo de grado superior (CFGS)', value: 'cfgs' },
                  { label: 'Ciclo formativo de grado medio (CFGM)', value: 'cfgm' },
                  { label: 'Curso de especialización', value: 'curso-especializacion' },
                  { label: 'Enseñanzas artísticas superiores (EEAASS)', value: 'eeaass' },
                ],
                admin: { width: '35%' },
              },
              {
                name: 'plan',
                label: 'Plan de estudios',
                type: 'select',
                required: true,
                defaultValue: 'LOE',
                options: [
                  { label: 'LOE (2 cursos · 2.000 h · 120 ECTS)', value: 'LOE' },
                  { label: 'LOGSE (2 cursos + proyecto final · sin ECTS)', value: 'LOGSE' },
                ],
                admin: { width: '25%' },
              },
            ],
          },
          {
            name: 'regimenNormativo',
            type: 'select',
            defaultValue: 'loe',
            options: [
              { label: 'LOE', value: 'loe' },
              { label: 'LOGSE + Proyecto Propio', value: 'logse-proyecto-propio' },
              { label: 'LOGSE', value: 'logse' },
              { label: 'EEAASS', value: 'eeaass' },
            ],
            admin: { hidden: true },
          },
          {
            type: 'row',
            fields: [
              { name: 'titulacionOficial', label: 'Titulación oficial (con plan)', type: 'text', localized: true, admin: { width: '55%', description: 'Ej. Técnico Superior de Artes Plásticas y Diseño en Gráfica Impresa (LOE)' } },
              { name: 'duracionTexto', label: 'Texto de duración en ficha', type: 'text', localized: true, admin: { width: '45%', description: 'Ej. «2 cursos, 2.000 horas» o «2 cursos y proyecto final, 1.975 horas»' } },
            ],
          },
          {
            type: 'row',
            fields: [
              { name: 'duracionHoras', label: 'Horas totales', type: 'number', required: true, admin: { width: '25%' } },
              { name: 'cursosLectivos', label: 'Cursos lectivos', type: 'number', defaultValue: 2, admin: { width: '25%' } },
              {
                name: 'ectsTotales',
                label: 'Créditos ECTS (solo LOE)',
                type: 'number',
                admin: {
                  width: '25%',
                  description: '120 en ciclos LOE. Vacío en LOGSE (la fila Créditos se oculta).',
                  condition: (d) => d?.plan !== 'LOGSE',
                },
              },
              { name: 'codigoTitulo', label: 'Código oficial', type: 'text', admin: { width: '25%' } },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'turnos',
                label: 'Filtro de turno en /estudios',
                type: 'select',
                hasMany: true,
                required: true,
                options: [
                  { label: 'Mañana', value: 'manana' },
                  { label: 'Tarde', value: 'tarde' },
                ],
                admin: {
                  width: '30%',
                  description: 'Fotografía marca ambos (1.º tarde, 2.º mañana).',
                },
              },
              {
                name: 'turnoEtiqueta',
                label: 'Etiqueta corta de turno (índice Estudios)',
                type: 'text',
                localized: true,
                admin: {
                  width: '30%',
                  description: 'Ej. «Mañana y tarde», «Mañana», «Tarde», «1.º tarde, 2.º mañana»',
                },
              },
              {
                name: 'turnoTexto',
                label: 'Horario detallado en ficha',
                type: 'textarea',
                localized: true,
                admin: {
                  width: '40%',
                  description: 'Ej. Mañana, de 08:15 a 15:15 / Tarde, de 14:15 a 21:15',
                },
              },
            ],
          },
          {
            name: 'culminacion',
            label: 'Formación práctica (FCT) y Proyecto',
            type: 'group',
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'modalidadProyecto',
                    label: 'Modalidad de proyecto',
                    type: 'select',
                    defaultValue: 'proyecto-integrado-2o',
                    options: [
                      { label: 'Proyecto integrado, en el segundo curso (LOE)', value: 'proyecto-integrado-2o' },
                      { label: 'Proyecto final, al terminar los dos cursos (LOGSE)', value: 'pfc-tercer-curso' },
                    ],
                    admin: { width: '50%' },
                  },
                  { name: 'horasProyecto', label: 'Horas proyecto', type: 'number', admin: { width: '25%' } },
                  { name: 'horasFct', label: 'Horas prácticas (FCT)', type: 'number', required: true, admin: { width: '25%', description: '200 h (LOE) · 75 h o 60 h (LOGSE)' } },
                ],
              },
              {
                type: 'row',
                fields: [
                  { name: 'textoPracticas', label: 'Fila «Formación práctica» en ficha', type: 'text', localized: true, admin: { width: '50%' } },
                  { name: 'textoProyecto', label: 'Fila «Proyecto» en ficha', type: 'text', localized: true, admin: { width: '50%' } },
                ],
              },
            ],
          },
          {
            name: 'fichaFilasExtra',
            label: 'Filas adicionales de ficha (etiqueta / valor)',
            type: 'array',
            localized: true,
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'etiqueta', type: 'text', required: true, admin: { width: '35%' } },
                  { name: 'valor', type: 'text', required: true, admin: { width: '65%' } },
                ],
              },
            ],
          },
        ],
      ],
      [
        'Presentación y diseño (Web)',
        [
          {
            name: 'imagen',
            label: 'Foto 3:2 del ciclo (hover en portada de Estudios y ficha)',
            type: 'upload',
            relationTo: 'media',
          },
          {
            name: 'heroDisplay',
            label: 'Titular editorial (Hero de ciclo)',
            type: 'group',
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'lineaPrincipal',
                    label: 'Primera parte del título',
                    type: 'text',
                    localized: true,
                    admin: { width: '40%', description: 'Ej. «Gráfica»' },
                  },
                  {
                    name: 'palabraCraft',
                    label: 'Palabra destacada en Redaction Italic',
                    type: 'text',
                    localized: true,
                    admin: { width: '40%', description: 'Ej. «impresa»' },
                  },
                  {
                    name: 'imagenInline',
                    label: 'Imagen incrustada en titular',
                    type: 'upload',
                    relationTo: 'media',
                    admin: { width: '20%' },
                  },
                ],
              },
            ],
          },
          {
            name: 'queSeAprende',
            label: '01 — Qué se aprende (Manifiesto corto)',
            type: 'textarea',
            localized: true,
          },
          {
            name: 'introPlanEstudios',
            label: '02 — Introducción al plan de estudios',
            type: 'textarea',
            localized: true,
          },
          { name: 'resumen', type: 'textarea', localized: true },
          { name: 'descripcion', label: 'Descripción extensa', type: 'richText', localized: true },
        ],
      ],
      [
        'Salidas y Documentos',
        [
          {
            name: 'salidasProfesionales',
            label: '03 — Salidas profesionales (y filtros de proyectos de estudiantes)',
            type: 'array',
            localized: true,
            admin: { components: { RowLabel: '/components/admin/RowLabel#TextoLabel' } },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'clave',
                    label: 'Clave de filtro',
                    type: 'text',
                    admin: { width: '30%', description: 'Ej. editorial, identidad, web' },
                  },
                  { name: 'nombre', label: 'Salida profesional', type: 'text', required: true, admin: { width: '50%' } },
                  {
                    name: 'filtrableEnProyectos',
                    label: 'Usar como filtro de proyectos',
                    type: 'checkbox',
                    defaultValue: true,
                    admin: { width: '20%' },
                  },
                ],
              },
            ],
          },
          {
            type: 'row',
            fields: [
              { name: 'decretoBocm', label: 'Plan en el BOCM (PDF)', type: 'relationship', relationTo: 'documentos' },
              { name: 'folleto', label: 'Folleto informativo (PDF)', type: 'relationship', relationTo: 'documentos' },
            ],
          },
          {
            type: 'row',
            fields: [
              { name: 'guiaAnteproyectoPfc', label: 'Guía de anteproyecto PFC', type: 'relationship', relationTo: 'documentos' },
              { name: 'guiaPfc', label: 'Guía de proyecto final', type: 'relationship', relationTo: 'documentos' },
            ],
          },
        ],
      ],
      [
        'Relacionado',
        [
          { name: 'modulos', label: 'Asignaturas / Módulos del plan de estudios', type: 'join', collection: 'modulos', on: 'programa' },
          { name: 'gruposHorarios', label: 'Grupos y horarios', type: 'join', collection: 'grupos-horarios', on: 'programa' },
          { name: 'proyectos', label: 'Proyectos de estudiantes', type: 'join', collection: 'proyectos', on: 'programa' },
        ],
      ],
    ),
    origenMigracionField(),
  ],
}

/* ------------------------------------------------------------------ 2. Módulos (Plan de estudios) */

export const Modulos: CollectionConfig = {
  slug: 'modulos',
  labels: { singular: 'Módulo / Asignatura', plural: 'Módulos (Plan de estudios)' },
  admin: {
    group: '1. Oferta Académica',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'programa', 'curso', 'horasSemanales', 'horasTotales', 'fueraDeMosaicoSemanal'],
  },
  defaultSort: 'orden',
  access: {
    read: authenticated,
    create: roles('jefatura', 'editor'),
    update: roles('jefatura', 'editor', 'jefe-departamento'),
    delete: roles('jefatura'),
  },
  hooks: revalidateCollection('modulos'),
  fields: [
    { name: 'nombre', type: 'text', required: true, localized: true },
    slugField('nombre', { unique: false }),
    tabs(
      [
        'Carga lectiva y mosaico 10 × 3',
        [
          {
            type: 'row',
            fields: [
              {
                name: 'programa',
                label: 'Ciclo formativo',
                type: 'relationship',
                relationTo: 'programas-reglados',
                required: true,
                admin: { width: '50%' },
              },
              {
                name: 'departamento',
                label: 'Departamento responsable',
                type: 'relationship',
                relationTo: 'departamentos',
                admin: { width: '50%' },
              },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'curso',
                type: 'select',
                required: true,
                defaultValue: '1',
                options: [
                  { label: '1.er curso', value: '1' },
                  { label: '2.º curso', value: '2' },
                  { label: 'Proyecto final (LOGSE)', value: 'pfc' },
                ],
                admin: { width: '25%' },
              },
              { name: 'codigoOficial', label: 'Código BOCM', type: 'text', admin: { width: '15%' } },
              { name: 'horasSemanales', label: 'Horas / semana (mosaico 30 h)', type: 'number', admin: { width: '20%' } },
              { name: 'horasTotales', label: 'Horas totales', type: 'number', admin: { width: '20%' } },
              { name: 'ects', label: 'ECTS (solo LOE)', type: 'number', admin: { width: '10%' } },
              { name: 'orden', label: 'Orden', type: 'number', defaultValue: 10, admin: { width: '10%' } },
            ],
          },
          {
            type: 'row',
            fields: [
              {
                name: 'caracter',
                label: 'Naturaleza de la asignatura',
                type: 'select',
                defaultValue: 'troncal-obligatorio',
                options: [
                  { label: 'Troncal / Teórico-práctica', value: 'troncal-obligatorio' },
                  { label: 'Taller / Proyectos', value: 'taller' },
                  { label: 'FOL / Iniciativa emprendedora', value: 'transversal-fol-empresa' },
                  { label: 'Lengua extranjera profesional', value: 'idioma' },
                  { label: 'Proyecto integrado / Proyecto final', value: 'proyecto' },
                  { label: 'Formación práctica en empresas (FCT)', value: 'fct' },
                ],
                admin: { width: '40%' },
              },
              {
                name: 'esModuloPrincipalLead',
                label: 'Destacar como asignatura principal en mosaico (is-lead)',
                type: 'checkbox',
                defaultValue: false,
                admin: { width: '30%' },
              },
              {
                name: 'fueraDeMosaicoSemanal',
                label: 'Fuera del plan semanal 30 h («Además, en segundo curso»)',
                type: 'checkbox',
                defaultValue: false,
                admin: { width: '30%' },
              },
            ],
          },
        ],
      ],
      [
        'Currículum oficial BOCM y Erasmus+',
        [
          {
            name: 'descripcionErasmus',
            label: 'Resumen ejecutivo (ES / EN para Erasmus+ Course Catalogue)',
            type: 'textarea',
            localized: true,
          },
          {
            name: 'resultadosAprendizajeOficiales',
            label: 'Resultados de aprendizaje oficiales (BOCM)',
            type: 'array',
            localized: true,
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'codigo', label: 'Código (RA1…)', type: 'text', required: true, admin: { width: '20%' } },
                  { name: 'descripcion', label: 'Resultado de aprendizaje', type: 'text', required: true, admin: { width: '80%' } },
                ],
              },
            ],
          },
          { name: 'contenidosMinimosBocm', label: 'Contenidos básicos oficiales (BOCM)', type: 'richText', localized: true },
        ],
      ],
      [
        'Guías docentes por curso',
        [
          { name: 'guiasDocentes', label: 'Guías docentes anuales', type: 'join', collection: 'guias-docentes', on: 'modulo' },
        ],
      ],
    ),
    origenMigracionField(),
  ],
}

/* ------------------------------------------------------------------ 3. Guías Docentes (Anual) */

export const GuiasDocentes: CollectionConfig = {
  slug: 'guias-docentes',
  dbName: 'guias',
  labels: { singular: 'Guía docente', plural: 'Guías docentes' },
  admin: {
    group: '1. Oferta Académica',
    useAsTitle: 'tituloGuia',
    defaultColumns: ['tituloGuia', 'programa', 'cursoAcademico', 'estadoFlujo', '_status'],
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('jefatura', 'jefe-departamento', 'docente'),
    update: scoped({
      full: ['jefatura'],
      departamentoField: 'departamento',
      docenteField: 'docentesAsignados.docente',
    }),
    delete: roles('jefatura'),
  },
  hooks: {
    beforeChange: [enforceSyllabusWorkflow],
    ...revalidateCollection('guias-docentes'),
  },
  fields: [
    { name: 'tituloGuia', label: 'Identificador', type: 'text', admin: { readOnly: true } },
    {
      type: 'row',
      fields: [
        {
          name: 'modulo',
          label: 'Módulo / Asignatura',
          type: 'relationship',
          relationTo: 'modulos',
          required: true,
          admin: { width: '55%' },
        },
        {
          name: 'cursoAcademico',
          label: 'Curso académico',
          type: 'relationship',
          relationTo: 'cursos-academicos',
          required: true,
          admin: { width: '45%' },
        },
      ],
    },
    {
      name: 'estadoFlujo',
      label: 'Estado de validación',
      type: 'select',
      required: true,
      defaultValue: 'borrador',
      options: [
        { label: '1. Borrador de profesorado', value: 'borrador' },
        { label: '2. En revisión por Jefatura de Departamento', value: 'en-revision-departamento' },
        { label: '2b. Devuelta para corrección', value: 'devuelta-correccion' },
        { label: '3. Validada por Jefatura de Estudios y Publicada', value: 'validada-jefatura-publicada' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'programa',
      type: 'relationship',
      relationTo: 'programas-reglados',
      admin: { readOnly: true, position: 'sidebar' },
    },
    {
      name: 'departamento',
      type: 'relationship',
      relationTo: 'departamentos',
      admin: { readOnly: true, position: 'sidebar' },
    },
    tabs(
      [
        'Profesorado y presentación',
        [
          {
            name: 'docentesAsignados',
            label: 'Profesorado que imparte la asignatura',
            type: 'array',
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'docente', label: 'Profesorado', type: 'relationship', relationTo: 'personal', required: true, admin: { width: '50%' } },
                  { name: 'gruposTexto', label: 'Grupos / Turno (ej. 1ºA Mañana)', type: 'text', admin: { width: '50%' } },
                ],
              },
            ],
          },
          { name: 'presentacion', label: 'Presentación y enfoque pedagógico del curso', type: 'richText', localized: true },
          {
            name: 'resumenInglesErasmus',
            label: 'Course Overview in English (para estudiantes Erasmus+ entrantes)',
            type: 'textarea',
          },
        ],
      ],
      [
        'Unidades didácticas y cronograma',
        [
          {
            name: 'unidadesDidacticas',
            label: 'Bloques / Unidades didácticas y temporalización',
            type: 'array',
            admin: { components: { RowLabel: '/components/admin/RowLabel#TextoLabel' } },
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'numero', label: 'UD', type: 'number', required: true, admin: { width: '15%' } },
                  { name: 'titulo', type: 'text', required: true, admin: { width: '55%' } },
                  { name: 'temporalizacion', label: 'Semanas / Trimestre', type: 'text', admin: { width: '30%' } },
                ],
              },
              { name: 'contenidosYActividades', label: 'Contenidos y ejercicios prácticos', type: 'richText' },
            ],
          },
          { name: 'metodologia', label: 'Metodología didáctica', type: 'richText' },
        ],
      ],
      [
        'Evaluación (100 %)',
        [
          {
            name: 'instrumentosOrdinaria',
            label: 'Ponderación en convocatoria ordinaria (suma obligatoria: 100 %)',
            type: 'array',
            validate: validatePercentageSum,
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'instrumento', label: 'Instrumento de evaluación', type: 'text', required: true, admin: { width: '60%' } },
                  { name: 'porcentaje', label: 'Peso (%)', type: 'number', required: true, min: 0, max: 100, admin: { width: '20%' } },
                  { name: 'notaMinima', label: 'Nota mín. (0-10)', type: 'number', min: 0, max: 10, admin: { width: '20%' } },
                ],
              },
            ],
          },
          {
            name: 'condicionesPerdidaContinua',
            label: 'Asistencia y pérdida del derecho a evaluación continua',
            type: 'textarea',
          },
          { name: 'evaluacionExtraordinaria', label: 'Criterios en convocatoria extraordinaria', type: 'richText' },
        ],
      ],
      [
        'Materiales, bibliografía y PDF',
        [
          { name: 'materialesYSoftware', label: 'Materiales, herramientas y software requeridos a estudiantes', type: 'richText' },
          {
            name: 'bibliografia',
            label: 'Bibliografía y recursos de referencia',
            type: 'array',
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'referencia', label: 'Autoría, título y editorial', type: 'text', required: true, admin: { width: '65%' } },
                  {
                    name: 'tipo',
                    type: 'select',
                    defaultValue: 'basica',
                    options: [
                      { label: 'Básica', value: 'basica' },
                      { label: 'Complementaria', value: 'complementaria' },
                      { label: 'Recurso digital', value: 'web' },
                    ],
                    admin: { width: '35%' },
                  },
                ],
              },
              { name: 'enlaceIsbn', label: 'ISBN o URL', type: 'text' },
            ],
          },
          { name: 'pdfOficial', label: 'PDF oficial de la Guía Docente', type: 'relationship', relationTo: 'documentos' },
        ],
      ],
    ),
  ],
}

/* ------------------------------------------------------------------ 4. Cursos Cortos / Estacionales */

export const CursosCortos: CollectionConfig = {
  slug: 'cursos-cortos',
  dbName: 'cursos_cortos',
  labels: { singular: 'Curso corto / Escuela estacional', plural: 'Cursos cortos y Escuelas de Verano/Invierno' },
  admin: {
    group: '1. Oferta Académica',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'modalidadCurso', 'cursoAcademico', 'fechaInicio', 'estadoInscripcion', '_status'],
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor', 'jefatura'),
    update: roles('editor', 'jefatura'),
    delete: roles('jefatura'),
  },
  hooks: revalidateCollection('cursos-cortos'),
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    slugField('titulo'),
    {
      type: 'row',
      fields: [
        {
          name: 'modalidadCurso',
          label: 'Programa',
          type: 'select',
          required: true,
          defaultValue: 'escuela-invierno',
          options: [
            { label: 'Escuela de Invierno', value: 'escuela-invierno' },
            { label: 'Escuela de Verano', value: 'escuela-verano' },
            { label: 'Curso monográfico / Intensivo', value: 'monografico' },
            { label: 'Taller abierto', value: 'taller-abierto' },
          ],
          admin: { width: '35%' },
        },
        {
          name: 'cursoAcademico',
          label: 'Curso académico',
          type: 'relationship',
          relationTo: 'cursos-academicos',
          admin: { width: '30%' },
        },
        {
          name: 'estadoInscripcion',
          label: 'Estado inscripción',
          type: 'select',
          defaultValue: 'finalizado',
          options: [
            { label: 'Próxima apertura', value: 'proximo' },
            { label: 'Inscripción abierta', value: 'abierta' },
            { label: 'Plazas agotadas', value: 'completo' },
            { label: 'Finalizado', value: 'finalizado' },
          ],
          admin: { width: '35%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'fechaInicio', label: 'Fecha inicio', type: 'date', admin: { width: '25%' } },
        { name: 'fechaFin', label: 'Fecha fin', type: 'date', admin: { width: '25%' } },
        { name: 'duracionHoras', label: 'Duración (h)', type: 'number', admin: { width: '25%' } },
        { name: 'precioTexto', label: 'Coste / Gratuidad', type: 'text', localized: true, admin: { width: '25%' } },
      ],
    },
    { name: 'familias', label: 'Familias vinculadas', type: 'relationship', relationTo: 'familias', hasMany: true },
    { name: 'resumen', type: 'textarea', localized: true },
    { name: 'imagen', type: 'upload', relationTo: 'media' },
    { name: 'descripcion', label: 'Programa, talleres e inscripción', type: 'richText', localized: true },
    { name: 'inscripcionUrl', label: 'Enlace de inscripción', type: 'text' },
    { name: 'folleto', label: 'Programa completo (PDF)', type: 'relationship', relationTo: 'documentos' },
    origenMigracionField(),
  ],
}
