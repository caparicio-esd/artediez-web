import { Link } from '@/components/site/Link'
import type { Header as HeaderGlobal } from '@/payload-types'
import { getGlobal } from '@/lib/queries'
import { cicloUrl, postUrl } from '@/lib/urls'
import { getDict, getLocale } from '@/lib/request'
import { LangSwitch } from './LangSwitch'

type NavLink = NonNullable<HeaderGlobal['nav']>[number] | NonNullable<NonNullable<HeaderGlobal['nav']>[number]['children']>[number]

export const linkHref = (l: Pick<NavLink, 'tipo' | 'url' | 'referencia'>): string => {
  if (l.tipo === 'externo' || !l.referencia) return l.url || '#'
  const { relationTo, value } = l.referencia
  if (typeof value !== 'object') return '#'
  switch (relationTo) {
    case 'posts':
      return postUrl(value as never)
    case 'ciclos':
      return cicloUrl(value as never)
    default:
      return `/${(value as { slug?: string }).slug ?? ''}`
  }
}

const A = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) =>
  href === '#' ? (
    // A menu heading with no page of its own (it only opens its submenu).
    <span className={className} tabIndex={0}>
      {children}
    </span>
  ) : /^https?:/.test(href) ? (
    <a href={href} className={className} target="_blank" rel="noreferrer">
      {children}
    </a>
  ) : (
    <Link href={href} className={className}>
      {children}
    </Link>
  )

/** Fixed black top bar with drop-down menus (pure CSS, no JS). */
export async function SiteHeader() {
  const header = await getGlobal('header', 2)
  const locale = await getLocale()
  const d = await getDict()
  const nav = header.nav ?? []

  return (
    <header className="topbar">
      <div className="topbar__inner">
        <Link href="/" className="topbar__brand">
          ARTEDIEZ<span className="sr-only"> · Escuela de arte número diez</span>
        </Link>

        <input type="checkbox" id="nav-toggle" className="topbar__toggle" aria-label={d.openMenu} />
        <label htmlFor="nav-toggle" className="topbar__burger" aria-hidden>
          <span />
        </label>

        <nav className="topbar__nav" aria-label={d.mainNav}>
          <ul className="menu">
            {nav.map((item) => (
              <li key={item.id} className={item.children?.length ? 'has-dropdown' : undefined}>
                <A href={linkHref(item)}>{item.label}</A>
                {!!item.children?.length && (
                  <ul className="dropdown">
                    {item.children.map((c) => (
                      <li key={c.id}>
                        <A href={linkHref(c)}>{c.label}</A>
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ul>
          <ul className="menu menu--secondary">
            <li>
              <LangSwitch current={locale} label={d.switchTo} title={d.switchToLabel} />
            </li>
            <li>
              <Link href="/buscar">{d.search}</Link>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  )
}

export { A as SmartLink }
