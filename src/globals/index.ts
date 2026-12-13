import type { GlobalConfig } from 'payload'
import { authenticated, roles } from '@/access'
import { COLOR_TOKENS } from '@/collections/taxonomias'
import { tabs } from '@/fields/admin'
import { linkFields } from '@/fields/link'
import { revalidateGlobal } from '@/hooks/revalidate'
import { DEFAULT_TRAMOS_MANANA, DEFAULT_TRAMOS_TARDE } from '@/lib/horarios'

export { DEFAULT_TRAMOS_MANANA, DEFAULT_TRAMOS_TARDE }

export const Header: GlobalConfig = {
  slug: 'header',
  label: 'Cabecera y menú principal (7 entradas)',
  admin: { group: '6. Institución y Medios' },
  access: { read: authenticated, update: roles('editor', 'jefatura') },
  hooks: { afterChange: [revalidateGlobal('header')] },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'archiveUrl',
          label: 'URL Archive (botón negro con espacio reservado)',
          type: 'text',
          defaultValue: 'https://archive.artediez.es/',
          admin: { width: '40%' },
        },
        {
          name: 'archiveActivo',
          label: 'Activar enlace Archive (desactivado mientras esté en pausa)',
          type: 'checkbox',
          defaultValue: false,
          admin: { width: '30%' },
        },
        {
          name: 'inglesActivo',
          label: 'Activar selector ES/EN en cabecera',
          type: 'checkbox',
          defaultValue: false,
          admin: { width: '30%' },
        },
      ],
    },
    {
      name: 'aulaVirtualUrl',
      label: 'URL Aula Virtual (Roble-Raíces pasa a /estudiantes, no va en cabecera)',
      type: 'text',
      defaultValue: 'https://aulavirtual36.educa.madrid.org/ea.numerodiez.madrid/',
    },
    {
      name: 'nav',
      label: 'Entradas del menú principal (7 entradas por intención)',
      type: 'array',
      maxRows: 7,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', label: 'Entrada', type: 'text', required: true, localized: true, admin: { width: '30%' } },
            { name: 'url', label: 'Ruta canónica', type: 'text', required: true, admin: { width: '25%' } },
            { name: 'subtitulo', label: 'Descripción corta', type: 'text', localized: true, admin: { width: '30%' } },
            { name: 'tokenColor', label: 'Color', type: 'select', defaultValue: 'orange', options: [...COLOR_TOKENS], admin: { width: '15%' } },
          ],
        },
        {
          name: 'esProvisionalArchive',
          label: 'Entrada provisional (se oculta automáticamente cuando se active Archive)',
          type: 'checkbox',
          defaultValue: false,
        },
        { name: 'children', label: 'Subenlaces (columna derecha del menú)', type: 'array', fields: linkFields },
      ],
    },
  ],
}

export const Footer: GlobalConfig = {
  slug: 'footer',
  label: 'Pie de página (6 columnas + línea legal)',
  admin: { group: '6. Institución y Medios' },
  access: { read: authenticated, update: roles('editor', 'jefatura') },
  hooks: { afterChange: [revalidateGlobal('footer')] },
  fields: [
    {
      type: 'row',
      fields: [
        {
          name: 'direccion',
          label: 'Dirección postal',
          type: 'textarea',
          defaultValue: 'Av. de la Ciudad de Barcelona, 25\n28007 Madrid',
          admin: { width: '50%' },
        },
        {
          name: 'mapaUrl',
          label: 'Enlace a mapa («Ven a vernos»)',
          type: 'text',
          defaultValue: 'https://www.google.com/maps/search/?api=1&query=Escuela+de+Arte+n%C2%BA+10+Madrid',
          admin: { width: '50%' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        { name: 'emailContacto', label: 'Correo general', type: 'email', defaultValue: 'escuela@artediez.es', admin: { width: '50%' } },
        {
          name: 'horarioCentro',
          label: 'Horario del centro',
          type: 'text',
          localized: true,
          defaultValue: 'Lunes a viernes, 08:15 a 21:15 h',
          admin: { width: '50%' },
        },
      ],
    },
    { name: 'telefonos', label: 'Teléfonos', type: 'array', fields: [{ name: 'numero', type: 'text', required: true }] },
    {
      name: 'redes',
      label: 'Redes sociales',
      type: 'array',
      fields: [
        { name: 'red', type: 'select', options: ['instagram', 'youtube', 'facebook', 'linkedin', 'x'], required: true },
        { name: 'url', type: 'text', required: true },
      ],
    },
    {
      name: 'columnas',
      label: 'Seis columnas del mapa del sitio (Estudios, Acceso y trámites, Estudiantes, Actualidad, Escuela, Internacional)',
      type: 'array',
      maxRows: 6,
      fields: [
        { name: 'titulo', type: 'text', localized: true, required: true },
        { name: 'url', label: 'URL cabecera columna', type: 'text' },
        { name: 'enlaces', type: 'array', fields: linkFields },
      ],
    },
    {
      name: 'enlacesPieLegal',
      label: 'Línea final (Empresas + Aviso legal · Privacidad y cookies · Accesibilidad · Plan regional contra las drogas)',
      type: 'array',
      fields: linkFields,
    },
  ],
}

export const Escuela: GlobalConfig = {
  slug: 'escuela',
  label: 'Página narrativa Escuela (/escuela)',
  admin: { group: '6. Institución y Medios' },
  access: { read: authenticated, update: roles('editor', 'jefatura') },
  hooks: { afterChange: [revalidateGlobal('escuela')] },
  fields: [
    {
      name: 'fraseApertura',
      label: 'Frase gigante de apertura (con palabra «enseñan» en Redaction y 4 fotos en línea)',
      type: 'textarea',
      localized: true,
      defaultValue:
        'La Escuela Artediez es un centro público en Madrid donde se enseñan Artes Plásticas y Diseño desde 1871.',
    },
    {
      name: 'fotosApertura',
      label: 'Cuatro fotos de archivo en línea (1872, 1907, 1918, hoy)',
      type: 'array',
      maxRows: 4,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'anio', label: 'Año', type: 'text', required: true, admin: { width: '25%' } },
            { name: 'leyenda', label: 'Crédito / archivo', type: 'text', localized: true, admin: { width: '75%' } },
          ],
        },
        { name: 'imagen', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      name: 'datosInstitucionales',
      label: 'Tres datos institucionales fijos (Titularidad, Espacio europeo, Erasmus+)',
      type: 'array',
      localized: true,
      maxRows: 3,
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
    {
      name: 'documentosInstitucionales',
      label: '05 — Documentos institucionales al cierre de /escuela (PEC, PGA, RRI, Memoria…)',
      type: 'relationship',
      relationTo: 'documentos',
      hasMany: true,
    },
  ],
}

export const Ajustes: GlobalConfig = {
  slug: 'ajustes',
  label: 'Ajustes generales del curso',
  admin: { group: '7. Taxonomías y Sistema' },
  access: { read: authenticated, update: roles('secretaria', 'jefatura') },
  hooks: { afterChange: [revalidateGlobal('ajustes')] },
  fields: [
    {
      name: 'cursoVigente',
      label: 'Curso académico vigente',
      type: 'relationship',
      relationTo: 'cursos-academicos',
      admin: { description: 'Determina qué horarios, avisos y guías se muestran por defecto como actuales.' },
    },
    {
      name: 'horarioSecretaria',
      label: 'Horario de atención de Secretaría (bloque ¿Dudas?)',
      type: 'text',
      localized: true,
      defaultValue: 'Lunes a viernes, de 08:15 a 21:15 h',
    },
    {
      name: 'serviciosDigitales',
      label: 'URLs de servicios digitales para /estudiantes',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'robleRaicesUrl',
              label: 'URL Roble / Raíces',
              type: 'text',
              defaultValue: 'https://raices.madrid.org/',
              admin: { width: '50%' },
            },
            {
              name: 'aulaVirtualUrl',
              label: 'URL Aula Virtual EducaMadrid',
              type: 'text',
              defaultValue: 'https://aulavirtual36.educa.madrid.org/ea.numerodiez.madrid/',
              admin: { width: '50%' },
            },
          ],
        },
      ],
    },
    {
      name: 'emails',
      label: 'Buzones institucionales',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'secretaria', type: 'email', defaultValue: 'escuela@artediez.es' },
            { name: 'jefatura', type: 'email', defaultValue: 'jefaturadeestudios@artediez.es' },
            { name: 'erasmus', type: 'email', defaultValue: 'erasmus@artediez.es' },
          ],
        },
      ],
    },
    {
      name: 'bloqueCierreDefecto',
      label: 'Enlaces por defecto del Bloque de cierre («Acceso»)',
      type: 'array',
      maxRows: 4,
      fields: linkFields,
    },
  ],
}

export const EstructuraHoraria: GlobalConfig = {
  slug: 'estructura-horaria',
  dbName: 'est_hor',
  label: 'Estructura de tramos horarios',
  admin: { group: '2. Organización Escolar' },
  access: { read: authenticated, update: roles('jefatura') },
  hooks: { afterChange: [revalidateGlobal('estructura-horaria')] },
  fields: [
    {
      name: 'mostrarProfesorPorDefecto',
      label: 'Mostrar nombre del profesorado en la rejilla pública por defecto',
      type: 'checkbox',
      defaultValue: false,
    },
    {
      name: 'tramosManana',
      label: 'Tramos del Turno de Mañana (08:15 – 15:15)',
      type: 'array',
      defaultValue: DEFAULT_TRAMOS_MANANA,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'codigo', label: 'Código', type: 'text', required: true, admin: { width: '20%' } },
            { name: 'etiqueta', label: 'Etiqueta', type: 'text', required: true, admin: { width: '30%' } },
            { name: 'inicio', label: 'Inicio (HH:MM)', type: 'text', required: true, admin: { width: '20%' } },
            { name: 'fin', label: 'Fin (HH:MM)', type: 'text', required: true, admin: { width: '20%' } },
            { name: 'esLectivo', label: 'Lectivo', type: 'checkbox', defaultValue: true, admin: { width: '10%' } },
          ],
        },
      ],
    },
    {
      name: 'tramosTarde',
      label: 'Tramos del Turno de Tarde (14:15 – 21:15)',
      type: 'array',
      defaultValue: DEFAULT_TRAMOS_TARDE,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'codigo', label: 'Código', type: 'text', required: true, admin: { width: '20%' } },
            { name: 'etiqueta', label: 'Etiqueta', type: 'text', required: true, admin: { width: '30%' } },
            { name: 'inicio', label: 'Inicio (HH:MM)', type: 'text', required: true, admin: { width: '20%' } },
            { name: 'fin', label: 'Fin (HH:MM)', type: 'text', required: true, admin: { width: '20%' } },
            { name: 'esLectivo', label: 'Lectivo', type: 'checkbox', defaultValue: true, admin: { width: '10%' } },
          ],
        },
      ],
    },
  ],
}

export const Portada: GlobalConfig = {
  slug: 'portada',
  label: 'Portada principal (Home)',
  admin: { group: '4. Cultura y Actualidad' },
  access: { read: authenticated, update: roles('editor', 'jefatura') },
  hooks: { afterChange: [revalidateGlobal('portada')] },
  fields: [
    tabs(
      [
        'Hero y vídeo institucional',
        [
          {
            name: 'hero',
            label: 'Titular de portada',
            type: 'group',
            fields: [
              { name: 'linea1', label: 'Línea 1', type: 'text', localized: true, defaultValue: 'Aquí se aprende' },
              { name: 'linea2', label: 'Línea 2', type: 'text', localized: true, defaultValue: 'el oficio de diseñar' },
              { name: 'anioOrigen', label: 'Año de origen (fijo, nunca «119 años»)', type: 'text', defaultValue: '1907' },
              { name: 'imagenInline', label: 'Fotograma incrustado («desde ▢ 1907»)', type: 'upload', relationTo: 'media' },
            ],
          },
          {
            name: 'video',
            label: 'Pieza audiovisual 16:9 (viaja desde el titular con el scroll)',
            type: 'group',
            fields: [
              {
                name: 'mp4Url',
                label: 'Ruta MP4 propio 1080p (prioritario sobre YouTube)',
                type: 'text',
                defaultValue: '/video/artediez.mp4',
              },
              { name: 'youtubeId', label: 'ID YouTube nocookie (respaldo)', type: 'text', defaultValue: 'mxXMr9ep6Vg' },
              { name: 'poster', label: 'Fotograma póster', type: 'upload', relationTo: 'media' },
            ],
          },
          {
            name: 'manifiesto',
            label: '01 — La escuela (Declaración con nombres de familias resaltados)',
            type: 'textarea',
            localized: true,
          },
          {
            name: 'datosClave',
            label: 'Tres datos en módulos 2, 3 y 4 (Titularidad, Espacio europeo, Erasmus+)',
            type: 'array',
            localized: true,
            maxRows: 3,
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
        '03 — Tablón y Módulo permanente',
        [
          {
            name: 'tablonDestacados',
            label: 'Selección para «03 — Tablón» en Home (vacío = últimos avisos vigentes de Secretaría, Jefatura y PFC)',
            type: 'relationship',
            relationTo: ['avisos'],
            hasMany: true,
            maxRows: 6,
          },
          {
            name: 'dockUltimasNoticias',
            label: 'Bloque fijo inferior izquierdo «Últimas noticias» (exactamente 3 avisos/entradas)',
            type: 'relationship',
            relationTo: ['avisos', 'actualidad'],
            hasMany: true,
            maxRows: 3,
          },
        ],
      ],
      [
        '04 — Lo que pasa en la escuela',
        [
          {
            name: 'actualidadDestacada',
            label: 'Selección para «04 — Lo que pasa en la escuela» (vacío = últimas 6 entradas de Actualidad con imagen)',
            type: 'relationship',
            relationTo: ['actualidad'],
            hasMany: true,
            maxRows: 6,
          },
        ],
      ],
    ),
  ],
}
