import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { Breadcrumbs, PostTile } from '@/components/site/parts'
import { Pagination } from '@/components/site/Pagination'
import { getCategoriaBySlug, getPostsPage } from '@/lib/queries'
import { getDict } from '@/lib/request'

// Reads searchParams (pagination, filters, query): rendered per request, also when the build skips prerendering.
export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ page?: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const cat = await getCategoriaBySlug((await params).slug)
  return cat ? { title: cat.nombre } : {}
}

/** Category archive (every post, from any blog). */
export default async function CategoriaPage({ params, searchParams }: Props) {
  const { slug } = await params
  const cat = await getCategoriaBySlug(slug)
  if (!cat) notFound()
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const res = await getPostsPage({ categorias: { in: [cat.id] } }, page, 12)
  const d = await getDict()

  return (
    <>
      <Breadcrumbs items={[{ label: d.news, href: '/blog' }, { label: cat.nombre }]} />
      <section className="band band--flush">
        <div className="row">
          <h1 className="band__title">{cat.nombre}</h1>
          {res.docs.length === 0 && <p className="row-pad muted">{d.noPostsInCategory}</p>}
          <div className="grid-3">
            {res.docs.map((p) => (
              <PostTile key={p.id} post={p} />
            ))}
          </div>
          <div className="row-pad">
            <Pagination
              page={res.page ?? 1}
              totalPages={res.totalPages}
              href={(n) => (n === 1 ? `/blog/category/${slug}` : `/blog/category/${slug}?page=${n}`)}
            />
          </div>
        </div>
      </section>
    </>
  )
}
