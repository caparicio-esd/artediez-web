import { Link } from '@/components/site/Link'
import { Breadcrumbs } from '@/components/site/parts'
import { searchPosts } from '@/lib/queries'
import { fechaCorta, postUrl } from '@/lib/urls'
import { localePath } from '@/lib/i18n'
import { getDict, getLocale } from '@/lib/request'

// Reads searchParams (pagination, filters, query): rendered per request, also when the build skips prerendering.
export const dynamic = 'force-dynamic'

export async function generateMetadata() {
  return { title: (await getDict()).search }
}

export default async function Buscar({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const q = ((await searchParams).s ?? '').trim().slice(0, 100)
  const results = q ? await searchPosts(q) : []
  const d = await getDict()
  const action = localePath('/buscar', await getLocale())

  return (
    <>
      <Breadcrumbs items={[{ label: d.search }]} />
      <div className="row two-col">
        <aside className="two-col__side" />
        <article className="two-col__main">
          <h1 className="entry-title">{d.search}</h1>
          <form className="search-form" action={action}>
            <input type="search" name="s" defaultValue={q} placeholder={d.searchPlaceholder} aria-label={d.search} />
            <button type="submit">{d.search}</button>
          </form>
          {q && (
            <div className="entry-content">
              <p>{d.results(results.length, q)}</p>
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
