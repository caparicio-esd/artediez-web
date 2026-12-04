import { Link } from '@/components/site/Link'
import type { Blog, Post } from '@/payload-types'
import { SiteFooter } from './Footer'
import { SiteHeader } from './Header'
import { localePath } from '@/lib/i18n'
import { getDict, getLocale } from '@/lib/request'

/** Header + footer of the main site. */
export function SiteChrome({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader />
      <main className="container">{children}</main>
      <SiteFooter />
    </>
  )
}

/** Area blogs (the old WordPress multisite): slim black bar, blog header and sidebar. */
export async function BlogChrome({ blog, children }: { blog: Blog; children: React.ReactNode }) {
  const locale = await getLocale()
  const d = await getDict()
  return (
    <div className="blogsite">
      <header className="blogsite__bar">
        <Link href="/">ARTEDIEZ</Link>
      </header>

      <div className="blogsite__head">
        <p className="blogsite__name">
          <Link href={`/${blog.ruta}`}>{d.blogOf(blog.nombre)}</Link>
        </p>
        {blog.descripcion && <p className="blogsite__tagline">{blog.descripcion}</p>}
      </div>

      <div className="blogsite__body">
        <aside className="blogsite__side">
          {!!blog.menu?.length && (
            <ul className="side-menu">
              {blog.menu.map((it) => (
                <li key={it.id}>
                  <Link href={it.url}>{it.label}</Link>
                </li>
              ))}
            </ul>
          )}
          {blog.acerca && (
            <div className="side-text">
              {blog.acerca.split(/\n{2,}/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          )}
          <form className="search-form" action={localePath('/buscar', locale)}>
            <input type="search" name="s" placeholder={d.searchPlaceholder} aria-label={d.searchBlog} />
            <button type="submit">{d.search}</button>
          </form>
        </aside>

        <main className="blogsite__main">{children}</main>
      </div>
    </div>
  )
}

export type BlogPost = Post & { blog: Blog }
