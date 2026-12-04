import Link from 'next/link'

/** "‹ Newer · Older ›" pagination. `href(n)` builds the URL of page n. */
export function Pagination({ page, totalPages, href }: { page: number; totalPages: number; href: (n: number) => string }) {
  if (totalPages <= 1) return null
  return (
    <nav className="pagination" aria-label="Paginación">
      {page > 1 ? <Link href={href(page - 1)}>‹ Entradas más recientes</Link> : <span />}
      <span className="muted">
        Página {page} de {totalPages}
      </span>
      {page < totalPages ? <Link href={href(page + 1)}>Entradas anteriores ›</Link> : <span />}
    </nav>
  )
}
