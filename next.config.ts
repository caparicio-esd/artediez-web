import { withPayload } from '@payloadcms/next/withPayload'
import type { NextConfig } from 'next'
import path from 'path'
import { fileURLToPath } from 'url'

const __filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(__filename)

/**
 * Files of the old WordPress site that were not imported keep their path in the content
 * (/wp-content/uploads/…, /<blog>/wp-content/uploads/…) and are sent to LEGACY_FILES_URL.
 * Empty = no redirect (those links 404). Read at build time.
 */
const legacyFiles = (process.env.LEGACY_FILES_URL ?? 'https://artediez.es').replace(/\/+$/, '')

const nextConfig: NextConfig = {
  output: 'standalone',
  async redirects() {
    if (!legacyFiles) return []
    return [
      { source: '/wp-content/uploads/:path*', destination: `${legacyFiles}/wp-content/uploads/:path*`, permanent: false },
      { source: '/:blog/wp-content/uploads/:path*', destination: `${legacyFiles}/:blog/wp-content/uploads/:path*`, permanent: false },
    ]
  },
  images: {
    localPatterns: [
      {
        pathname: '/api/media/file/**',
      },
    ],
  },
  webpack: (webpackConfig) => {
    webpackConfig.resolve.extensionAlias = {
      '.cjs': ['.cts', '.cjs'],
      '.js': ['.ts', '.tsx', '.js', '.jsx'],
      '.mjs': ['.mts', '.mjs'],
    }

    return webpackConfig
  },
  turbopack: {
    root: path.resolve(dirname),
  },
}

export default withPayload(nextConfig, { devBundleServerPackages: false })
