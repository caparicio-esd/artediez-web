import { type JSXConvertersFunction, RichText as LexicalRichText } from '@payloadcms/richtext-lexical/react'
import type { SerializedEditorState } from '@payloadcms/richtext-lexical/lexical'
import { Link } from '@/components/site/Link'
import type { Categoria, Media, Post } from '@/payload-types'
import { getGlobal } from '@/lib/queries'
import { getDict, getLocale } from '@/lib/request'
import { colorFor, fechaCorta, imgSrc, postUrl, relUrl } from '@/lib/urls'
import { localePath } from '@/lib/i18n'

/* ------------------------------------------------------------------ banner */

/** Image strip under the header. Uses the page's own image or one of the home page header images. */
export async function Banner({ image, seed = 0 }: { image?: unknown; seed?: number }) {
  let src = imgSrc(image, 'hero')
  if (!src) {
    const portada = await getGlobal('portada', 1)
    const pool = (portada.cabeceras ?? []).filter((m) => typeof m === 'object')
    if (pool.length) src = imgSrc(pool[seed % pool.length], 'hero')
  }
  if (!src) return null
  return (
    <div className="banner">
      {/* loading="lazy" stops React from preloading the banners of routes Next prefetches
          ("preloaded but not used" warnings). It sits at the very top, so the browser
          still fetches it as soon as it lays out the page. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" decoding="async" fetchPriority="high" />
    </div>
  )
}

/* ------------------------------------------------------------------ breadcrumbs */

export async function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  const d = await getDict()
  return (
    <nav className="row breadcrumbs" aria-label={d.breadcrumbs}>
      <Link href="/">{d.home}</Link>
      {items.map((it, i) => (
        <span key={i}>
          {' / '}
          {it.href ? <Link href={it.href}>{it.label}</Link> : <span aria-current="page">{it.label}</span>}
        </span>
      ))}
    </nav>
  )
}

/* ------------------------------------------------------------------ news card */

const cats = (p: Post) => (p.categorias ?? []).filter((c): c is Categoria => typeof c === 'object')

/** Colour (or image) card with the title highlighted in black and the categories below. */
export function PostTile({ post }: { post: Post }) {
  const href = postUrl(post)
  const img = imgSrc(post.imagenDestacada, 'card')
  return (
    <article className="tile">
      <Link
        href={href}
        className="tile__bg"
        style={img ? { backgroundImage: `url(${img})` } : { backgroundColor: colorFor(post.id, post.color) }}
        aria-hidden
        tabIndex={-1}
      />
      <h2 className="tile__title">
        <Link href={href}>{post.titulo}</Link>
      </h2>
      {cats(post).length > 0 && (
        <div className="chips">
          {cats(post).map((c) => (
            <span key={c.id} className="chip">
              {c.nombre}
            </span>
          ))}
        </div>
      )}
    </article>
  )
}

/** Blogs-section card: blog name, image with orange title, and excerpt. */
export async function BlogCard({ post }: { post: Post }) {
  const d = await getDict()
  const href = postUrl(post)
  const blog = typeof post.blog === 'object' ? post.blog : null
  const img = imgSrc(post.imagenDestacada, 'card')
  return (
    <article className="blog-card">
      {blog && (
        <p className="blog-card__blog">
          <Link href={blog.ruta ? `/${blog.ruta}` : '/blog'}>{d.blogOf(blog.nombre)}</Link>
        </p>
      )}
      <header className="blog-card__head">
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt="" loading="lazy" width={768} height={512} />
        )}
        <h3 className="blog-card__title">
          <Link href={href}>{post.titulo}</Link>
        </h3>
      </header>
      {post.extracto && (
        <p className="blog-card__excerpt">
          {post.extracto} <Link href={href}>[…]</Link>
        </p>
      )}
    </article>
  )
}

/* ------------------------------------------------------------------ rich text */

/**
 * CMS rich text. Images use relative URLs (any host/port) at a web size; internal links get the
 * locale prefix on the English site; external links open in a new tab.
 */
export async function RichText({ data, className = 'entry-content' }: { data?: unknown; className?: string }) {
  if (!data || typeof data !== 'object') return null
  const locale = await getLocale()
  const converters: JSXConvertersFunction = ({ defaultConverters }) => ({
    ...defaultConverters,
    upload: ({ node }) => {
      const doc = (node as { value?: unknown }).value as Media | undefined
      if (!doc || typeof doc !== 'object') return null
      if (!doc.mimeType?.startsWith('image')) {
        return <a href={relUrl(doc.url)}>{doc.filename}</a>
      }
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          className="rt-img"
          src={imgSrc(doc, 'hero') ?? relUrl(doc.url)}
          alt={doc.alt ?? ''}
          width={doc.width ?? undefined}
          height={doc.height ?? undefined}
          loading="lazy"
          decoding="async"
        />
      )
    },
    link: ({ node, nodesToJSX }) => {
      const f = node.fields
      const url = f.url ?? '#'
      const external = /^https?:/.test(url)
      return (
        <a href={external ? url : localePath(url, locale)} {...(external || f.newTab ? { target: '_blank', rel: 'noreferrer' } : {})}>
          {nodesToJSX({ nodes: node.children })}
        </a>
      )
    },
  })
  return <LexicalRichText data={data as SerializedEditorState} className={className} converters={converters} />
}

export async function Byline({ post }: { post: Post }) {
  const d = await getDict()
  const autor = typeof post.autor === 'object' && post.autor ? (post.autor.nombre ?? '') : ''
  const quien = post.firma || autor
  return (
    <p className="byline">
      {quien && (
        <>
          {d.writtenBy} <strong>{quien}</strong>{' '}
        </>
      )}
      {d.on} <time dateTime={post.publishedAt ?? post.createdAt}>{fechaCorta(post.publishedAt ?? post.createdAt)}</time>
    </p>
  )
}
