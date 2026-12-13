import { readFile } from 'node:fs/promises'
import path from 'node:path'
import config from '@payload-config'
import { getPayload } from 'payload'

function renderRgpd410Html(titulo: string, caducaIso: string): string {
  const fechaFin = new Date(caducaIso).toLocaleDateString('es-ES', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
  const safeTitle = titulo.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  return `<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow, noarchive">
<title>Plazo de exposición finalizado · Artediez</title>
<style>
  @font-face { font-family: 'Space Grotesk'; src: url('/fonts/SpaceGrotesk-latin.woff2') format('woff2'); font-weight: 300 700; font-display: swap; }
  :root { --ink:#0a0a0a; --paper:#fafafa; --tint:#efefec; --accent:#ff9f8a; --muted:#666666; --line:rgba(10,10,10,.16); }
  * { box-sizing: border-box; border-radius: 0; margin: 0; }
  body { background: var(--paper); color: var(--ink); font: 400 16px/1.4 'Space Grotesk', -apple-system, sans-serif; min-height: 100svh; display: flex; flex-direction: column; justify-content: space-between; padding: 24px; }
  .top { display: flex; justify-content: space-between; align-items: center; padding-bottom: 16px; border-bottom: 1px solid var(--ink); font-size: 12px; letter-spacing: .08em; text-transform: uppercase; }
  .top a { color: inherit; text-decoration: none; border: 1px solid var(--ink); padding: 8px 14px; }
  .top a:hover { background: var(--ink); color: var(--paper); }
  main { max-width: 920px; margin: 64px 0; }
  .tag { display: inline-block; background: var(--accent); padding: 4px 10px; font-size: 12px; font-weight: 500; letter-spacing: .08em; text-transform: uppercase; margin-bottom: 24px; }
  h1 { font-size: clamp(40px, 6vw, 88px); line-height: .96; font-weight: 300; letter-spacing: -.04em; margin-bottom: 28px; }
  .lead { font-size: clamp(20px, 2.2vw, 28px); line-height: 1.25; max-width: 44ch; margin-bottom: 40px; }
  dl { border-top: 1px solid var(--ink); }
  dl > div { display: grid; grid-template-columns: 200px 1fr; gap: 16px; padding: 14px 0; border-bottom: 1px solid var(--line); }
  dt { font-size: 12px; letter-spacing: .08em; text-transform: uppercase; color: var(--muted); }
  dd { font-weight: 500; }
  .actions { display: flex; flex-wrap: wrap; gap: 12px; margin-top: 36px; }
  .btn { display: inline-flex; align-items: center; height: 48px; padding: 0 22px; border: 1px solid var(--ink); color: var(--ink); text-decoration: none; font-size: 14px; font-weight: 500; }
  .btn-ink { background: var(--ink); color: #fff; }
  .btn-ink:hover { background: var(--accent); color: var(--ink); border-color: var(--accent); }
  footer { border-top: 1px solid var(--ink); padding-top: 14px; font-size: 12px; letter-spacing: .06em; text-transform: uppercase; color: var(--muted); display: flex; justify-content: space-between; gap: 16px; flex-wrap: wrap; }
  @media (max-width: 640px) { dl > div { grid-template-columns: 1fr; gap: 4px; } }
</style>
</head>
<body>
  <header class="top">
    <span>Escuela de Arte nº 10 · Artediez</span>
    <a href="/tablon">Volver al Tablón</a>
  </header>
  <main>
    <span class="tag">410 · Exposición pública finalizada (RGPD)</span>
    <h1>Plazo de consulta finalizado</h1>
    <p class="lead">Este documento contenía datos personales de exposición temporal en tablón oficial y se ha retirado automáticamente conforme a la normativa de protección de datos (DA 7.ª LOPDGDD).</p>
    <dl>
      <div><dt>Documento</dt><dd>${safeTitle}</dd></div>
      <div><dt>Fin de exposición</dt><dd>${fechaFin}</dd></div>
      <div><dt>Consulta individual</dt><dd>Secretaría de la escuela · escuela@artediez.es · 915 512 645</dd></div>
      <div><dt>Horario</dt><dd>Lunes a viernes, de 08:15 a 21:15 h · Av. de la Ciudad de Barcelona, 25</dd></div>
    </dl>
    <div class="actions">
      <a class="btn btn-ink" href="/acceso-y-tramites">Ir a Acceso y trámites</a>
      <a class="btn" href="mailto:escuela@artediez.es">Escribir a Secretaría</a>
    </div>
  </main>
  <footer>
    <span>Escuela de Arte nº 10 · Comunidad de Madrid</span>
    <span>Modo Tablón RGPD · noindex</span>
  </footer>
</body>
</html>`
}

/**
 * Canonical permanent document alias endpoint:
 *   GET /documentos/vigente/<codigoPermanente>
 *
 * Resolves the latest active (`esVigente = true`) PDF in `documentos` matching `codigoPermanente`
 * (e.g. `pec`, `pga`, `rri-convivencia`, `imp-09`, `bocm-grafica-impresa`).
 * Enforces RGPD Bulletin Board rules (`esTablonRgpd` + `caducaPublicacionAt` + `X-Robots-Tag`).
 */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ codigo: string }> },
) {
  const { codigo } = await params
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: request.headers })

  const { docs } = await payload.find({
    collection: 'documentos',
    where: {
      and: [
        { codigoPermanente: { equals: codigo } },
        { esVigente: { equals: true } },
      ],
    },
    sort: '-updatedAt',
    limit: 1,
    depth: 0,
  })

  const doc = docs[0]
  if (!doc || !doc.filename) {
    return new Response('Documento vigente no encontrado.', { status: 404 })
  }

  if (doc.esTablonRgpd && doc.caducaPublicacionAt && !user) {
    if (new Date(doc.caducaPublicacionAt).getTime() < Date.now()) {
      const wantsHtml = (request.headers.get('accept') || '').includes('text/html')
      if (wantsHtml) {
        return new Response(renderRgpd410Html(doc.titulo, doc.caducaPublicacionAt), {
          status: 410,
          headers: {
            'Content-Type': 'text/html; charset=utf-8',
            'X-Robots-Tag': 'noindex, nofollow, noarchive',
            'Cache-Control': 'private, no-store',
          },
        })
      }
      return new Response(
        'Plazo de exposición pública finalizado conforme a la normativa de protección de datos. Consulte en Secretaría.',
        {
          status: 410,
          headers: { 'X-Robots-Tag': 'noindex, nofollow, noarchive' },
        },
      )
    }
  }

  const localFile = path.resolve('uploads/documentos', doc.filename)
  try {
    const bytes = await readFile(localFile)
    const headers = new Headers({
      'Content-Type': doc.mimeType || 'application/pdf',
      'Content-Disposition': `inline; filename="${encodeURIComponent(doc.filename)}"`,
    })
    if (doc.esTablonRgpd) {
      headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive')
      headers.set('Cache-Control', 'private, no-store')
    }
    return new Response(bytes, { status: 200, headers })
  } catch {
    if (doc.url) {
      return Response.redirect(new URL(doc.url, request.url), 302)
    }
    return new Response('Archivo no disponible en almacenamiento local.', { status: 404 })
  }
}
