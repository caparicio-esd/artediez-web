import { postgresAdapter } from '@payloadcms/db-postgres'
import { formBuilderPlugin } from '@payloadcms/plugin-form-builder'
import { nestedDocsPlugin } from '@payloadcms/plugin-nested-docs'
import { redirectsPlugin } from '@payloadcms/plugin-redirects'
import { seoPlugin } from '@payloadcms/plugin-seo'
import { EXPERIMENTAL_TableFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { es } from '@payloadcms/translations/languages/es'
import { en } from '@payloadcms/translations/languages/en'
import path from 'path'
import { buildConfig } from 'payload'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { anyone, isAdmin, roles } from './access'
import { Users } from './collections/Users'
import { Candidaturas, Documentos, Media, Suscriptores } from './collections/uploads'
import { Areas, Blogs, Categorias, CursosAcademicos } from './collections/taxonomias'
import { Ciclos, Pages, Partners, Posts, Proyectos, Tramites } from './collections/contenido'
import { Ajustes, Footer, Header, Portada } from './globals'
import { withLabels } from './fields/admin'
import { verifyTurnstile } from './hooks/turnstile'
import { mediaStorage } from './lib/storage'
import { PREVIEW_COLLECTIONS, PREVIEW_GLOBALS, previewUrl } from './lib/previewUrl'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const serverURL = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
/**
 * Origins Payload accepts for CORS and CSRF. When a cookie-authenticated request (save, log out…)
 * comes from an origin not listed here, Payload ignores the cookie: logout answers "No User" and the
 * session stays alive. Locally the port changes often (3000, 3001, `next start -p …`), so when the
 * server URL is localhost the usual dev ports are accepted as well.
 */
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

export default buildConfig({
  serverURL,
  secret: process.env.PAYLOAD_SECRET || '',
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · Artediez CMS' },
    // date-fns format for every date in the admin (lists, document header): "4 dic 2026, 11:06"
    dateFormat: 'd MMM yyyy, HH:mm',
    components: {
      beforeDashboard: ['/components/admin/Dashboard#Dashboard'],
      providers: ['/components/admin/Fonts#Fonts'],
      graphics: {
        Logo: '/components/admin/Brand#Logo',
        Icon: '/components/admin/Brand#Icon',
      },
      // Account menu and "log out" at the top right, where people look for them; drops the bare icon at the foot of the nav.
      beforeNavLinks: ['/components/admin/SidebarHead#SidebarHead'],
      actions: ['/components/admin/AccountMenu#AccountMenu'],
      logout: { Button: '/components/admin/AccountMenu#NoNavLogout' },
    },
    importMap: { baseDir: path.resolve(dirname) },
    // Live Preview: the public page in an iframe beside the editor, refreshed on every autosave.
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
        { label: 'Móvil', name: 'mobile', width: 375, height: 667 },
        { label: 'Tableta', name: 'tablet', width: 768, height: 1024 },
        { label: 'Escritorio', name: 'desktop', width: 1440, height: 900 },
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
    // Content (the ones with a public page also get the admin's "Preview" button; see withPreview)
    Pages,
    Posts,
    Partners,
    // Course catalogue
    Ciclos,
    Proyectos,
    // Registrar's office
    Tramites,
    // Taxonomies
    Areas,
    Categorias,
    Blogs,
    CursosAcademicos,
    // Media
    Media,
    Documentos,
    // Forms
    Candidaturas,
    Suscriptores,
    // System
    Users,
  ].map(withLabels),
  // Globals keep their own labels: copying their shared link fields changed how Payload localizes them.
  globals: [Portada, Header, Footer, Ajustes],

  // Tables: the imported content (calendars, hours, deadlines) relies on them.
  editor: lexicalEditor({
    features: ({ defaultFeatures }) => [...defaultFeatures, EXPERIMENTAL_TableFeature()],
  }),
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // In development the schema is pushed automatically. In production (deploy/) the server applies
    // pending migrations from src/migrations on start; opt-in so a local `pnpm start` against the
    // dev database (pushed, not migrated) never runs them.
    prodMigrations: process.env.PAYLOAD_MIGRATE_ON_START === 'true' ? migrations : undefined,
  }),
  sharp,
  upload: { limits: { fileSize: 10_000_000 } }, // 10 MB

  // API security
  cors: allowedOrigins,
  csrf: allowedOrigins,
  maxDepth: 5,
  graphQL: {
    maxComplexity: 300,
    disablePlaygroundInProduction: true,
    disableIntrospectionInProduction: true,
  },

  // Jobs (scheduled publishing). In dev they run inside the Next process.
  jobs: {
    autoRun: [{ cron: '* * * * *', queue: 'default' }],
    access: { run: ({ req }) => Boolean(req.user) },
  },

  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },

  plugins: [
    // uploads on disk or in an S3/R2 bucket, by MEDIA_STORAGE (src/lib/storage.ts)
    mediaStorage(),
    nestedDocsPlugin({
      collections: ['pages'],
      generateLabel: (_, doc) => String(doc.titulo ?? ''),
      generateURL: (docs) => docs.reduce((url, doc) => `${url}/${doc.slug}`, ''),
    }),
    seoPlugin({
      collections: ['pages', 'posts', 'ciclos', 'tramites'],
      uploadsCollection: 'media',
      tabbedUI: false,
      generateTitle: ({ doc }) =>
        `${doc?.titulo ?? doc?.nombre ?? ''} · Escuela de Arte Número Diez`,
    }),
    redirectsPlugin({
      collections: ['pages', 'posts', 'ciclos', 'tramites'],
      overrides: {
        labels: { singular: 'Redirección', plural: 'Redirecciones' },
        admin: { group: 'Sistema' },
        access: {
          read: anyone,
          create: roles('editor'),
          update: roles('editor'),
          delete: roles('editor'),
        },
      },
    }),
    formBuilderPlugin({
      fields: { payment: false, state: false, country: false },
      redirectRelationships: ['pages'],
      formOverrides: {
        labels: { singular: 'Formulario', plural: 'Formularios' },
        admin: { group: 'Formularios' },
        access: {
          read: anyone,
          create: roles('editor'),
          update: roles('editor'),
          delete: roles('editor'),
        },
      },
      formSubmissionOverrides: {
        labels: { singular: 'Envío', plural: 'Envíos de formularios' },
        admin: { group: 'Formularios' },
        access: {
          create: anyone,
          read: roles('secretaria'),
          update: () => false,
          delete: isAdmin,
        },
        hooks: { beforeChange: [verifyTurnstile] },
      },
    }),
  ],
})
