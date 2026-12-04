import { Breadcrumbs, PostTile } from '@/components/site/parts'
import { Pagination } from '@/components/site/Pagination'
import { generalBlogWhere, getPostsPage } from '@/lib/queries'

export const metadata = { title: 'Noticias' }

export default async function BlogIndex({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const page = Math.max(1, Number((await searchParams).page) || 1)
  const res = await getPostsPage(generalBlogWhere, page, 12)

  return (
    <>
      <Breadcrumbs items={[{ label: 'Noticias' }]} />
      <section className="band band--flush">
        <div className="row">
          <h1 className="band__title">Noticias</h1>
          <div className="grid-3">
            {res.docs.map((p) => (
              <PostTile key={p.id} post={p} />
            ))}
          </div>
          <div className="row-pad">
            <Pagination page={res.page ?? 1} totalPages={res.totalPages} href={(n) => (n === 1 ? '/blog' : `/blog?page=${n}`)} />
          </div>
        </div>
      </section>
    </>
  )
}
