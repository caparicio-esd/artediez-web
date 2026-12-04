import { Link } from '@/components/site/Link'
import { getDict } from '@/lib/request'

/** "‹ Newer · Older ›" pagination. `href(n)` builds the URL of page n. */
export async function Pagination({ page, totalPages, href }: { page: number; totalPages: number; href: (n: number) => string }) {
  if (totalPages <= 1) return null
  const d = await getDict()
  return (
    <nav className="pagination" aria-label={d.pagination}>
      {page > 1 ? <Link href={href(page - 1)}>{d.newer}</Link> : <span />}
      <span className="muted">
        {d.pageOf(page, totalPages)}
      </span>
      {page < totalPages ? <Link href={href(page + 1)}>{d.older}</Link> : <span />}
    </nav>
  )
}
