import { NextResponse, type NextRequest } from 'next/server'
import { isLocale, type Locale } from '@/lib/i18n'
import {
  getActualidadListData,
  getCalendarioInteractiveData,
  getCMS,
  getCycleDetailData,
  getHorariosInteractiveData,
  getPartnersInteractiveData,
  getProyectosListData,
  getSiteChromeData,
  getTablonListData,
  getTramitesIndexData,
  searchSiteData,
} from '@/lib/frontend-data'

/**
 * Public REST API v1.5 (`/api/v1.5/...`) aligned with Carlos Escobero's IA v1.5 + Backend v2 enhancements:
 *
 * GET endpoints (read-only sanitized public projections, keeping raw Payload collections protected):
 *   - GET /api/v1.5/sitemap
 *   - GET /api/v1.5/estudios
 *   - GET /api/v1.5/estudios/:ciclo
 *   - GET /api/v1.5/tramites
 *   - GET /api/v1.5/tablon
 *   - GET /api/v1.5/actualidad
 *   - GET /api/v1.5/horarios
 *   - GET /api/v1.5/calendario
 *   - GET /api/v1.5/partners
 *   - GET /api/v1.5/proyectos
 *   - GET /api/v1.5/buscar?q=...
 *
 * POST endpoint (moderated public submissions):
 *   - POST /api/v1.5/forms  ({ kind: 'newsletter' | 'empresa' | 'proyecto', ... })
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource = [] } = await params
  const [head, sub] = resource
  const sp = request.nextUrl.searchParams
  const rawLang = sp.get('locale') || sp.get('lang') || 'es'
  const locale: Locale = isLocale(rawLang) ? rawLang : 'es'

  switch (head) {
    case 'sitemap': {
      const chrome = await getSiteChromeData(locale)
      return NextResponse.json({
        version: '1.5',
        locale,
        header: {
          archiveUrl: chrome.header.archiveUrl,
          archiveActivo: chrome.header.archiveActivo,
          inglesActivo: chrome.header.inglesActivo,
          aulaVirtualUrl: chrome.header.aulaVirtualUrl,
          nav: chrome.header.nav,
        },
        familias: chrome.familias.map((f) => ({
          orden: f.orden,
          slug: f.slug,
          nombre: f.nombre,
          tokenColor: f.tokenColor,
          color: f.color,
          url: `/estudios?familia=${f.slug}`,
          ciclos: f.ciclos.map((c) => ({
            slug: c.slug,
            nombre: c.nombre,
            plan: c.plan,
            duracionHoras: c.duracionHoras,
            ectsTotales: c.ectsTotales,
            turnos: c.turnos,
            turnoEtiqueta: c.turnoEtiqueta,
            url: `/estudios/${c.slug}`,
          })),
        })),
        footer: {
          direccion: chrome.footer.direccion,
          telefonos: chrome.footer.telefonos,
          emailContacto: chrome.footer.emailContacto,
          horarioCentro: chrome.footer.horarioCentro,
          columnas: chrome.footer.columnas,
          enlacesPieLegal: chrome.footer.enlacesPieLegal,
        },
      })
    }

    case 'estudios': {
      if (sub) {
        const detail = await getCycleDetailData(sub, locale)
        if (!detail) return NextResponse.json({ error: 'Ciclo no encontrado' }, { status: 404 })
        return NextResponse.json({ version: '1.5', locale, ...detail })
      }
      const chrome = await getSiteChromeData(locale)
      const turno = sp.get('turno')
      const familia = sp.get('familia')
      const filteredFamilias = chrome.familias
        .filter((f) => !familia || f.slug === familia)
        .map((f) => ({
          ...f,
          ciclos: f.ciclos.filter(
            (c) => !turno || (Array.isArray(c.turnos) && c.turnos.includes(turno as never)),
          ),
        }))
      return NextResponse.json({
        version: '1.5',
        locale,
        counts: {
          todos: chrome.ciclos.length,
          manana: chrome.ciclos.filter((c) => c.turnos?.includes('manana')).length,
          tarde: chrome.ciclos.filter((c) => c.turnos?.includes('tarde')).length,
        },
        familias: filteredFamilias,
      })
    }

    case 'tramites': {
      const data = await getTramitesIndexData(locale)
      return NextResponse.json({ version: '1.5', locale, ...data })
    }

    case 'tablon': {
      const data = await getTablonListData(locale, {
        tipo: sp.get('tipo') || undefined,
        curso: sp.get('curso') || undefined,
        familia: sp.get('familia') || undefined,
        page: Number(sp.get('page') || 1),
        limit: Number(sp.get('limit') || 15),
      })
      return NextResponse.json({ version: '1.5', locale, ...data })
    }

    case 'actualidad': {
      const data = await getActualidadListData(locale, {
        tipo: sp.get('tipo') || undefined,
        familia: sp.get('familia') || undefined,
        page: Number(sp.get('page') || 1),
        limit: Number(sp.get('limit') || 12),
      })
      return NextResponse.json({ version: '1.5', locale, ...data })
    }

    case 'horarios': {
      const data = await getHorariosInteractiveData(locale)
      return NextResponse.json({ version: '1.5', locale, ...data })
    }

    case 'calendario': {
      const data = await getCalendarioInteractiveData(locale)
      return NextResponse.json({ version: '1.5', locale, ...data })
    }

    case 'partners': {
      const data = await getPartnersInteractiveData(locale)
      return NextResponse.json({ version: '1.5', locale, ...data })
    }

    case 'proyectos': {
      const data = await getProyectosListData(locale, {
        familia: sp.get('familia') || undefined,
        ciclo: sp.get('ciclo') || undefined,
        page: Number(sp.get('page') || 1),
        limit: Number(sp.get('limit') || 18),
      })
      return NextResponse.json({ version: '1.5', locale, ...data })
    }

    case 'buscar': {
      const groups = await searchSiteData(sp.get('q') || '', locale)
      return NextResponse.json({ version: '1.5', locale, groups })
    }

    default:
      return NextResponse.json(
        {
          version: '1.5',
          endpoints: [
            '/api/v1.5/sitemap',
            '/api/v1.5/estudios',
            '/api/v1.5/estudios/:ciclo',
            '/api/v1.5/tramites',
            '/api/v1.5/tablon',
            '/api/v1.5/actualidad',
            '/api/v1.5/horarios',
            '/api/v1.5/calendario',
            '/api/v1.5/partners',
            '/api/v1.5/proyectos',
            '/api/v1.5/buscar?q=',
            'POST /api/v1.5/forms',
          ],
        },
        { status: head ? 404 : 200 },
      )
  }
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ resource: string[] }> },
) {
  const { resource = [] } = await params
  if (resource[0] !== 'forms') {
    return NextResponse.json({ error: 'Ruta no soportada' }, { status: 404 })
  }

  try {
    const body = (await request.json()) as Record<string, unknown>
    const kind = String(body.kind || '')
    const payload = await getCMS()

    if (kind === 'newsletter') {
      const email = String(body.email || '').trim().toLowerCase()
      if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ error: 'Introduce un correo electrónico válido.' }, { status: 400 })
      }
      const existing = await payload.find({
        collection: 'suscriptores',
        where: { email: { equals: email } },
        limit: 1,
      })
      if (!existing.docs.length) {
        await payload.create({
          collection: 'suscriptores',
          data: {
            email,
            nombre: body.nombre ? String(body.nombre).slice(0, 120) : undefined,
            consentimiento: true,
            estado: 'pendiente',
          },
          context: { disableRevalidate: true },
        })
      }
      return NextResponse.json({
        ok: true,
        message: 'Suscripción registrada correctamente.',
      })
    }

    if (kind === 'empresa') {
      const tituloPuesto = String(body.tituloPuesto || '').trim()
      const empresa = String(body.empresa || '').trim()
      const contactoNombre = String(body.contactoNombre || '').trim()
      const contactoEmail = String(body.contactoEmail || '').trim()
      const descripcion = String(body.descripcion || '').trim()
      const consentimiento = Boolean(body.consentimiento)

      if (!tituloPuesto || !empresa || !contactoNombre || !contactoEmail || !descripcion) {
        return NextResponse.json(
          { error: 'Completa todos los campos obligatorios de la oferta.' },
          { status: 400 },
        )
      }
      if (!consentimiento) {
        return NextResponse.json(
          { error: 'Debes aceptar la política de privacidad.' },
          { status: 400 },
        )
      }

      const tipoOferta =
        body.tipoOferta === 'convenio-fct' || body.tipoOferta === 'extracurricular'
          ? body.tipoOferta
          : 'empleo'

      await payload.create({
        collection: 'ofertas-bolsa',
        data: {
          tituloPuesto,
          tipoOferta,
          empresa,
          webEmpresa: body.webEmpresa ? String(body.webEmpresa) : undefined,
          cif: body.cif ? String(body.cif) : undefined,
          contactoNombre,
          contactoEmail,
          contactoTelefono: body.contactoTelefono ? String(body.contactoTelefono) : undefined,
          descripcion,
          consentimiento: true,
          estadoModeracion: 'pendiente',
        },
        context: { disableRevalidate: true },
      })

      return NextResponse.json({
        ok: true,
        message:
          'Propuesta recibida en Secretaría y Coordinación de Prácticas. La revisaremos antes de su difusión.',
      })
    }

    if (kind === 'proyecto') {
      const titulo = String(body.titulo || '').trim()
      const programaId = Number(body.programaId)
      const creditosTexto = String(body.creditosTexto || '').trim()
      const resumen = String(body.resumen || '').trim()
      const consentimiento = Boolean(body.consentimientoRegistrado)

      if (!titulo || !programaId || !creditosTexto || !resumen) {
        return NextResponse.json(
          { error: 'Indica título, ciclo, autoría y resumen del proyecto.' },
          { status: 400 },
        )
      }
      if (!consentimiento) {
        return NextResponse.json(
          { error: 'Es obligatorio confirmar el consentimiento de difusión de imágenes.' },
          { status: 400 },
        )
      }

      const slug = `${titulo
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, 60)}-${Date.now().toString(36)}`

      await payload.create({
        collection: 'proyectos',
        draft: true,
        data: {
          titulo,
          slug,
          tipoProyecto: body.tipoProyecto === 'proyecto-integrado' ? 'proyecto-integrado' : 'pfc',
          programa: programaId,
          creditosTexto,
          fotografo: body.fotografo ? String(body.fotografo) : undefined,
          autores: [{ nombre: creditosTexto, portfolioUrl: body.portfolioUrl ? String(body.portfolioUrl) : undefined }],
          resumen,
          origenEnvio: 'formulario-estudiantes',
          consentimientoRegistrado: true,
          _status: 'draft',
        },
        context: { disableRevalidate: true },
      })

      return NextResponse.json({
        ok: true,
        message: 'Proyecto enviado como borrador para revisión del departamento.',
      })
    }

    return NextResponse.json({ error: 'Tipo de formulario desconocido.' }, { status: 400 })
  } catch (err) {
    return NextResponse.json(
      { error: (err as Error).message || 'Error procesando la solicitud.' },
      { status: 500 },
    )
  }
}
