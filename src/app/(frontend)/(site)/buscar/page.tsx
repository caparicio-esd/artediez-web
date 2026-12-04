import Link from 'next/link'
import { Breadcrumbs } from '@/components/site/parts'
import { searchPosts } from '@/lib/queries'
import { fechaCorta, postUrl } from '@/lib/urls'

export const metadata = { title: 'Buscar' }

export default async function Buscar({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const q = ((await searchParams).s ?? '').trim().slice(0, 100)
  const results = q ? await searchPosts(q) : []

  return (
    <>
      <Breadcrumbs items={[{ label: 'Buscar' }]} />
      <div className="row two-col">
        <aside className="two-col__side" />
        <article className="two-col__main">
          <h1 className="entry-title">Buscar</h1>
          <form className="search-form" action="/buscar">
            <input type="search" name="s" defaultValue={q} placeholder="Buscar" aria-label="Buscar" />
            <button type="submit">Buscar</button>
          </form>
          {q && (
            <div className="entry-content">
              <p>
                {results.length} resultado{results.length === 1 ? '' : 's'} para «{q}»
              </p>
              <ul>
                {results.map((p) => (
                  <li key={p.id}>
                    <Link href={postUrl(p)}>{p.titulo}</Link> <span className="muted">· {fechaCorta(p.publishedAt)}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </article>
      </div>
    </>
  )
}
