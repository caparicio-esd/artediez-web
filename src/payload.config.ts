import { postgresAdapter } from '@payloadcms/db-postgres'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import {
  BlockquoteFeature,
  BoldFeature,
  EXPERIMENTAL_TableFeature,
  FixedToolbarFeature,
  HeadingFeature,
  HorizontalRuleFeature,
  InlineToolbarFeature,
  ItalicFeature,
  LinkFeature,
  lexicalEditor,
  OrderedListFeature,
  ParagraphFeature,
  UnorderedListFeature,
  UploadFeature,
} from '@payloadcms/richtext-lexical'
import { en } from '@payloadcms/translations/languages/en'
import { es } from '@payloadcms/translations/languages/es'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { anyone, isAdmin, roles } from './access'
import { CursosCortos, GuiasDocentes, Modulos, ProgramasReglados } from './collections/academico'
import { Actualidad, Publicaciones } from './collections/cultura'
import { CapitulosHistoria, Pages } from './collections/institucion'
import { Espacios, GruposHorarios, HitosCalendario, Personal } from './collections/organizacion'
import { Avisos, Tramites } from './collections/secretaria'
import { OfertasBolsa, Partners, Proyectos } from './collections/talento'
import { CursosAcademicos, Departamentos, Etiquetas, Familias } from './collections/taxonomias'
import { Candidaturas, Documentos, Media, Suscriptores } from './collections/uploads'
import { Users } from './collections/Users'
import { withLabels } from './fields/admin'
import { Ajustes, Escuela, EstructuraHoraria, Footer, Header, Portada } from './globals'
import { verifyTurnstile } from './hooks/turnstile'
import { PREVIEW_COLLECTIONS, PREVIEW_GLOBALS, previewUrl } from './lib/previewUrl'
import { mediaStorage } from './lib/storage'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
const isLocal = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(serverURL)
const localOrigins = isLocal
  ? Array.from({ length: 10 }, (_, i) => [
      `http://localhost:${3000 + i}`,
      `http://127.0.0.1:${3000 + i}`,
    ]).flat()
  : []
const allowedOrigins = [
  ...new Set([
    serverURL,
    ...localOrigins,
    ...(process.env.EXTRA_ORIGINS?.split(',').filter(Boolean) ?? []),
  ]),
]

const databaseConnectionString =
  process.env.DATABASE_URL_V2 || process.env.DATABASE_URL || ''

export default buildConfig({
  serverURL,
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Artediez CMS' },
    dateFormat: 'd MMM yyyy, HH:mm',
    components: {
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
      providers: ['/components/admin/Fonts#Fonts'],
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
      beforeNavLinks: ['/components/admin/SidebarHead#SidebarHead'],
      actions: ['/components/admin/AccountMenu#AccountMenu'],
      logout: { Button: '/components/admin/AccountMenu#NoNavLogout' },
    },
    importMap: { baseDir: path.resolve(dirname) },
    livePreview: {
      collections: PREVIEW_COLLECTIONS,
      globals: PREVIEW_GLOBALS,
      url: ({ data, collectionConfig, globalConfig, locale }) =>
        globalConfig
          ? previewUrl({ global: globalConfig.slug }, locale?.code)
          : data?.id
            ? previewUrl({ collection: collectionConfig!.slug, id: data.id }, locale?.code)
            : null,
      breakpoints: [
        { label: 'Móvil (375)', name: 'mobile', width: 375, height: 667 },
        { label: 'Tableta (810)', name: 'tablet', width: 810, height: 1024 },
        { label: 'Escritorio (1440)', name: 'desktop', width: 1440, height: 900 },
      ],
    },
  },

  i18n: { supportedLanguages: { es, en }, fallbackLanguage: 'es' },
  localization: {
    locales: [
      { label: 'Español', code: 'es' },
      { label: 'English', code: 'en' },
    ],
    defaultLocale: 'es',
    fallback: true,
  },

  collections: [
    // 1. Oferta Académica (/estudios)
    ProgramasReglados,
    Modulos,
    GuiasDocentes,
    CursosCortos,
    // 2. Organización Escolar (/estudiantes/horarios, /estudiantes/calendario)
    GruposHorarios,
    HitosCalendario,
    Personal,
    Espacios,
    // 3. Secretaría y Admisión (/acceso-y-tramites, /tablon)
    Tramites,
    Avisos,
    // 4. Cultura y Actualidad (/actualidad)
    Actualidad,
    // 5. Talento e Internacional (/proyectos, /internacional, /empresas)
    Proyectos,
    Partners,
    Candidaturas,
    OfertasBolsa,
    // 6. Institución y Medios (/escuela, páginas y archivos)
    Pages,
    CapitulosHistoria,
    Publicaciones,
    Documentos,
    Media,
    // 7. Taxonomías y Sistema
    Familias,
    Departamentos,
    CursosAcademicos,
    Etiquetas,
    Suscriptores,
    Users,
  ].map(withLabels),

  globals: [Portada, Escuela, Header, Footer, EstructuraHoraria, Ajustes],

  /**
   * Restricted rich-text editor per Section 11 of `informe-implementacion-artediez-v4.html`:
   * No free colors, no arbitrary font sizes, no free text alignments/indents, and no H1s
   * (typography, grid alignment, and color come strictly from the template & design tokens).
   */
  editor: lexicalEditor({
    features: () => [
      ParagraphFeature(),
      HeadingFeature({ enabledHeadingSizes: ['h2', 'h3', 'h4'] }),
      BoldFeature(),
      ItalicFeature(),
      UnorderedListFeature(),
      OrderedListFeature(),
      BlockquoteFeature(),
      HorizontalRuleFeature(),
      LinkFeature({
        enabledCollections: [
          'pages',
          'programas-reglados',
          'tramites',
          'avisos',
          'actualidad',
          'proyectos',
          'espacios',
          'documentos',
        ],
      }),
      UploadFeature({
        collections: {
          media: { fields: [{ name: 'pie', label: 'Pie de imagen', type: 'text' }] },
          documentos: { fields: [{ name: 'etiqueta', label: 'Título visible', type: 'text' }] },
        },
      }),
      EXPERIMENTAL_TableFeature(),
      FixedToolbarFeature(),
      InlineToolbarFeature(),
    ],
  }),

  db: postgresAdapter({
    pool: { connectionString: databaseConnectionString },
    prodMigrations: process.env.PAYLOAD_MIGRATE_ON_START === 'true' ? migrations : undefined,
  }),
  sharp,
  upload: { limits: { fileSize: 15_000_000 } }, // 15 MB

  cors: allowedOrigins,
  csrf: allowedOrigins,
  maxDepth: 5,
  graphQL: {
    maxComplexity: 300,
    disablePlaygroundInProduction: true,
    disableIntrospectionInProduction: true,
  },

  jobs: {
    autoRun: [{ cron: '* * * * *', queue: 'default' }],
    access: { run: ({ req }) => Boolean(req.user) },
  },

  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },

  plugins: [
    mediaStorage(),
    nestedDocsPlugin({
      collections: ['pages'],
      generateLabel: (_, doc) => String(doc.titulo ?? ''),
      generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
    }),
    seoPlugin({
      collections: [
        'pages',
        'programas-reglados',
        'cursos-cortos',
        'tramites',
        'avisos',
        'actualidad',
        'proyectos',
      ],
      uploadsCollection: 'media',
      tabbedUI: false,
      generateTitle: ({ doc }) =>
        `${doc?.titulo ?? doc?.nombre ?? ''} · Escuela de Arte Número Diez`,
    }),
    redirectsPlugin({
      collections: [
        'pages',
        'programas-reglados',
        'cursos-cortos',
        'tramites',
        'avisos',
        'actualidad',
        'publicaciones',
        'proyectos',
        'espacios',
      ],
      overrides: {
        labels: { singular: 'Redirección', plural: 'Redirecciones (308)' },
        admin: { group: '7. Taxonomías y Sistema' },
        access: {
          read: anyone,
          create: roles('editor', 'secretaria', 'jefatura'),
          update: roles('editor', 'secretaria', 'jefatura'),
          delete: roles('editor', 'jefatura'),
        },
      },
    }),
    formBuilderPlugin({
      fields: { payment: false, state: false, country: false },
      redirectRelationships: ['pages'],
      formOverrides: {
        labels: { singular: 'Formulario', plural: 'Formularios' },
        admin: { group: '3. Secretaría y Admisión' },
        access: {
          read: anyone,
          create: roles('editor', 'secretaria'),
          update: roles('editor', 'secretaria'),
          delete: roles('editor', 'secretaria'),
        },
      },
      formSubmissionOverrides: {
        labels: { singular: 'Envío de formulario', plural: 'Envíos de formularios' },
        admin: { group: '3. Secretaría y Admisión' },
        access: {
          create: anyone,
          read: roles('secretaria', 'jefatura'),
          update: () => false,
          delete: isAdmin,
        },
        hooks: { beforeChange: [verifyTurnstile] },
      },
    }),
  ],
})
