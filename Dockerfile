# Production image (Next.js standalone output + Payload). Built by deploy/docker-compose.yml;
# see deploy/README.md. The build needs no database: pages render on their first visit.

FROM node:22.23.5-alpine AS base
RUN apk add --no-cache libc6-compat
ENV NEXT_TELEMETRY_DISABLED=1
# pnpm 10 (package.json engines); corepack would otherwise fetch the newest major.
RUN corepack enable && corepack prepare pnpm@10 --activate

# ---------------------------------------------------------------- dependencies
FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
RUN pnpm install --frozen-lockfile

# ---------------------------------------------------------------- build
FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .

# Inlined at build time: the public URL (client code) and the redirect target of old WordPress files.
ARG NEXT_PUBLIC_SERVER_URL=http://localhost:3000
ARG LEGACY_FILES_URL=https://artediez.es
ENV NEXT_PUBLIC_SERVER_URL=$NEXT_PUBLIC_SERVER_URL \
    LEGACY_FILES_URL=$LEGACY_FILES_URL \
    SKIP_PRERENDER=true \
    PAYLOAD_SECRET=build-only \
    DATABASE_URL=postgres://build:build@127.0.0.1:1/build

RUN pnpm run build && mkdir -p public

# ---------------------------------------------------------------- runtime
FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production \
    PORT=3000 \
    HOSTNAME=0.0.0.0

RUN addgroup --system --gid 1001 nodejs && adduser --system --uid 1001 nextjs

COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static

# Uploads (MEDIA_STORAGE=local) live in a volume mounted here; the folders exist so the volume
# is created owned by the app user.
RUN mkdir -p uploads/media uploads/documentos uploads/candidaturas .next/cache \
  && chown -R nextjs:nodejs uploads .next/cache

USER nextjs
EXPOSE 3000
CMD ["node", "server.js"]
