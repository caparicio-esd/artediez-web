import Link from 'next/link'
import { notFound, permanentRedirect } from 'next/navigation'
import type { Blog, Documento, Page, Tramite } from '@/payload-types'
import { getBlogPost, getChildPages, getPostsPage } from '@/lib/queries'
import { fechaCorta, imgSrc, postUrl, relUrl } from '@/lib/urls'
import { CATEGORIAS_TRAMITE, RenderBlocks } from './Blocks'
import { BlogChrome, SiteChrome } from './Chrome'
import { Pagination } from './Pagination'
import { Banner, Breadcrumbs, Byline, RichText } from './parts'

/* ------------------------------------------------------------------ generic page (nested docs) */

/** Breadcrumbs for /home/… (a technical container in the current WordPress) are hidden. */
const visibles = (page: Pick<Page, 'breadcrumbs'>) => (page.breadcrumbs ?? []).filter((b) => b.url !== '/home')

export async function PageView({ page }: { page: Page }) {
  const crumbs = visibles(page)
  const hero = page.layout?.find((b) => b.blockType === 'hero')
  // Side submenu: the section's children (first visible level), as in the current theme
  const rootId = crumbs[0]?.doc ? (typeof crumbs[0].doc === 'object' ? crumbs[0].doc.id : crumbs[0].doc) : page.id
  const seccion = await getChildPages(rootId)

  return (
    <SiteChrome>
      <Banner image={hero && 'imagen' in hero ? hero.imagen : undefined} seed={page.id} />
      <Breadcrumbs
        items={crumbs.map((c, i) => ({ label: c.label ?? '', href: i < crumbs.length - 1 ? (c.url ?? undefined) : undefined }))}
      />
      <div className="row two-col">
        <aside className="two-col__side">
          {seccion.length > 0 && (
            <nav className="sub-nav" aria-label="Sección">
              <p className="sub-nav__title">
                <Link href={crumbs[0]?.url ?? '#'}>{crumbs[0]?.label}</Link>
              </p>
              <ul>
                {seccion.map((s) => {
                  const url = s.breadcrumbs?.at(-1)?.url ?? '#'
                  const active = page.breadcrumbs?.some((b) => b.url === url)
                  return (
                    <li key={s.id} className={active ? 'is-active' : undefined}>
                      <Link href={url}>{s.titulo}</Link>
                    </li>
                  )
                })}
              </ul>
            </nav>
          )}
        </aside>
        <article className="two-col__main">
          <h1 className="entry-title">{hero && 'titulo' in hero ? hero.titulo : page.titulo}</h1>
          <div className="entry-content">
            <RenderBlocks blocks={page.layout} />
          </div>
        </article>
      </div>
    </SiteChrome>
  )
}

/* ------------------------------------------------------------------ registrar's office procedure */

const SECRETARIA = '/la-escuela-de-arte-numero-diez/secretaria'

/** True while today falls inside a deadline window (the end date counts as a whole day). */
const isOpen = (inicio: string, fin: string, now = Date.now()) =>
  new Date(inicio).getTime() <= now && now <= new Date(fin).getTime() + 86_399_999

export function TramiteView({ tramite }: { tramite: Tramite }) {
  const formularios = (tramite.formularios ?? []).filter((f): f is Documento => typeof f === 'object')
  return (
    <SiteChrome>
      <Banner seed={tramite.id} />
      <Breadcrumbs
        items={[
          { label: 'Escuela', href: '/la-escuela-de-arte-numero-diez' },
          { label: 'Secretaría', href: SECRETARIA },
          { label: tramite.titulo },
        ]}
      />
      <div className="row two-col">
        <aside className="two-col__side">
          <nav className="sub-nav" aria-label="Secretaría">
            <p className="sub-nav__title">
              <Link href={SECRETARIA}>Secretaría</Link>
            </p>
            <p className="muted">{CATEGORIAS_TRAMITE[tramite.categoria]}</p>
          </nav>
        </aside>
        <article className="two-col__main">
          <h1 className="entry-title">{tramite.titulo}</h1>
          <div className="entry-content">
            {tramite.resumen && <p className="lead">{tramite.resumen}</p>}
            {tramite.destinatarios && (
              <p>
                <strong>¿Quién puede solicitarlo?</strong> {tramite.destinatarios}
              </p>
            )}

            {!!tramite.plazos?.length && (
              <>
                <h2>Plazos</h2>
                <table className="horas plazos">
                  <tbody>
                    {tramite.plazos.map((p) => {
                      const abierto = isOpen(p.inicio, p.fin)
                      return (
                        <tr key={p.id}>
                          <td>{p.descripcion}</td>
                          <td>
                            {fechaCorta(p.inicio)} – {fechaCorta(p.fin)}
                          </td>
                          <td>
                            <span className={`estado ${abierto ? 'estado--abierto' : ''}`}>{abierto ? 'Abierto' : 'Cerrado'}</span>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </>
            )}

            {tramite.requisitos && (
              <>
                <h2>Requisitos</h2>
                <RichText data={tramite.requisitos} className="" />
              </>
            )}
            {tramite.procedimiento && (
              <>
                <h2>Cómo se solicita</h2>
                <RichText data={tramite.procedimiento} className="" />
              </>
            )}

            {formularios.length > 0 && (
              <>
                <h2>Impresos</h2>
                <ul className="doc-list">
                  {formularios.map((d) => (
                    <li key={d.id}>
                      <a href={relUrl(d.url)} target="_blank" rel="noreferrer">
                        {d.titulo}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {tramite.enlaceExterno && (
              <p>
                <a className="button" href={tramite.enlaceExterno} target="_blank" rel="noreferrer">
                  Ir a la tramitación online ↗
                </a>
              </p>
            )}
          </div>
        </article>
      </div>
    </SiteChrome>
  )
}

/* ------------------------------------------------------------------ area blogs */

export async function BlogIndexView({ blog, page }: { blog: Blog; page: number }) {
  const res = await getPostsPage({ blog: { equals: blog.id } }, page, 8)
  if (page > 1 && res.docs.length === 0) notFound()
  return (
    <BlogChrome blog={blog}>
      {res.docs.length === 0 && <p className="muted">Todavía no hay entradas.</p>}
      {res.docs.map((post) => {
        const img = imgSrc(post.imagenDestacada, 'card')
        return (
          <article key={post.id} className="blog-entry">
            <h2 className="entry-title">
              <Link href={postUrl(post)}>{post.titulo}</Link>
            </h2>
            <Byline post={post} />
            {img && (
              <Link href={postUrl(post)} tabIndex={-1} aria-hidden>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={img} alt="" loading="lazy" className="blog-entry__img" />
              </Link>
            )}
            {post.extracto && (
              <p>
                {post.extracto} <Link href={postUrl(post)}>Seguir leyendo →</Link>
              </p>
            )}
          </article>
        )
      })}
      <Pagination page={res.page ?? 1} totalPages={res.totalPages} href={(n) => (n === 1 ? `/${blog.ruta}` : `/${blog.ruta}/page/${n}`)} />
    </BlogChrome>
  )
}

export async function BlogPostView({ ruta, slug, requested }: { ruta: string; slug: string; requested: string }) {
  const post = await getBlogPost(ruta, slug)
  if (!post) notFound()
  const canonical = postUrl(post)
  if (canonical !== requested) permanentRedirect(canonical)

  return (
    <BlogChrome blog={post.blog as Blog}>
      <article>
        <h1 className="entry-title">{post.titulo}</h1>
        <Byline post={post} />
        <RichText data={post.contenido} />
      </article>
    </BlogChrome>
  )
}
