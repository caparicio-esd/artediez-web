import type { CollectionConfig } from 'payload'
import { authenticated, hasRole, roles, userPersonalId } from '@/access'
import { tabs } from '@/fields/admin'
import { origenMigracionField } from '@/fields/migracion'
import { slugField } from '@/fields/slug'
import { revalidateCollection } from '@/hooks/revalidate'

const drafts = { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 25 }

/* ------------------------------------------------------------------ 1. Grupos y Horarios */

export const GruposHorarios: CollectionConfig = {
  slug: 'grupos-horarios',
  dbName: 'grp_hor',
  labels: { singular: 'Horario de grupo', plural: 'Grupos y horarios' },
  admin: {
    group: '2. Organización Escolar',
    useAsTitle: 'etiquetaGrupo',
    defaultColumns: ['etiquetaGrupo', 'programa', 'cursoAcademico', 'turno', 'estadoPublicacion', '_status'],
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('jefatura', 'secretaria'),
    update: roles('jefatura', 'secretaria'),
    delete: roles('jefatura'),
  },
  hooks: {
    ...revalidateCollection('grupos-horarios'),
    beforeValidate: [
      async ({ data, req }) => {
        if (data?.programa) {
          const pId = typeof data.programa === 'object' ? data.programa.id : data.programa
          const prog = await req.payload
            .findByID({ collection: 'programas-reglados', id: pId, depth: 0, req })
            .catch(() => null)
          let cursoStr = ''
          if (data.cursoAcademico) {
            const cId =
              typeof data.cursoAcademico === 'object' ? data.cursoAcademico.id : data.cursoAcademico
            const ca = await req.payload
              .findByID({ collection: 'cursos-academicos', id: cId, depth: 0, req })
              .catch(() => null)
            cursoStr = ca?.nombre ? ` (${ca.nombre})` : ''
          }
          const letra = data.letraGrupo === 'Unico' ? '' : (data.letraGrupo ?? 'A')
          data.etiquetaGrupo = `${prog?.nombre ?? 'Grupo'} ${data.curso ?? '1'}º${letra}${cursoStr}`
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'etiquetaGrupo', label: 'Grupo', type: 'text', admin: { readOnly: true } },
    {
      type: 'row',
      fields: [
        {
          name: 'cursoAcademico',
          label: 'Curso académico',
          type: 'relationship',
          relationTo: 'cursos-academicos',
          required: true,
          admin: { width: '28%' },
        },
        {
          name: 'programa',
          label: 'Ciclo / Programa reglado',
          type: 'relationship',
          relationTo: 'programas-reglados',
          required: true,
          admin: { width: '42%' },
        },
        {
          name: 'curso',
          label: 'Curso',
          type: 'select',
          required: true,
          defaultValue: '1',
          options: [
            { label: '1º', value: '1' },
            { label: '2º', value: '2' },
          ],
          admin: { width: '15%' },
        },
        {
          name: 'letraGrupo',
          label: 'Grupo',
          type: 'select',
          required: true,
          defaultValue: 'A',
          options: [
            { label: 'Grupo A', value: 'A' },
            { label: 'Grupo B', value: 'B' },
            { label: 'Grupo C', value: 'C' },
            { label: 'Grupo Único', value: 'Unico' },
          ],
          admin: { width: '15%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'turno',
          type: 'select',
          required: true,
          defaultValue: 'manana',
          options: [
            { label: 'Turno de mañana (08:15 – 15:15)', value: 'manana' },
            { label: 'Turno de tarde (14:15 – 21:15)', value: 'tarde' },
          ],
          admin: { width: '35%' },
        },
        { name: 'tutor', label: 'Tutor/a del grupo', type: 'relationship', relationTo: 'personal', admin: { width: '35%' } },
        { name: 'aulaReferencia', label: 'Aula de referencia', type: 'text', admin: { width: '30%', description: 'Ej. Aula 2.3' } },
      ],
    },
    {
      name: 'estadoPublicacion',
      label: 'Estado del horario',
      type: 'select',
      required: true,
      defaultValue: 'provisional',
      options: [
        { label: 'Provisional (sujeto a ajustes de inicio de curso)', value: 'provisional' },
        { label: 'Definitivo', value: 'definitivo' },
      ],
      admin: { position: 'sidebar' },
    },
    {
      name: 'mostrarProfesorPublico',
      label: 'Visibilidad pública del profesorado en celdas',
      type: 'select',
      defaultValue: 'heredar',
      options: [
        { label: 'Heredar ajuste global', value: 'heredar' },
        { label: 'Mostrar docente', value: 'mostrar' },
        { label: 'Ocultar docente (solo módulo y aula)', value: 'ocultar' },
      ],
      admin: { position: 'sidebar' },
    },
    tabs(
      [
        'Rejilla semanal e importación CSV/Excel',
        [
          {
            name: 'celdas',
            label: 'Parrilla semanal (Lunes a Viernes)',
            type: 'array',
            admin: {
              components: {
                Field: '/components/admin/ScheduleGrid#ScheduleGrid',
              },
            },
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'dia',
                    label: 'Día',
                    type: 'select',
                    required: true,
                    options: [
                      { label: 'Lunes', value: 'L' },
                      { label: 'Martes', value: 'M' },
                      { label: 'Miércoles', value: 'X' },
                      { label: 'Jueves', value: 'J' },
                      { label: 'Viernes', value: 'V' },
                    ],
                  },
                  { name: 'codigoTramo', label: 'Tramo (M1..M6 / T1..T6)', type: 'text', required: true },
                  {
                    name: 'subgrupo',
                    label: 'Subgrupo / Desdoble',
                    type: 'select',
                    defaultValue: 'completo',
                    options: [
                      { label: 'Grupo completo', value: 'completo' },
                      { label: 'Desdoble G1', value: 'G1' },
                      { label: 'Desdoble G2', value: 'G2' },
                    ],
                  },
                ],
              },
              {
                type: 'row',
                fields: [
                  { name: 'moduloNombre', label: 'Módulo (texto rápido / importado)', type: 'text' },
                  { name: 'modulo', label: 'Módulo (relación)', type: 'relationship', relationTo: 'modulos' },
                  { name: 'profesor', label: 'Docente', type: 'relationship', relationTo: 'personal' },
                  { name: 'aula', label: 'Aula / Taller', type: 'text' },
                ],
              },
            ],
          },
        ],
      ],
      [
        'PDF de respaldo y enlaces heredados',
        [
          {
            name: 'pdfRespaldo',
            label: 'PDF oficial del horario',
            type: 'relationship',
            relationTo: 'documentos',
          },
          {
            name: 'enlaceExternoLegacy',
            label: 'Enlace heredado (Google Drive de transición)',
            type: 'text',
            admin: { description: 'Conservado al importar los horarios actuales hasta subir el PDF o completar la rejilla.' },
          },
          { name: 'observaciones', type: 'textarea' },
        ],
      ],
    ),
    origenMigracionField(),
  ],
}

/* ------------------------------------------------------------------ 2. Hitos del Calendario */

export const HitosCalendario: CollectionConfig = {
  slug: 'hitos-calendario',
  dbName: 'hitos_cal',
  labels: { singular: 'Hito de calendario', plural: 'Calendario académico y evaluaciones' },
  admin: {
    group: '2. Organización Escolar',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'categoriaHito', 'cursoAcademico', 'fechaInicio', 'alcanceRegimen'],
  },
  defaultSort: 'fechaInicio',
  access: {
    read: authenticated,
    create: roles('jefatura', 'secretaria'),
    update: roles('jefatura', 'secretaria'),
    delete: roles('jefatura'),
  },
  hooks: revalidateCollection('hitos-calendario'),
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    {
      type: 'row',
      fields: [
        {
          name: 'cursoAcademico',
          label: 'Curso académico',
          type: 'relationship',
          relationTo: 'cursos-academicos',
          required: true,
          admin: { width: '30%' },
        },
        {
          name: 'categoriaHito',
          label: 'Tipo de hito',
          type: 'select',
          required: true,
          defaultValue: 'evaluacion-1a-ordinaria',
          options: [
            { label: 'Inicio de curso / presentación', value: 'inicio-lectivo' },
            { label: 'Fin de periodo lectivo', value: 'fin-lectivo' },
            { label: 'Festivo / Día no lectivo', value: 'festivo-no-lectivo' },
            { label: 'Evaluación 1ª Ordinaria', value: 'evaluacion-1a-ordinaria' },
            { label: 'Evaluación 2ª Ordinaria / Extraordinaria', value: 'evaluacion-2a-ordinaria' },
            { label: 'Defensa / Evaluación de PFC', value: 'defensa-pfc' },
            { label: 'Pruebas de Acceso', value: 'pruebas-acceso' },
            { label: 'Jornada institucional / Puertas abiertas', value: 'jornada-institucional' },
          ],
          admin: { width: '40%' },
        },
        {
          name: 'alcanceRegimen',
          label: 'Ámbito afectado',
          type: 'select',
          defaultValue: 'todos',
          options: [
            { label: 'Todos los ciclos', value: 'todos' },
            { label: 'Solo 2º curso ciclos LOE', value: 'solo-loe-2o' },
            { label: 'Solo PFC ciclos LOGSE', value: 'solo-logse-pfc' },
            { label: 'Solo 1er curso', value: 'solo-1o' },
            { label: 'Solo 2º curso', value: 'solo-2o' },
          ],
          admin: { width: '30%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'fechaInicio', label: 'Fecha inicio', type: 'date', required: true, admin: { width: '50%' } },
        { name: 'fechaFin', label: 'Fecha fin (opcional)', type: 'date', admin: { width: '50%' } },
      ],
    },
    {
      name: 'ventanaReclamaciones',
      label: 'Plazo oficial de reclamación de calificaciones (si aplica)',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'inicio', label: 'Apertura reclamaciones', type: 'date', admin: { width: '50%' } },
            { name: 'fin', label: 'Cierre reclamaciones', type: 'date', admin: { width: '50%' } },
          ],
        },
        { name: 'notasPlazo', label: 'Observaciones del plazo', type: 'text', localized: true },
      ],
    },
    { name: 'programasEspecificos', label: 'Programas concretos (vacío = todos los del ámbito)', type: 'relationship', relationTo: 'programas-reglados', hasMany: true },
    { name: 'descripcion', type: 'richText', localized: true },
    origenMigracionField(),
  ],
}

/* ------------------------------------------------------------------ 3. Personal (Claustro) */

export const Personal: CollectionConfig = {
  slug: 'personal',
  labels: { singular: 'Persona del centro', plural: 'Personal y Claustro' },
  admin: {
    group: '2. Organización Escolar',
    useAsTitle: 'nombreCompleto',
    defaultColumns: ['nombreCompleto', 'especialidadDocente', 'departamentos', 'activo'],
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('jefatura', 'editor'),
    update: ({ req: { user } }) => {
      if (!user) return false
      if (hasRole(user, 'admin', 'jefatura', 'editor')) return true
      const pid = userPersonalId(user)
      if (pid !== null && hasRole(user, 'docente')) return { id: { equals: pid } }
      return false
    },
    delete: roles('jefatura'),
  },
  hooks: {
    ...revalidateCollection('personal'),
    beforeValidate: [
      ({ data }) => {
        if (data && (data.nombre || data.apellidos)) {
          data.nombreCompleto = [data.nombre, data.apellidos].filter(Boolean).join(' ').trim()
        }
        return data
      },
    ],
  },
  fields: [
    { name: 'nombreCompleto', label: 'Nombre completo', type: 'text', admin: { readOnly: true } },
    {
      type: 'row',
      fields: [
        { name: 'nombre', type: 'text', required: true, admin: { width: '45%' } },
        { name: 'apellidos', label: 'Apellidos', type: 'text', required: true, admin: { width: '55%' } },
      ],
    },
    slugField('nombreCompleto'),
    {
      name: 'activo',
      label: 'En activo en el centro',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
    tabs(
      [
        'Adscripción y cargos',
        [
          {
            type: 'row',
            fields: [
              {
                name: 'cuerpoDocente',
                label: 'Cuerpo / Colectivo',
                type: 'select',
                defaultValue: 'profesores-apd',
                options: [
                  { label: 'Cuerpo de Profesores de Artes Plásticas y Diseño', value: 'profesores-apd' },
                  { label: 'Cuerpo de Maestros de Taller de Artes Plásticas y Diseño', value: 'maestros-taller-apd' },
                  { label: 'Cuerpo de Catedráticos de Artes Plásticas y Diseño', value: 'catedraticos-apd' },
                  { label: 'Personal de Administración y Servicios (PAS)', value: 'pas' },
                ],
                admin: { width: '55%' },
              },
              {
                name: 'especialidadDocente',
                label: 'Especialidad oficial',
                type: 'text',
                admin: { width: '45%', description: 'Ej. Diseño Gráfico, Medios Informáticos, Fotografía…' },
              },
            ],
          },
          {
            name: 'departamentos',
            label: 'Departamentos de adscripción',
            type: 'relationship',
            relationTo: 'departamentos',
            hasMany: true,
          },
          {
            name: 'cargos',
            label: 'Cargos directivos o de coordinación vigentes',
            type: 'array',
            fields: [
              {
                type: 'row',
                fields: [
                  {
                    name: 'cargo',
                    type: 'select',
                    required: true,
                    options: [
                      { label: 'Dirección', value: 'direccion' },
                      { label: 'Vicedirección', value: 'vicedireccion' },
                      { label: 'Jefatura de Estudios', value: 'jefatura-estudios' },
                      { label: 'Jefatura de Estudios Adjunta', value: 'jefatura-estudios-adjunta' },
                      { label: 'Secretaría Académica', value: 'secretaria-academica' },
                      { label: 'Jefatura de Departamento', value: 'jefatura-departamento' },
                      { label: 'Coordinación de Internacionalización (Erasmus+)', value: 'coordinacion-erasmus' },
                      { label: 'Coordinación de Prácticas (FCT)', value: 'coordinacion-fct' },
                      { label: 'Coordinación TIC / Representante Digital', value: 'coordinacion-tic' },
                      { label: 'Coordinación de Bienestar e Igualdad', value: 'coordinacion-igualdad' },
                    ],
                    admin: { width: '75%' },
                  },
                  { name: 'ordenOrganigrama', label: 'Orden', type: 'number', defaultValue: 50, admin: { width: '25%' } },
                ],
              },
            ],
          },
        ],
      ],
      [
        'Perfil público y tutorías',
        [
          { name: 'foto', label: 'Retrato / Fotografía', type: 'upload', relationTo: 'media' },
          { name: 'biografia', label: 'Trayectoria académica y profesional', type: 'richText', localized: true },
          {
            type: 'row',
            fields: [
              { name: 'webPortfolio', label: 'Web / Portfolio profesional', type: 'text', admin: { width: '50%' } },
              { name: 'emailInstitucional', label: 'Correo institucional (@educa.madrid.org)', type: 'email', admin: { width: '35%' } },
              { name: 'mostrarEmail', label: 'Publicar email', type: 'checkbox', defaultValue: false, admin: { width: '15%' } },
            ],
          },
          {
            name: 'tutorias',
            label: 'Horario de atención y tutorías',
            type: 'array',
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'dia', label: 'Día', type: 'text', admin: { width: '25%' } },
                  { name: 'franja', label: 'Franja horaria', type: 'text', admin: { width: '35%' } },
                  { name: 'despachoModalidad', label: 'Ubicación / Cita previa', type: 'text', admin: { width: '40%' } },
                ],
              },
            ],
          },
        ],
      ],
    ),
  ],
}

/* ------------------------------------------------------------------ 4. Espacios y Talleres */

export const Espacios: CollectionConfig = {
  slug: 'espacios',
  labels: { singular: 'Espacio / Taller', plural: 'Espacios, talleres y servicios' },
  admin: {
    group: '2. Organización Escolar',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'tipo', 'codigoAula', 'planta', '_status'],
  },
  versions: drafts,
  access: {
    read: authenticated,
    create: roles('editor', 'jefatura'),
    update: roles('editor', 'jefatura', 'jefe-departamento'),
    delete: roles('jefatura'),
  },
  hooks: revalidateCollection('espacios'),
  fields: [
    { name: 'nombre', type: 'text', required: true, localized: true },
    slugField('nombre'),
    {
      type: 'row',
      fields: [
        {
          name: 'tipo',
          type: 'select',
          required: true,
          defaultValue: 'taller',
          options: [
            { label: 'Taller especializado (Grabado, Madera, Patronaje…)', value: 'taller' },
            { label: 'Plató fotográfico / audiovisual', value: 'plato' },
            { label: 'Laboratorio / Aula de informática', value: 'aula-informatica' },
            { label: 'Biblioteca y centro de documentación', value: 'biblioteca' },
            { label: 'Salón de actos / Espacio expositivo', value: 'salon-exposicion' },
            { label: 'Aula polivalente', value: 'aula' },
          ],
          admin: { width: '50%' },
        },
        { name: 'codigoAula', label: 'Código aula (ej. 0.3)', type: 'text', admin: { width: '25%' } },
        { name: 'planta', label: 'Planta / Zona', type: 'text', admin: { width: '25%' } },
      ],
    },
    { name: 'familias', label: 'Familias que utilizan el espacio', type: 'relationship', relationTo: 'familias', hasMany: true },
    { name: 'horarioServicio', label: 'Horario de atención / préstamo', type: 'text', localized: true },
    { name: 'descripcion', type: 'richText', localized: true },
    {
      name: 'equipamiento',
      label: 'Maquinaria, fondos y recursos técnicos',
      type: 'array',
      localized: true,
      fields: [{ name: 'item', label: 'Recurso / equipo', type: 'text', required: true }],
    },
    { name: 'normativaUso', label: 'Protocolo de uso y seguridad (PDF)', type: 'relationship', relationTo: 'documentos' },
    { name: 'galeria', type: 'upload', relationTo: 'media', hasMany: true },
    origenMigracionField(),
  ],
}
