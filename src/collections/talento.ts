import type { CollectionBeforeChangeHook, CollectionConfig } from 'payload'
import { anyone, authenticated, hasRole, isAdmin, roles, scoped } from '@/access'
import { tabs } from '@/fields/admin'
import { origenMigracionField } from '@/fields/migracion'
import { slugField } from '@/fields/slug'
import { revalidateCollection } from '@/hooks/revalidate'
import { verifyTurnstile } from '@/hooks/turnstile'

const drafts = { drafts: { autosave: { interval: 1500 }, schedulePublish: true }, maxPerDoc: 25 }

/**
 * Projects hook:
 * - Denormalizes `familia` from `programa` so scoped permissions and listings work cleanly.
 * - Auto-derives `orientacionImagen` (`3:2` horizontal vs `2:3` vertical) from `imagenPrincipal` dimensions when unset.
 * - Forces any unauthenticated submission (public student form) or `docente` submission to stay in `draft`.
 */
const projectLifecycleHook: CollectionBeforeChangeHook = async ({ data, req, context }) => {
  if (!req.user && !context.disableRevalidate) {
    data._status = 'draft'
    data.origenEnvio = 'formulario-estudiantes'
  } else if (
    req.user &&
    hasRole(req.user, 'docente') &&
    !hasRole(req.user, 'admin', 'jefatura', 'editor', 'jefe-departamento')
  ) {
    data._status = 'draft'
  }

  if (data.programa) {
    const pId = typeof data.programa === 'object' ? data.programa.id : data.programa
    const prog = await req.payload
      .findByID({ collection: 'programas-reglados', id: pId, depth: 0, req, draft: true })
      .catch(() => null)
    if (prog?.familia) {
      data.familia = typeof prog.familia === 'object' ? prog.familia.id : prog.familia
    }
  }

  if (data.imagenPrincipal && !data.orientacionImagen) {
    const mId =
      typeof data.imagenPrincipal === 'object' ? data.imagenPrincipal.id : data.imagenPrincipal
    const mediaDoc = await req.payload
      .findByID({ collection: 'media', id: mId, depth: 0, req })
      .catch(() => null)
    if (mediaDoc?.width && mediaDoc?.height) {
      data.orientacionImagen = mediaDoc.height > mediaDoc.width ? '2:3' : '3:2'
    }
  }

  return data
}

/* ------------------------------------------------------------------ 1. Proyectos de estudiantes (/proyectos · provisional hasta Archive) */

export const Proyectos: CollectionConfig = {
  slug: 'proyectos',
  labels: { singular: 'Proyecto de estudiante', plural: 'Proyectos de estudiantes' },
  admin: {
    group: '5. Talento e Internacional',
    useAsTitle: 'titulo',
    defaultColumns: ['titulo', 'programa', 'salidaProfesionalClave', 'orientacionImagen', 'consentimientoRegistrado', '_status'],
    description:
      'Proyectos de estudiantes mostrados en la ficha de cada ciclo, la home y /proyectos (escaparate provisional hasta que se active archive.artediez.es).',
  },
  defaultSort: '-publishedAt',
  versions: drafts,
  access: {
    read: authenticated,
    create: anyone,
    update: scoped({
      full: ['editor', 'jefatura'],
      familiaField: 'familia',
      docenteField: 'tutores',
    }),
    delete: scoped({ full: ['editor', 'jefatura'], familiaField: 'familia' }),
  },
  hooks: {
    beforeChange: [
      async (args) => {
        if (!args.req.user && !args.context.disableRevalidate) await verifyTurnstile(args as never)
        return projectLifecycleHook(args)
      },
    ],
    ...revalidateCollection('proyectos'),
  },
  fields: [
    { name: 'titulo', type: 'text', required: true, localized: true },
    slugField(),
    {
      type: 'row',
      fields: [
        {
          name: 'tipoProyecto',
          label: 'Naturaleza del proyecto',
          type: 'select',
          required: true,
          defaultValue: 'pfc',
          options: [
            { label: 'Proyecto final (LOGSE)', value: 'pfc' },
            { label: 'Proyecto integrado (LOE)', value: 'proyecto-integrado' },
            { label: 'Trabajo de taller / ejercicio de curso', value: 'trabajo-aula' },
            { label: 'Colaboración institucional / externa', value: 'colaboracion-externa' },
          ],
          admin: { width: '35%' },
        },
        {
          name: 'programa',
          label: 'Ciclo formativo',
          type: 'relationship',
          relationTo: 'programas-reglados',
          required: true,
          admin: { width: '40%' },
        },
        {
          name: 'cursoAcademico',
          label: 'Curso académico',
          type: 'relationship',
          relationTo: 'cursos-academicos',
          admin: { width: '25%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'salidaProfesionalClave',
          label: 'Salida profesional (filtro en página de ciclo)',
          type: 'text',
          admin: {
            width: '45%',
            description: 'Ej. editorial, identidad, multimedia, web, audiovisual…',
          },
        },
        {
          name: 'modulo',
          label: 'Asignatura (opcional, en trabajos de curso)',
          type: 'relationship',
          relationTo: 'modulos',
          admin: { width: '55%' },
        },
      ],
    },
    {
      name: 'familia',
      type: 'relationship',
      relationTo: 'familias',
      admin: { readOnly: true, position: 'sidebar', description: 'Derivada automáticamente del ciclo.' },
    },
    {
      name: 'origenEnvio',
      label: 'Vía de entrada',
      type: 'select',
      defaultValue: 'admin',
      options: [
        { label: 'Panel de administración / Importación', value: 'admin' },
        { label: 'Formulario público de estudiantes', value: 'formulario-estudiantes' },
      ],
      admin: { readOnly: true, position: 'sidebar' },
    },
    tabs(
      [
        'Créditos y memoria',
        [
          {
            type: 'row',
            fields: [
              {
                name: 'creditosTexto',
                label: 'Créditos en tarjeta (nombres o curso)',
                type: 'text',
                admin: {
                  width: '55%',
                  description: 'Ej. «Nory Carolina Contramaestre» o «Estudiantes de 2.º curso»',
                },
              },
              {
                name: 'fotografo',
                label: 'Fotógrafo/a (autoría de las fotografías)',
                type: 'text',
                admin: { width: '45%' },
              },
            ],
          },
          {
            name: 'autores',
            label: 'Estudiantes autores/as (detalle)',
            type: 'array',
            fields: [
              {
                type: 'row',
                fields: [
                  { name: 'nombre', type: 'text', required: true, admin: { width: '45%' } },
                  { name: 'portfolioUrl', label: 'Web / Portfolio', type: 'text', admin: { width: '35%' } },
                  {
                    name: 'emailInterno',
                    label: 'Email contacto (solo interno)',
                    type: 'email',
                    access: { read: ({ req }) => Boolean(req.user) },
                    admin: { width: '20%' },
                  },
                ],
              },
            ],
          },
          { name: 'tutores', label: 'Tutoría de profesorado', type: 'relationship', relationTo: 'personal', hasMany: true },
          { name: 'resumen', label: 'Resumen / Enunciado', type: 'textarea', localized: true },
          { name: 'descripcion', label: 'Memoria y proceso', type: 'richText', localized: true },
        ],
      ],
      [
        'Imágenes (3:2 / 2:3), vídeo y archivos',
        [
          {
            type: 'row',
            fields: [
              { name: 'imagenPrincipal', label: 'Imagen principal', type: 'upload', relationTo: 'media', admin: { width: '70%' } },
              {
                name: 'orientacionImagen',
                label: 'Proporción de tarjeta',
                type: 'select',
                defaultValue: '3:2',
                options: [
                  { label: '3:2 Horizontal', value: '3:2' },
                  { label: '2:3 Vertical', value: '2:3' },
                ],
                admin: {
                  width: '30%',
                  description: 'Se autodetecta al subir la foto (3:2 o 2:3).',
                },
              },
            ],
          },
          { name: 'galeria', type: 'upload', relationTo: 'media', hasMany: true },
          { name: 'memoria', label: 'Memoria completa (PDF)', type: 'relationship', relationTo: 'documentos' },
          { name: 'video', label: 'Vídeo 16:9 (YouTube / Vimeo)', type: 'text' },
          { name: 'etiquetas', type: 'relationship', relationTo: 'etiquetas', hasMany: true },
        ],
      ],
    ),
    { name: 'publishedAt', label: 'Fecha', type: 'date', admin: { position: 'sidebar' } },
    { name: 'destacado', label: 'Destacar en portada / ficha', type: 'checkbox', admin: { position: 'sidebar' } },
    {
      name: 'consentimientoRegistrado',
      label: 'Consentimiento de difusión registrado',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        description: 'Obligatorio para publicar imágenes o trabajos de estudiantes.',
      },
      validate: (
        value: boolean | null | undefined,
        { data }: { data: Partial<{ _status: string }> },
      ) =>
        data?._status !== 'published' ||
        value === true ||
        'No se puede publicar un proyecto sin consentimiento registrado.',
    },
    {
      name: 'incluyeMenores',
      label: 'Participan o aparecen menores de edad',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
    {
      name: 'autorizacionFamiliaMenores',
      label: 'Autorización familiar firmada (menores)',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        position: 'sidebar',
        condition: (d) => Boolean(d?.incluyeMenores),
      },
      validate: (
        value: boolean | null | undefined,
        { data }: { data: Partial<{ _status: string; incluyeMenores?: boolean }> },
      ) =>
        data?._status !== 'published' ||
        !data?.incluyeMenores ||
        value === true ||
        'Las imágenes o proyectos con menores de edad requieren autorización expresa de su familia.',
    },
    origenMigracionField(),
  ],
}

/* ------------------------------------------------------------------ 2. Centros asociados Erasmus+ (/internacional/centros-asociados) */

export const Partners: CollectionConfig = {
  slug: 'partners',
  labels: { singular: 'Centro asociado Erasmus+', plural: 'Centros asociados Erasmus+' },
  admin: {
    group: '5. Talento e Internacional',
    useAsTitle: 'nombre',
    defaultColumns: ['nombre', 'pais', 'ciudad', 'codigoErasmus', 'activo'],
  },
  defaultSort: 'pais',
  access: {
    read: authenticated,
    create: roles('editor', 'jefatura'),
    update: roles('editor', 'jefatura'),
    delete: roles('editor'),
  },
  hooks: revalidateCollection('partners'),
  fields: [
    { name: 'nombre', type: 'text', required: true },
    slugField('nombre'),
    {
      type: 'row',
      fields: [
        { name: 'pais', label: 'País', type: 'text', required: true, localized: true, admin: { width: '35%' } },
        { name: 'ciudad', label: 'Ciudad', type: 'text', localized: true, admin: { width: '35%' } },
        { name: 'codigoErasmus', label: 'Código Erasmus', type: 'text', admin: { width: '30%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'web', type: 'text', admin: { width: '60%' } },
        { name: 'requisitosIdioma', label: 'Idioma recomendado (ej. Inglés B1 / Italiano B1)', type: 'text', localized: true, admin: { width: '40%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'familias', label: 'Familias compatibles', type: 'relationship', relationTo: 'familias', hasMany: true, admin: { width: '50%' } },
        { name: 'programasCompatibles', label: 'Ciclos compatibles', type: 'relationship', relationTo: 'programas-reglados', hasMany: true, admin: { width: '50%' } },
      ],
    },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'factSheet', label: 'Fact Sheet / Información (PDF)', type: 'relationship', relationTo: 'documentos' },
    { name: 'activo', label: 'Convenio vigente', type: 'checkbox', defaultValue: true, admin: { position: 'sidebar' } },
    {
      name: 'entradasActualidad',
      label: 'Crónicas y experiencias de movilidad en Actualidad',
      type: 'join',
      collection: 'actualidad',
      on: 'partnerRelacionado',
    },
    origenMigracionField(),
  ],
}

/* ------------------------------------------------------------------ 3. Ofertas Bolsa de Empleo y Prácticas (/empresas · /estudiantes/bolsa-de-empleo) */

export const OfertasBolsa: CollectionConfig = {
  slug: 'ofertas-bolsa',
  labels: { singular: 'Oferta de empresa / FCT', plural: 'Bolsa de empleo y prácticas (Empresas)' },
  admin: {
    group: '5. Talento e Internacional',
    useAsTitle: 'tituloPuesto',
    defaultColumns: ['tituloPuesto', 'empresa', 'tipoOferta', 'estadoModeracion', 'createdAt'],
  },
  defaultSort: '-createdAt',
  access: {
    create: anyone,
    read: roles('secretaria', 'jefatura', 'jefe-departamento'),
    update: roles('secretaria', 'jefatura'),
    delete: isAdmin,
  },
  hooks: {
    beforeChange: [
      async (args) => {
        if (!args.req.user && !args.context.disableRevalidate) {
          await verifyTurnstile(args as never)
          args.data.estadoModeracion = 'pendiente'
        }
        return args.data
      },
    ],
  },
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'tituloPuesto', label: 'Perfil solicitado', type: 'text', required: true, admin: { width: '55%' } },
        {
          name: 'tipoOferta',
          label: 'Modalidad',
          type: 'select',
          required: true,
          defaultValue: 'empleo',
          options: [
            { label: 'Convenio de prácticas curriculares (FCT)', value: 'convenio-fct' },
            { label: 'Oferta laboral / Contrato', value: 'empleo' },
            { label: 'Beca / Prácticas extracurriculares', value: 'extracurricular' },
          ],
          admin: { width: '45%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'empresa', label: 'Estudio / Empresa', type: 'text', required: true, admin: { width: '40%' } },
        { name: 'webEmpresa', label: 'Web', type: 'text', admin: { width: '30%' } },
        { name: 'cif', label: 'CIF / NIF', type: 'text', admin: { width: '30%' } },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'contactoNombre', label: 'Persona de contacto', type: 'text', required: true, admin: { width: '35%' } },
        { name: 'contactoEmail', label: 'Email', type: 'email', required: true, admin: { width: '35%' } },
        { name: 'contactoTelefono', label: 'Teléfono', type: 'text', admin: { width: '30%' } },
      ],
    },
    {
      name: 'programasBuscados',
      label: 'Perfiles / Ciclos solicitados',
      type: 'relationship',
      relationTo: 'programas-reglados',
      hasMany: true,
    },
    { name: 'descripcion', label: 'Funciones, horario y condiciones económicas', type: 'textarea', required: true, maxLength: 4000 },
    {
      name: 'consentimiento',
      label: 'Acepto la política de privacidad',
      type: 'checkbox',
      required: true,
      validate: (v: boolean | null | undefined) =>
        v === true || 'Es necesario aceptar la política de privacidad.',
    },
    {
      name: 'estadoModeracion',
      label: 'Estado de gestión',
      type: 'select',
      defaultValue: 'pendiente',
      options: [
        { label: 'Pendiente de revisión', value: 'pendiente' },
        { label: 'Validada y difundida a estudiantes y titulados', value: 'difundida' },
        { label: 'Cerrada / Cubierta', value: 'cerrada' },
        { label: 'Descartada', value: 'descartada' },
      ],
      access: { create: () => false, update: ({ req }) => Boolean(req.user) },
      admin: { position: 'sidebar' },
    },
  ],
}
