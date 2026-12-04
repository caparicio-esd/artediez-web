import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { Banner, Breadcrumbs, Byline, PostTile, RichText } from '@/components/site/parts'
import { getPostBySlug, getRedirect, getRelatedPosts } from '@/lib/queries'
import { localePath } from '@/lib/i18n'
import { getLocale } from '@/lib/request'

export const dynamicParams = true
export async function generateStaticParams() {
  return [] // rendered on first visit, then cached
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = await getPostBySlug((await params).slug)
  return post ? { title: post.titulo, description: post.extracto ?? undefined } : {}
}

export default async function PostPage({ params }: Props) {
  const { slug } = await params
  const post = await getPostBySlug(slug)
  if (!post) {
    // Old URL of a post whose slug changed in the migration (kept in Redirecciones).
    const from = localePath(`/blog/${slug}`, await getLocale())
    const to = await getRedirect(from)
    if (to && to !== from) permanentRedirect(to)
    notFound()
  }
  const related = await getRelatedPosts(post.id, 6)

  const categorias = (post.categorias ?? []).filter((c) => typeof c === 'object')

  return (
    <>
      <Banner image={post.imagenDestacada} seed={post.id} />
      <Breadcrumbs items={[...categorias.map((c) => ({ label: c.nombre })), { label: post.titulo }]} />

      <div className="row two-col">
        <aside className="two-col__side" />
        <article className="two-col__main">
          <header>
            <h1 className="entry-title">{post.titulo}</h1>
            <Byline post={post} />
          </header>
          <RichText data={post.contenido} />
        </article>
      </div>

      {related.length > 0 && (
        <section className="row related">
          <hr />
          <div className="grid-3">
            {related.map((p) => (
              <PostTile key={p.id} post={p} />
            ))}
          </div>
        </section>
      )}
    </>
  )
}
