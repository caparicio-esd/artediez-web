'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import React, { useEffect, useId, useMemo, useRef, useState } from 'react'
import { DEFAULT_TRAMOS_MANANA, DEFAULT_TRAMOS_TARDE } from '@/lib/horarios'
import { stripLocale, type Locale } from '@/lib/i18n'
import { Icon } from './SvgSprite'

const TOKEN_CSS: Record<string, string> = {
  orange: 'var(--c-orange)',
  sky: 'var(--c-sky)',
  sand: 'var(--c-sand)',
  garnet: 'var(--c-garnet)',
  mauve: 'var(--c-mauve)',
  paper: 'var(--paper)',
  tint: 'var(--tint)',
}

/* ============================================================================
   1. Newsletter Form (Menu col 1 & Footer box 3 -> POST /api/v1.5/forms)
   ============================================================================ */

export function NewsletterForm({
  locale = 'es',
  idPrefix = 'news',
}: {
  locale?: Locale
  idPrefix?: string
}) {
  const inputId = useId()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  const [msg, setMsg] = useState('')

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!email.trim()) return
    setStatus('sending')
    try {
      const res = await fetch('/api/v1.5/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ kind: 'newsletter', email: email.trim() }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'Error')
      setStatus('ok')
      setMsg(
        json.message ||
          (locale === 'en'
            ? 'Subscription registered.'
            : 'Suscripción registrada en el boletín de Artediez.'),
      )
      setEmail('')
    } catch (err) {
      setStatus('err')
      setMsg(err instanceof Error ? err.message : 'No se pudo registrar el correo.')
    }
  }

  return (
    <form className="subscribe" onSubmit={onSubmit}>
      <label htmlFor={`${idPrefix}-${inputId}`} className="mono f-label">
        {locale === 'en' ? 'School newsletter' : 'Boletín de la escuela'}
      </label>
      <div className="subscribe-row">
        <input
          id={`${idPrefix}-${inputId}`}
          name="email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={locale === 'en' ? 'Email address' : 'Correo electrónico'}
          autoComplete="email"
        />
        <button type="submit" disabled={status === 'sending'}>
          {status === 'sending'
            ? '…'
            : locale === 'en'
              ? 'Subscribe'
              : 'Suscribirme'}
        </button>
      </div>
      {msg && (
        <p className="subscribe-msg" role="status">
          {msg}
        </p>
      )}
    </form>
  )
}

/* ============================================================================
   2. Header, Full-screen 3-column Menu, Custom Cursor & Pixel Hover
   ============================================================================ */

export type ChromeNavEntry = {
  num: string
  label: string
  href: string
  rawUrl: string
  tokenColor: string
  isEstudios?: boolean
  children: { label: string; href: string; nuevaPestana?: boolean }[]
}

export type ChromeFamilyGroup = {
  id: number | string
  slug: string
  nombre: string
  href: string
  tokenColor: string
  ciclos: { id: number | string; nombre: string; href: string }[]
}

function RollLabel({ text }: { text: string }) {
  return (
    <span data-roll>
      <span className="roll">{text}</span>
      <span className="roll" aria-hidden="true">
        {text}
      </span>
    </span>
  )
}

export function SiteChromeClient({
  locale,
  homeHref,
  archiveUrl,
  archiveActivo,
  inglesActivo,
  aulaVirtualUrl,
  navEntries,
  familias,
  menuTablon,
  tablonAllHref,
  contact,
}: {
  locale: Locale
  homeHref: string
  archiveUrl: string
  archiveActivo: boolean
  inglesActivo: boolean
  aulaVirtualUrl: string
  navEntries: ChromeNavEntry[]
  familias: ChromeFamilyGroup[]
  menuTablon: { id: number | string; titulo: string; href: string }[]
  tablonAllHref: string
  contact: {
    direccionLines: string[]
    mapaUrl: string
    email: string
    telefonos: string[]
    redes: { label: string; url: string }[]
  }
}) {
  const pathname = usePathname() || '/'
  const cleanPath = stripLocale(pathname)
  const esHref = cleanPath
  const enHref = cleanPath === '/' ? '/en' : `/en${cleanPath}`

  const [menuOpenPath, setMenuOpenPath] = useState<string | null>(null)
  const [menuClosing, setMenuClosing] = useState(false)
  const menuOpen = menuOpenPath === pathname
  const menuVisible = menuOpen || menuClosing
  const [expandedIdx, setExpandedIdx] = useState<number>(0)
  const [headerSolid, setHeaderSolid] = useState(false)
  const [headerHidden, setHeaderHidden] = useState(false)

  const menuBtnRef = useRef<HTMLButtonElement>(null)
  const menuWrapRef = useRef<HTMLDivElement>(null)
  const menuPanelRef = useRef<HTMLDivElement>(null)

  const animateSubmenu = (idx: number) => {
    if (typeof window === 'undefined' || window.innerWidth < 1200) return
    const gsap = window.gsap
    if (!gsap || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    window.requestAnimationFrame(() => {
      const sub = document.getElementById(`menu-sub-${idx}`)
      if (!sub) return
      const targets = sub.querySelectorAll('.menu-sub-head, .menu-sub li, .menu-sub > p')
      if (!targets.length) return
      gsap.fromTo(
        targets,
        { y: 18, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.6, stagger: 0.035, ease: 'expo.out', overwrite: true },
      )
    })
  }

  const openMenu = () => {
    setMenuClosing(false)
    const isDesk = typeof window !== 'undefined' && window.innerWidth >= 1200
    setExpandedIdx(isDesk ? 0 : -1)
    setMenuOpenPath(pathname)
    setHeaderHidden(false)
    window.__lenis?.stop?.()

    if (typeof window !== 'undefined') {
      const gsap = window.gsap
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      window.requestAnimationFrame(() => {
        const panel = menuPanelRef.current
        const wrap = menuWrapRef.current
        if (gsap && !reduced && panel && wrap) {
          gsap.killTweensOf(panel)
          gsap.fromTo(
            panel,
            { clipPath: 'inset(0 0 100% 0)' },
            { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'expo.inOut', clearProps: 'clipPath' },
          )
          const cols = wrap.querySelectorAll('.menu-col')
          if (cols.length) {
            gsap.fromTo(
              cols,
              { '--ls': 0 },
              { '--ls': 1, duration: 1.1, stagger: 0.08, ease: 'expo.inOut', delay: 0.25 },
            )
          }
          const rising = wrap.querySelectorAll(
            '.menu-logo, .menu-tablon-desk, .menu-item, .menu-aula, .menu-archive, .subscribe, .menu-brand-foot',
          )
          if (rising.length) {
            gsap.fromTo(
              rising,
              { yPercent: 40, opacity: 0 },
              {
                yPercent: 0,
                opacity: 1,
                duration: 1,
                stagger: 0.035,
                ease: 'expo.out',
                delay: 0.38,
                clearProps: 'transform,opacity',
              },
            )
          }
          if (isDesk) animateSubmenu(0)
        }
        const firstItem = wrap?.querySelector<HTMLElement>('.menu-item')
        firstItem?.focus({ preventScroll: true })
      })
    }
  }

  const closeMenuImmediate = () => {
    setMenuClosing(false)
    setMenuOpenPath(null)
    if (menuPanelRef.current) menuPanelRef.current.style.clipPath = ''
    window.__lenis?.start?.()
  }

  const closeMenu = () => {
    if (!menuOpen) return
    const gsap = typeof window !== 'undefined' ? window.gsap : null
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const panel = menuPanelRef.current

    if (gsap && !reduced && panel) {
      setMenuClosing(true)
      setMenuOpenPath(null)
      gsap.killTweensOf(panel)
      gsap.to(panel, {
        clipPath: 'inset(0 0 100% 0)',
        duration: 0.75,
        ease: 'expo.inOut',
        onComplete: () => {
          panel.style.clipPath = ''
          setMenuClosing(false)
          window.__lenis?.start?.()
        },
      })
    } else {
      closeMenuImmediate()
    }
  }

  // Sync html.menu-open, inert background, and Escape key handling
  useEffect(() => {
    const root = document.documentElement
    const mainEl = document.getElementById('main')
    const footerEl = document.getElementById('footer')
    if (menuVisible) {
      root.classList.add('menu-open')
      document.body.style.overflow = 'hidden'
      if (mainEl) mainEl.inert = true
      if (footerEl) footerEl.inert = true
    } else {
      root.classList.remove('menu-open')
      document.body.style.overflow = ''
      if (mainEl) mainEl.inert = false
      if (footerEl) footerEl.inert = false
      window.__lenis?.start?.()
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && menuOpen) {
        if (typeof window !== 'undefined' && window.gsap && menuPanelRef.current && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
          setMenuClosing(true)
          setMenuOpenPath(null)
          window.gsap.to(menuPanelRef.current, {
            clipPath: 'inset(0 0 100% 0)',
            duration: 0.75,
            ease: 'expo.inOut',
            onComplete: () => {
              if (menuPanelRef.current) menuPanelRef.current.style.clipPath = ''
              setMenuClosing(false)
              window.__lenis?.start?.()
            },
          })
        } else {
          setMenuOpenPath(null)
          window.__lenis?.start?.()
        }
        menuBtnRef.current?.focus({ preventScroll: true })
      }
    }
    window.addEventListener('keydown', onKey)
    return () => {
      window.removeEventListener('keydown', onKey)
      root.classList.remove('menu-open')
      document.body.style.overflow = ''
      if (mainEl) mainEl.inert = false
      if (footerEl) footerEl.inert = false
    }
  }, [menuOpen, menuVisible])

  // Scroll-aware header (transparent over hero, solid after y > 10, hides after y > 400 on scroll down)
  useEffect(() => {
    let lastY = window.scrollY
    const onScroll = () => {
      const y = window.scrollY
      setHeaderSolid(y > 10)
      if (y > 400 && y > lastY + 4 && !document.documentElement.classList.contains('menu-open')) {
        setHeaderHidden(true)
      } else if (y < lastY - 4 || y <= 120) {
        setHeaderHidden(false)
      }
      lastY = y
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const toggleMenu = () => {
    if (menuOpen) closeMenu()
    else openMenu()
  }

  return (
    <>
      <div className="cursor-dot" aria-hidden="true" />
      <div className="cursor" data-cursor aria-hidden="true">
        <span data-cursor-text />
      </div>

      <header
        className={`site-header${headerSolid ? ' is-solid' : ''}${headerHidden && !menuVisible ? ' is-hidden' : ''}`}
        data-header
        onFocus={() => setHeaderHidden(false)}
      >
        <Link
          href={homeHref}
          className="brand"
          aria-label="Escuela de Arte nº 10 Artediez, Comunidad de Madrid. Inicio"
        >
          <svg className="brand-logo" aria-hidden="true">
            <use href="#logo-cam" />
          </svg>
        </Link>

        <div className="header-tools">
          {archiveActivo ? (
            <a className="h-aula h-archive" href={archiveUrl} target="_blank" rel="noreferrer">
              <RollLabel text="Archive" />
            </a>
          ) : (
            <span
              className="h-aula h-archive"
              aria-disabled="true"
              title={locale === 'en' ? 'Archive (paused)' : 'Archive (espacio reservado)'}
            >
              <RollLabel text="Archive" />
            </span>
          )}

          <a className="h-aula" href={aulaVirtualUrl} target="_blank" rel="noreferrer">
            <RollLabel text="Aula Virtual" />
          </a>

          <div className="lang mono" role="group" aria-label={locale === 'en' ? 'Language' : 'Idioma'}>
            <Link href={esHref} aria-current={locale === 'es' ? 'true' : undefined}>
              ES
            </Link>
            <span aria-hidden="true">/</span>
            {inglesActivo || locale === 'en' ? (
              <Link href={enHref} lang="en" aria-current={locale === 'en' ? 'true' : undefined}>
                EN
              </Link>
            ) : (
              <Link
                href={enHref}
                lang="en"
                className="is-disabled"
                title="English version (preview)"
              >
                EN
              </Link>
            )}
          </div>

          <button
            ref={menuBtnRef}
            className="menu-btn"
            type="button"
            aria-expanded={menuOpen}
            aria-controls="menu"
            data-menu-btn
            onClick={toggleMenu}
          >
            <span className="menu-btn-label" data-menu-label>
              {menuOpen
                ? locale === 'en'
                  ? 'Close'
                  : 'Cerrar'
                : locale === 'en'
                  ? 'Menu'
                  : 'Menú'}
            </span>
            <span className="menu-btn-icon" aria-hidden="true" />
          </button>
        </div>
      </header>

      <div
        ref={menuWrapRef}
        className="menu"
        id="menu"
        data-menu
        role="dialog"
        aria-modal="true"
        aria-label={locale === 'en' ? 'Site menu' : 'Menú del sitio'}
        hidden={!menuVisible}
      >
        <div ref={menuPanelRef} className="menu-panel" data-menu-panel>
          {/* Column 1: Logo + Tablón (2 items on desktop) + Contact + Newsletter */}
          <div className="menu-col menu-col-brand">
            <Link
              href={homeHref}
              className="menu-logo"
              aria-label="Artediez, inicio"
              onClick={closeMenuImmediate}
            >
              <svg aria-hidden="true">
                <use href="#logo-cam" />
              </svg>
            </Link>

            {menuTablon.length > 0 && (
              <div className="menu-tablon-desk">
                <Link
                  href={tablonAllHref}
                  className="mono menu-tablon-head"
                  onClick={closeMenuImmediate}
                >
                  {locale === 'en' ? 'Bulletin board' : 'Tablón'}
                </Link>
                <ul className="menu-tablon-list">
                  {menuTablon.map((av) => (
                    <li key={av.id}>
                      <Link href={av.href} onClick={closeMenuImmediate}>
                        {av.titulo}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="menu-brand-foot">
              <address>
                <a href={contact.mapaUrl} target="_blank" rel="noreferrer">
                  {contact.direccionLines.map((line, idx) => (
                    <React.Fragment key={idx}>
                      {idx > 0 && <br />}
                      {line}
                    </React.Fragment>
                  ))}
                </a>
              </address>
              <p style={{ marginTop: 8 }}>
                {contact.telefonos.map((tel, idx) => (
                  <React.Fragment key={tel}>
                    {idx > 0 && ' · '}
                    <a href={`tel:${tel.replace(/\s+/g, '')}`}>{tel}</a>
                  </React.Fragment>
                ))}
                <br />
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </p>

              {contact.redes.length > 0 && (
                <ul className="menu-social">
                  {contact.redes.map((r) => (
                    <li key={r.label}>
                      <a href={r.url} target="_blank" rel="noreferrer">
                        {r.label}
                      </a>
                    </li>
                  ))}
                </ul>
              )}

              <div className="menu-subscribe-wrap">
                <NewsletterForm locale={locale} idPrefix="menu-sub" />
              </div>
            </div>
          </div>

          {/* Column 2: The 7 main entries (projects Col 3 sublinks when expanded) */}
          <nav
            className="menu-col menu-col-main"
            aria-label={locale === 'en' ? 'Main sections' : 'Secciones'}
          >
            <ol className="menu-main">
              {navEntries.map((entry, idx) => {
                const isOpen = expandedIdx === idx
                const subId = `menu-sub-${idx}`
                const tokenVar = TOKEN_CSS[entry.tokenColor] || 'var(--c-orange)'
                return (
                  <li
                    key={entry.rawUrl}
                    style={{ ['--c' as string]: tokenVar }}
                    onPointerEnter={() => {
                      if (
                        typeof window !== 'undefined' &&
                        window.innerWidth >= 1200 &&
                        expandedIdx !== idx
                      ) {
                        setExpandedIdx(idx)
                        animateSubmenu(idx)
                      }
                    }}
                  >
                    <button
                      type="button"
                      className="menu-item"
                      aria-expanded={isOpen}
                      aria-controls={subId}
                      onClick={() => {
                        if (typeof window !== 'undefined' && window.innerWidth >= 1200) {
                          if (!isOpen) {
                            setExpandedIdx(idx)
                            animateSubmenu(idx)
                          } else {
                            closeMenuImmediate()
                            window.location.assign(entry.href)
                          }
                          return
                        }
                        setExpandedIdx((cur) => (cur === idx ? -1 : idx))
                      }}
                    >
                      <span className="mono">{entry.num}</span>
                      <span className="mi-label">{entry.label}</span>
                    </button>

                    <div className="menu-sub" id={subId} style={{ zIndex: 4 }}>
                      <p style={{ marginBottom: 18 }}>
                        <Link
                          href={entry.href}
                          className="mono"
                          style={{
                            borderBottom: '1px solid var(--ink)',
                            paddingBottom: 3,
                            color: 'var(--ink)',
                          }}
                          onClick={closeMenuImmediate}
                        >
                          {entry.isEstudios
                            ? locale === 'en'
                              ? 'View all 14 programmes →'
                              : 'Ver los 14 ciclos en Estudios →'
                            : locale === 'en'
                              ? `Go to ${entry.label} →`
                              : `Ir a ${entry.label} →`}
                        </Link>
                      </p>

                      {entry.isEstudios ? (
                        familias.map((fam) => (
                          <div key={fam.id} className="menu-sub-group">
                            <p className="mono menu-sub-head">
                              <Link href={fam.href} onClick={closeMenuImmediate}>
                                {fam.nombre}
                              </Link>
                            </p>
                            <ul>
                              {fam.ciclos.map((c) => (
                                <li key={c.id}>
                                  <Link href={c.href} onClick={closeMenuImmediate}>
                                    {c.nombre}
                                  </Link>
                                </li>
                              ))}
                            </ul>
                          </div>
                        ))
                      ) : (
                        <ul>
                          {entry.children.map((ch, cIdx) => (
                            <li key={`${ch.href}-${cIdx}`}>
                              {ch.nuevaPestana || ch.href.startsWith('http') ? (
                                <a
                                  href={ch.href}
                                  target="_blank"
                                  rel="noreferrer"
                                  onClick={closeMenuImmediate}
                                >
                                  {ch.label}
                                </a>
                              ) : (
                                <Link href={ch.href} onClick={closeMenuImmediate}>
                                  {ch.label}
                                </Link>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </li>
                )
              })}
            </ol>
          </nav>

          {/* Column 3 backdrop on desktop + quick links on mobile */}
          <div className="menu-col menu-col-aside">
            <div className="menu-links">
              <a className="menu-aula" href={aulaVirtualUrl} target="_blank" rel="noreferrer">
                Aula Virtual{' '}
                <i aria-hidden="true">
                  <Icon name="i-arr-ne" className="ic" />
                </i>
              </a>
              {archiveActivo ? (
                <a className="menu-archive" href={archiveUrl} target="_blank" rel="noreferrer">
                  Archive{' '}
                  <i aria-hidden="true">
                    <Icon name="i-arr-ne" className="ic" />
                  </i>
                </a>
              ) : (
                <span className="menu-archive" aria-disabled="true">
                  Archive
                </span>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

/* ============================================================================
   3. News Dock (Fixed bottom-left permanent module on Home)
   ============================================================================ */

export function NewsDock({
  items,
  locale = 'es',
}: {
  items: { id: string; tag: string; title: string; href: string }[]
  locale?: Locale
}) {
  const dockRef = useRef<HTMLElement>(null)
  const openBtnRef = useRef<HTMLButtonElement>(null)
  const closeBtnRef = useRef<HTMLButtonElement>(null)
  const itemRefs = useRef<(HTMLAnchorElement | null)[]>([])
  const foldTweenRef = useRef<{ kill: () => void } | null>(null)
  const swipeRef = useRef<{ sx: number | null; sy: number; swiped: boolean }>({
    sx: null,
    sy: 0,
    swiped: false,
  })

  const [active, setActive] = useState(0)
  const [collapsed, setCollapsed] = useState(false)
  const [paused, setPaused] = useState(false)
  const [away, setAway] = useState(false)
  const [progress, setProgress] = useState(0)

  // Step aside once <main> bottom reveals the sticky footer (script.js line 130)
  useEffect(() => {
    const checkAway = () => {
      const mainEl = document.getElementById('main')
      if (!mainEl) return
      const isAway = mainEl.getBoundingClientRect().bottom < window.innerHeight - 40
      setAway(isAway)
      if (dockRef.current) {
        dockRef.current.inert =
          isAway || document.documentElement.classList.contains('menu-open')
      }
    }
    checkAway()
    window.addEventListener('scroll', checkAway, { passive: true })
    window.addEventListener('resize', checkAway)
    return () => {
      window.removeEventListener('scroll', checkAway)
      window.removeEventListener('resize', checkAway)
    }
  }, [])

  const showNotice = (nextIdx: number, dir = 1) => {
    if (items.length <= 1) return
    const n = items.length
    const targetIdx = ((nextIdx % n) + n) % n
    if (targetIdx === active) return

    const prevEl = itemRefs.current[active]
    const nextEl = itemRefs.current[targetIdx]
    setProgress(0)
    setActive(targetIdx)

    const gsap = typeof window !== 'undefined' ? window.gsap : null
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (gsap && !reduced && prevEl && nextEl) {
      nextEl.classList.add('is-active')
      gsap.killTweensOf([prevEl, nextEl])
      gsap.to(prevEl, {
        xPercent: -8 * dir,
        opacity: 0,
        duration: 0.35,
        ease: 'power2.in',
        onComplete: () => {
          prevEl.classList.remove('is-active')
          gsap.set(prevEl, { clearProps: 'all' })
        },
      })
      gsap.fromTo(
        nextEl,
        { xPercent: 8 * dir, opacity: 0 },
        { xPercent: 0, opacity: 1, duration: 0.8, delay: 0.2, ease: 'expo.out', clearProps: 'all' },
      )
    }
  }

  // Auto-advance every 5.5s unless collapsed, paused, or reduced motion
  useEffect(() => {
    if (items.length <= 1 || collapsed || paused || away) return
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }
    const duration = 5500
    let start = performance.now()
    let raf = 0
    const loop = (now: number) => {
      const pct = Math.min(1, (now - start) / duration)
      setProgress(pct)
      if (pct >= 1) {
        start = now
        showNotice(active + 1, 1)
        return
      }
      raf = window.requestAnimationFrame(loop)
    }
    raf = window.requestAnimationFrame(loop)
    return () => window.cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.length, collapsed, paused, away, active])

  // Corner-folding clip-path tween to/from the small "Últimas noticias +" tab (script.js lines 149-172)
  const toggleCollapsed = (nextCollapsed: boolean) => {
    const dock = dockRef.current
    const gsap = typeof window !== 'undefined' ? window.gsap : null
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (foldTweenRef.current) {
      foldTweenRef.current.kill()
      foldTweenRef.current = null
      if (dock) dock.style.clipPath = ''
    }

    if (!dock || !gsap || reduced || away) {
      setCollapsed(nextCollapsed)
      window.requestAnimationFrame(() => {
        if (nextCollapsed) openBtnRef.current?.focus({ preventScroll: true })
        else closeBtnRef.current?.focus({ preventScroll: true })
      })
      return
    }

    dock.classList.remove('is-collapsed')
    const big = dock.getBoundingClientRect()
    dock.classList.add('is-collapsed')
    const small = dock.getBoundingClientRect()
    dock.classList.remove('is-collapsed')

    if (!nextCollapsed) {
      setCollapsed(false)
    }

    const dw = Math.max(0, big.width - small.width)
    const dh = Math.max(0, big.height - small.height)
    const p = { o: nextCollapsed ? 0 : 1 }
    const applyClip = () => {
      dock.style.clipPath = `inset(${(p.o * dh).toFixed(1)}px ${(p.o * dw).toFixed(1)}px 0px 0px)`
    }
    applyClip()

    foldTweenRef.current = gsap.to(p, {
      o: nextCollapsed ? 1 : 0,
      duration: nextCollapsed ? 0.5 : 0.7,
      ease: nextCollapsed ? 'expo.inOut' : 'expo.out',
      onUpdate: applyClip,
      onComplete: () => {
        dock.style.clipPath = ''
        foldTweenRef.current = null
        if (nextCollapsed) {
          setCollapsed(true)
          window.requestAnimationFrame(() => openBtnRef.current?.focus({ preventScroll: true }))
        } else {
          closeBtnRef.current?.focus({ preventScroll: true })
        }
      },
    })
  }

  if (!items.length) return null

  return (
    <aside
      ref={dockRef}
      className={`news-dock news-feed${collapsed ? ' is-collapsed' : ''}${away ? ' is-away' : ''}`}
      data-news
      aria-label={locale === 'en' ? 'Latest news' : 'Últimas noticias'}
      onPointerEnter={() => setPaused(true)}
      onPointerLeave={() => setPaused(false)}
      onFocus={() => {
        if (dockRef.current?.querySelector(':focus-visible')) setPaused(true)
      }}
      onBlur={(e) => {
        if (!dockRef.current?.contains(e.relatedTarget as Node | null)) setPaused(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') showNotice(active - 1, -1)
        if (e.key === 'ArrowRight') showNotice(active + 1, 1)
      }}
    >
      <button
        ref={openBtnRef}
        type="button"
        className="news-open mono"
        data-news-open
        onClick={() => toggleCollapsed(false)}
      >
        {locale === 'en' ? 'Latest news' : 'Últimas noticias'}{' '}
        <Icon name="i-plus" className="ic" />
      </button>

      <button
        ref={closeBtnRef}
        type="button"
        className="news-close"
        data-news-close
        aria-label={locale === 'en' ? 'Minimize news' : 'Minimizar noticias'}
        onClick={() => toggleCollapsed(true)}
      >
        <Icon name="i-min" className="ic" />
      </button>

      <div
        className="news-items"
        onPointerDown={(e) => {
          if (e.pointerType !== 'mouse') {
            swipeRef.current = { sx: e.clientX, sy: e.clientY, swiped: false }
          }
        }}
        onPointerMove={(e) => {
          const st = swipeRef.current
          if (st.sx === null) return
          const dx = e.clientX - st.sx
          if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(e.clientY - st.sy)) {
            st.swiped = true
            st.sx = null
            if (dx < 0) showNotice(active + 1, 1)
            else showNotice(active - 1, -1)
          }
        }}
        onPointerUp={() => {
          swipeRef.current.sx = null
        }}
        onPointerCancel={() => {
          swipeRef.current.sx = null
        }}
        onClickCapture={(e) => {
          if (swipeRef.current.swiped) {
            e.preventDefault()
            swipeRef.current.swiped = false
          }
        }}
      >
        {items.map((it, idx) => (
          <Link
            key={it.id}
            ref={(el) => {
              itemRefs.current[idx] = el
            }}
            href={it.href}
            title={it.title}
            className={`news-item${idx === active ? ' is-active' : ''}`}
            data-cursor-label={locale === 'en' ? 'Read' : 'Leer'}
            tabIndex={idx === active ? 0 : -1}
          >
            <span className="mono news-tag">{it.tag}</span>
            <strong>{it.title}</strong>
          </Link>
        ))}
      </div>

      <div className="news-ctrl">
        <span className="mono news-count" data-news-count>
          {active + 1} {locale === 'en' ? 'of' : 'de'} {items.length}
        </span>
        <span className="news-nav">
          <button
            type="button"
            className="news-step"
            data-news-prev
            aria-label={locale === 'en' ? 'Previous notice' : 'Noticia anterior'}
            onClick={() => showNotice(active - 1, -1)}
          >
            <Icon name="i-arr" className="ic" />
          </button>
          <button
            type="button"
            className="news-step"
            data-news-next
            aria-label={locale === 'en' ? 'Next notice' : 'Noticia siguiente'}
            onClick={() => showNotice(active + 1, 1)}
          >
            <Icon name="i-arr" className="ic" />
          </button>
        </span>
      </div>

      <span className="news-bar news-segs" aria-hidden="true" data-news-segs>
        {items.map((it, idx) => {
          const scale = idx < active ? 1 : idx === active ? progress : 0
          return (
            <span key={it.id}>
              <i style={{ transform: `scaleX(${scale.toFixed(3)})` }} />
            </span>
          )
        })}
      </span>
    </aside>
  )
}

/* ============================================================================
   4. Cycle Sliding Page Index Dock (.cy-nav on /estudios/[ciclo])
   ============================================================================ */

export function CycleNavDock({
  sections,
  label = 'Índice de la página',
}: {
  sections: { id: string; label: string }[]
  label?: string
}) {
  const navRef = useRef<HTMLElement>(null)
  const listRef = useRef<HTMLOListElement>(null)
  const [current, setCurrent] = useState(sections[0]?.id ?? '')
  const [scrollPct, setScrollPct] = useState(0)
  const [away, setAway] = useState(false)

  useEffect(() => {
    const measureDock = () => {
      if (navRef.current) {
        document.documentElement.style.setProperty('--dock-h', `${navRef.current.offsetHeight}px`)
      }
    }
    measureDock()

    const onScroll = () => {
      const main = document.getElementById('main')
      if (main) {
        const total = Math.max(1, main.offsetHeight - window.innerHeight)
        setScrollPct(Math.max(0, Math.min(1, window.scrollY / total)))
        const isAway = main.getBoundingClientRect().bottom < window.innerHeight - 40
        setAway(isAway)
        if (navRef.current) {
          navRef.current.inert =
            isAway || document.documentElement.classList.contains('menu-open')
        }
      }
      const triggerY = window.innerHeight * 0.4
      let activeId = sections[0]?.id ?? ''
      for (const s of sections) {
        const el = document.getElementById(s.id)
        if (el && el.getBoundingClientRect().top <= triggerY) {
          activeId = s.id
        }
      }
      setCurrent((prev) => {
        if (prev !== activeId && listRef.current) {
          const activeLink = listRef.current.querySelector<HTMLElement>(`a[href="#${activeId}"]`)
          const li = activeLink?.parentElement
          if (li) {
            const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches
            listRef.current.scrollTo({
              left:
                li.offsetLeft -
                listRef.current.offsetLeft -
                (listRef.current.clientWidth - li.offsetWidth) / 2,
              behavior: calm ? 'auto' : 'smooth',
            })
          }
        }
        return activeId
      })
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', measureDock)

    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', measureDock)
      document.documentElement.style.removeProperty('--dock-h')
    }
  }, [sections])

  return (
    <nav
      ref={navRef}
      className={`news-dock cy-nav${away ? ' is-away' : ''}`}
      data-news
      aria-label={label}
    >
      <ol ref={listRef}>
        {sections.map((s) => (
          <li key={s.id}>
            <a
              href={`#${s.id}`}
              data-nav
              aria-current={current === s.id ? 'true' : undefined}
            >
              {s.label}
            </a>
          </li>
        ))}
      </ol>
      <span className="news-bar" aria-hidden="true">
        <i data-page-progress style={{ transform: `scaleX(${scrollPct.toFixed(3)})` }} />
      </span>
    </nav>
  )
}

/* ============================================================================
   5. Home Hero Rotating Family Pill & 16:9 Institutional Video
   ============================================================================ */

export function HomeFamilyRotator({
  familias,
  locale = 'es',
}: {
  familias: { nombre: string; href: string; tokenColor: string }[]
  locale?: Locale
}) {
  const chipRef = useRef<HTMLAnchorElement>(null)
  const txtRef = useRef<HTMLSpanElement>(null)
  const heldRef = useRef(false)
  const idxRef = useRef(0)
  const [idx, setIdx] = useState(0)

  useEffect(() => {
    if (familias.length <= 1 || typeof window === 'undefined') return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    const timer = window.setInterval(() => {
      if (heldRef.current) return
      const nextIdx = (idxRef.current + 1) % familias.length
      const nextFam = familias[nextIdx]
      const chip = chipRef.current
      const txt = txtRef.current
      const gsap = window.gsap

      if (gsap && chip && txt) {
        gsap.to(txt, {
          yPercent: -120,
          duration: 0.4,
          ease: 'power3.in',
          onComplete: () => {
            const w0 = chip.offsetWidth
            idxRef.current = nextIdx
            txt.textContent = nextFam.nombre
            chip.style.setProperty(
              '--c',
              TOKEN_CSS[nextFam.tokenColor] || 'var(--c-orange)',
            )
            setIdx(nextIdx)
            const w1 = chip.offsetWidth
            gsap.fromTo(
              chip,
              { width: w0 },
              { width: w1, duration: 0.6, ease: 'expo.inOut', clearProps: 'width' },
            )
            gsap.fromTo(
              txt,
              { yPercent: 120 },
              { yPercent: 0, duration: 0.7, ease: 'expo.out' },
            )
          },
        })
      } else {
        idxRef.current = nextIdx
        setIdx(nextIdx)
      }
    }, 2800)

    return () => window.clearInterval(timer)
  }, [familias])

  const current = familias[idx] ?? {
    nombre: 'Comunicación gráfica y audiovisual',
    href: '/estudios',
    tokenColor: 'orange',
  }

  return (
    <p
      className="hero-roll"
      onPointerEnter={() => {
        heldRef.current = true
      }}
      onPointerLeave={() => {
        heldRef.current = false
      }}
      onFocus={() => {
        heldRef.current = true
      }}
      onBlur={() => {
        heldRef.current = false
      }}
    >
      <span className="mono hero-roll-label">{locale === 'en' ? 'Study' : 'Estudia'}</span>
      <Link
        ref={chipRef}
        className="fam-chip"
        data-fam-chip
        href={current.href}
        style={{ ['--c' as string]: TOKEN_CSS[current.tokenColor] || 'var(--c-orange)' }}
        data-cursor-label={locale === 'en' ? 'View' : 'Ver'}
      >
        <span ref={txtRef} data-fam-text>
          {current.nombre}
        </span>
        <i aria-hidden="true">
          <Icon name="i-arr" className="ic" />
        </i>
      </Link>
    </p>
  )
}

export function HomeVideoSection({
  mp4Url = '/video/artediez.mp4',
  youtubeId = 'mxXMr9ep6Vg',
  posterUrl = '/images/video-still.jpg',
  locale = 'es',
}: {
  mp4Url?: string
  youtubeId?: string
  posterUrl?: string
  locale?: Locale
}) {
  const sectionRef = useRef<HTMLElement>(null)
  const frameRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const ytHostRef = useRef<HTMLDivElement>(null)
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const ytPlayerRef = useRef<any>(null)
  const revealTimerRef = useRef<number>(0)

  const [useYoutube, setUseYoutube] = useState(false)
  const [posterHidden, setPosterHidden] = useState(false)
  const [paused, setPaused] = useState(false)
  const [soundOn, setSoundOn] = useState(false)

  // Mount YouTube IFrame API player with Carlos's 3-second poster hold when MP4 isn't present
  useEffect(() => {
    if (!useYoutube || typeof window === 'undefined' || !ytHostRef.current) return
    let cancelled = false

    const makePlayer = () => {
      if (cancelled || !ytHostRef.current || !window.YT?.Player) return
      ytPlayerRef.current = new window.YT.Player(ytHostRef.current, {
        host: 'https://www.youtube-nocookie.com',
        videoId: youtubeId,
        width: '100%',
        height: '100%',
        playerVars: {
          autoplay: 1,
          mute: 1,
          controls: 0,
          loop: 1,
          playlist: youtubeId,
          playsinline: 1,
          rel: 0,
          iv_load_policy: 3,
          disablekb: 1,
          fs: 0,
          origin: window.location.origin,
        },
        events: {
          onReady: () => {
            if (cancelled || !ytPlayerRef.current) return
            ytPlayerRef.current.mute?.()
            if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
              ytPlayerRef.current.playVideo?.()
            } else {
              setPaused(true)
            }
          },
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          onStateChange: (e: any) => {
            window.clearTimeout(revealTimerRef.current)
            if (e.data === 1) {
              // YT.PlayerState.PLAYING: cover initial 3s YouTube chrome/title with poster still
              revealTimerRef.current = window.setTimeout(() => setPosterHidden(true), 3000)
            } else {
              setPosterHidden(false)
            }
            if (e.data === 0) {
              e.target?.seekTo?.(0)
            }
          },
        },
      })
      const iframe = ytPlayerRef.current?.getIframe?.() as HTMLIFrameElement | undefined
      if (iframe) {
        iframe.title = 'Artediez'
        iframe.tabIndex = -1
      }
    }

    if (window.YT?.Player) {
      makePlayer()
    } else {
      const prev = window.onYouTubeIframeAPIReady
      window.onYouTubeIframeAPIReady = () => {
        prev?.()
        makePlayer()
      }
      if (!document.querySelector('script[src="https://www.youtube.com/iframe_api"]')) {
        const s = document.createElement('script')
        s.src = 'https://www.youtube.com/iframe_api'
        document.head.appendChild(s)
      }
    }

    return () => {
      cancelled = true
      window.clearTimeout(revealTimerRef.current)
      try {
        ytPlayerRef.current?.destroy?.()
      } catch {
        // ignore
      }
      ytPlayerRef.current = null
    }
  }, [useYoutube, youtubeId])

  // Pause when scrolled far offscreen, resume within 100% viewport margin (script.js line 500)
  useEffect(() => {
    const frame = frameRef.current
    if (!frame || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      ([en]) => {
        if (paused) return
        if (en?.isIntersecting) {
          if (useYoutube) ytPlayerRef.current?.playVideo?.()
          else videoRef.current?.play?.().catch(() => {})
        } else {
          if (useYoutube) ytPlayerRef.current?.pauseVideo?.()
          else videoRef.current?.pause?.()
        }
      },
      { rootMargin: '100% 0px' },
    )
    io.observe(frame)
    return () => io.disconnect()
  }, [paused, useYoutube])

  const toggleSound = () => {
    const next = !soundOn
    setSoundOn(next)
    if (useYoutube) {
      if (next) {
        ytPlayerRef.current?.unMute?.()
        ytPlayerRef.current?.setVolume?.(100)
        ytPlayerRef.current?.playVideo?.()
        setPaused(false)
      } else {
        ytPlayerRef.current?.mute?.()
      }
    } else if (videoRef.current) {
      videoRef.current.muted = !next
      videoRef.current.volume = 1
      if (next && videoRef.current.paused) {
        videoRef.current.play().catch(() => {})
        setPaused(false)
      }
    }
  }

  const togglePlay = () => {
    const nextPaused = !paused
    setPaused(nextPaused)
    if (useYoutube) {
      if (nextPaused) ytPlayerRef.current?.pauseVideo?.()
      else ytPlayerRef.current?.playVideo?.()
    } else if (videoRef.current) {
      if (nextPaused) videoRef.current.pause()
      else videoRef.current.play().catch(() => {})
    }
  }

  const isMoving = !paused

  return (
    <section
      ref={sectionRef}
      className={`video${posterHidden ? ' is-playing' : ''}`}
      data-video
      data-video-id={youtubeId}
      aria-labelledby="t-video"
    >
      <h2 className="sr-only" id="t-video">
        {locale === 'en'
          ? 'Video: Artediez, Madrid public school of art and design'
          : 'Vídeo: Artediez, la escuela pública de arte y diseño de Madrid'}
      </h2>
      <div className="video-track">
        <div className="video-slot" data-video-slot>
          <div ref={frameRef} className="video-frame" data-video-frame>
            <div className="video-player">
              <div ref={ytHostRef} data-video-player />
              {!useYoutube && (
                <video
                  ref={videoRef}
                  className="video-file"
                  data-video-file
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                  poster={posterUrl}
                  aria-hidden="true"
                  tabIndex={-1}
                  onPlaying={() => setPosterHidden(true)}
                  onError={() => setUseYoutube(true)}
                >
                  <source
                    src={mp4Url}
                    type="video/mp4"
                    onError={() => setUseYoutube(true)}
                  />
                </video>
              )}
            </div>

            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              className="video-poster"
              src={posterUrl}
              alt=""
              width={1280}
              height={452}
              decoding="async"
            />

            <button
              type="button"
              className="video-hit"
              data-video-toggle
              data-cursor-label={
                soundOn
                  ? locale === 'en'
                    ? 'Mute'
                    : 'Silencio'
                  : locale === 'en'
                    ? 'Sound'
                    : 'Sonido'
              }
              tabIndex={-1}
              aria-hidden="true"
              onClick={toggleSound}
            />

            <div className="video-ctrl mono">
              <button
                type="button"
                className="video-btn"
                data-video-sound
                aria-pressed={soundOn}
                aria-label={
                  soundOn
                    ? locale === 'en'
                      ? 'Mute audio'
                      : 'Quitar sonido'
                    : locale === 'en'
                      ? 'Enable audio'
                      : 'Activar sonido'
                }
                onClick={toggleSound}
              >
                <i aria-hidden="true" />
                {locale === 'en' ? 'Sound' : 'Sonido'}
              </button>
              <button
                type="button"
                className="video-btn"
                data-video-play
                aria-label={
                  isMoving
                    ? locale === 'en'
                      ? 'Pause video'
                      : 'Pausar el vídeo'
                    : locale === 'en'
                      ? 'Play video'
                      : 'Reproducir el vídeo'
                }
                onClick={togglePlay}
              >
                <Icon name={isMoving ? 'i-pause' : 'i-play'} className="ic" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

/* ============================================================================
   6. Cycle 10×3 Curriculum Mosaic + Expandable Annual Guía Docente (Proposal #2)
   ============================================================================ */

export type MosaicSubjectTile = {
  id: number | string
  nombre: string
  horas: number
  horasTotales?: number | null
  ects?: number | null
  resumenIngles?: string | null
  isLead?: boolean
  col: string
  row: string
  s: number
  n: number
  isNarrow: boolean
  guiaDocente?: {
    id: number | string
    presentacion?: string | null
    resumenIngles?: string | null
    bibliografia?: string | null
    docentes?: string[]
    unidades?: { numero?: number | null; titulo: string; horasEstimadas?: number | null }[]
    evaluacion?: { instrumento: string; ponderacion: number }[]
    pdfUrl?: string | null
  } | null
}

export function CycleMosaicYear({
  title,
  hoursLabel,
  tiles,
  locale = 'es',
}: {
  title: string
  hoursLabel: string
  tiles: MosaicSubjectTile[]
  locale?: Locale
}) {
  const [selectedId, setSelectedId] = useState<number | string | null>(null)
  const selected = useMemo(
    () => tiles.find((t) => t.id === selectedId) ?? null,
    [tiles, selectedId],
  )

  return (
    <div className="plan-year">
      <h3 className="plan-year-title">
        <span>{title}</span>
        <span className="mono">{hoursLabel}</span>
      </h3>

      <ul className="mosaic" data-stair aria-label={title}>
        {tiles.map((t) => {
          const isOpen = selectedId === t.id
          return (
            <li
              key={t.id}
              className={`tile${t.isLead ? ' is-lead' : ''}${t.isNarrow ? ' is-narrow' : ''}${isOpen ? ' is-open' : ''}`}
              style={{
                ['--col' as string]: t.col,
                ['--row' as string]: t.row,
                ['--s' as string]: t.s,
                ['--n' as string]: t.n,
                padding: 0,
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedId((cur) => (cur === t.id ? null : t.id))
                  window.requestAnimationFrame(() => window.ScrollTrigger?.refresh?.())
                }}
                aria-expanded={isOpen}
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: 6,
                  width: '100%',
                  height: '100%',
                  minHeight: 'inherit',
                  padding: t.isNarrow ? '10px 8px 12px' : '10px 12px 12px',
                  textAlign: 'left',
                }}
              >
                <span className="tile-top">
                  <span className="tile-sq" aria-hidden="true" />
                  <span className="mono tile-h">
                    {t.horas} h{t.guiaDocente ? ' · Guía' : ''}
                  </span>
                </span>
                <span className="tile-name">{t.nombre}</span>
              </button>
            </li>
          )
        })}
      </ul>

      {selected && (
        <div className="guia-panel" role="region" aria-label={selected.nombre}>
          <div className="guia-panel-head">
            <div>
              <p className="mono muted">
                {selected.horas} h/semana
                {selected.horasTotales ? ` · ${selected.horasTotales} h totales` : ''}
                {selected.ects ? ` · ${selected.ects} ECTS` : ''}
                {selected.guiaDocente
                  ? ' · Guía docente validada por Jefatura'
                  : ' · Ficha curricular oficial'}
              </p>
              <h4 className="guia-panel-title">{selected.nombre}</h4>
            </div>
            <button
              type="button"
              className="mono"
              onClick={() => setSelectedId(null)}
              aria-label={locale === 'en' ? 'Close subject detail' : 'Cerrar detalle de asignatura'}
              style={{ padding: '6px 10px', border: '1px solid var(--ink)' }}
            >
              {locale === 'en' ? 'Close ×' : 'Cerrar ×'}
            </button>
          </div>

          {selected.guiaDocente?.presentacion && (
            <p style={{ fontSize: 16, lineHeight: '24px', maxWidth: '68ch', marginBottom: 14 }}>
              {selected.guiaDocente.presentacion}
            </p>
          )}

          {(selected.guiaDocente?.resumenIngles || selected.resumenIngles) && (
            <p
              style={{
                fontSize: 14,
                lineHeight: '21px',
                color: 'var(--muted)',
                maxWidth: '68ch',
                marginBottom: 14,
              }}
            >
              <strong className="mono" style={{ color: 'var(--ink)' }}>
                Erasmus+ EN:{' '}
              </strong>
              {selected.guiaDocente?.resumenIngles || selected.resumenIngles}
            </p>
          )}

          {selected.guiaDocente?.docentes && selected.guiaDocente.docentes.length > 0 && (
            <p className="mono" style={{ marginBottom: 12 }}>
              <span className="muted">Profesorado: </span>
              {selected.guiaDocente.docentes.join(', ')}
            </p>
          )}

          {selected.guiaDocente?.unidades && selected.guiaDocente.unidades.length > 0 && (
            <div style={{ marginTop: 12 }}>
              <p className="mono muted" style={{ marginBottom: 6 }}>
                Unidades didácticas
              </p>
              <ol style={{ paddingLeft: 20, fontSize: 15, lineHeight: '22px' }}>
                {selected.guiaDocente.unidades.map((u, idx) => (
                  <li key={idx}>
                    {u.titulo}
                    {u.horasEstimadas ? ` (${u.horasEstimadas} h)` : ''}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {selected.guiaDocente?.evaluacion && selected.guiaDocente.evaluacion.length > 0 && (
            <div style={{ marginTop: 14 }}>
              <p className="mono muted">Criterios de calificación (100%)</p>
              <div className="guia-weights">
                {selected.guiaDocente.evaluacion.map((ev, idx) => (
                  <span key={idx} className="guia-weight-chip">
                    {ev.instrumento}: <strong>{ev.ponderacion}%</strong>
                  </span>
                ))}
              </div>
            </div>
          )}

          {selected.guiaDocente?.pdfUrl && (
            <div style={{ marginTop: 16 }}>
              <a className="doc-btn" href={selected.guiaDocente.pdfUrl}>
                <Icon name="i-doc" className="ic" />
                Descargar guía docente (PDF)
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

/* ============================================================================
   7. Cycle Student Projects Grid Filterable by Career Path
   ============================================================================ */

export type ProjectCardItem = {
  id: number | string
  titulo: string
  href: string
  categoria: string
  autoria: string
  salidas: string[]
  imgUrl: string | null
  isPortrait?: boolean
  tokenColor?: string
}

export function CycleProjectsFilterGrid({
  projects,
  salidas,
  allProjectsHref,
  locale = 'es',
}: {
  projects: ProjectCardItem[]
  salidas: string[]
  allProjectsHref: string
  locale?: Locale
}) {
  const [filter, setFilter] = useState<string>('all')
  const [showAll, setShowAll] = useState(false)

  const counts = useMemo(() => {
    const map = new Map<string, number>()
    for (const s of salidas) {
      map.set(
        s,
        projects.filter((p) => p.salidas.some((ps) => ps.toLowerCase() === s.toLowerCase())).length,
      )
    }
    return map
  }, [projects, salidas])

  const filtered = useMemo(() => {
    if (filter === 'all') return projects
    return projects.filter((p) =>
      p.salidas.some((ps) => ps.toLowerCase() === filter.toLowerCase()),
    )
  }, [projects, filter])

  const visible = showAll ? filtered : filtered.slice(0, 12)
  const activeSalidas = salidas.filter((s) => (counts.get(s) ?? 0) > 0)

  return (
    <>
      {activeSalidas.length > 0 && (
        <div className="work-filter">
          <p className="mono work-filter-label">
            {locale === 'en' ? 'Filter by career path' : 'Filtra por salida profesional'}
          </p>
          <div
            className="work-filter-list"
            role="group"
            aria-label={locale === 'en' ? 'Career paths' : 'Salidas profesionales'}
          >
            <button
              type="button"
              aria-pressed={filter === 'all'}
              onClick={() => {
                setFilter('all')
                setShowAll(false)
                window.requestAnimationFrame(() => window.ScrollTrigger?.refresh?.())
              }}
            >
              {locale === 'en' ? 'All' : 'Todas'}
              <sup>{projects.length}</sup>
            </button>
            {activeSalidas.map((s) => (
              <button
                key={s}
                type="button"
                aria-pressed={filter === s}
                onClick={() => {
                  setFilter(s)
                  setShowAll(false)
                  window.requestAnimationFrame(() => window.ScrollTrigger?.refresh?.())
                }}
              >
                {s}
                <sup>{counts.get(s) ?? 0}</sup>
              </button>
            ))}
          </div>
        </div>
      )}

      <p className="mono work-slug">
        <span>
          {filter === 'all'
            ? locale === 'en'
              ? 'All career paths'
              : 'Todas las salidas profesionales'
            : filter}
        </span>
        <span aria-live="polite">
          {visible.length} {locale === 'en' ? 'of' : 'de'} {filtered.length}{' '}
          {locale === 'en' ? 'projects' : 'proyectos'}
        </span>
      </p>

      <div className="by work-grid" data-work>
        {visible.map((p) => (
          <Link
            key={p.id}
            className={`by-item${p.isPortrait ? ' is-portrait' : ''}`}
            href={p.href}
            data-cursor-label={locale === 'en' ? 'View' : 'Ver'}
          >
            <span className="mono by-cat">{p.categoria}</span>
            <figure data-pixel>
              {p.imgUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={p.imgUrl} alt="" loading="lazy" />
              ) : (
                <div
                  className="by-placeholder"
                  style={{
                    ['--c' as string]: TOKEN_CSS[p.tokenColor || 'orange'] || 'var(--tint)',
                  }}
                >
                  <span className="mono">Artediez</span>
                  <strong>{p.titulo}</strong>
                </div>
              )}
            </figure>
            <h3 className="by-title">{p.titulo}</h3>
            {p.autoria && <p className="by-author">{p.autoria}</p>}
          </Link>
        ))}
      </div>

      <div className="work-foot">
        {!showAll && filtered.length > 12 && (
          <button
            type="button"
            className="btn btn-line"
            onClick={() => {
              setShowAll(true)
              window.requestAnimationFrame(() => window.ScrollTrigger?.refresh?.())
            }}
          >
            {locale === 'en'
              ? `Show all ${filtered.length} projects`
              : `Ver los ${filtered.length} proyectos`}
          </button>
        )}
        <Link className="link-arrow" href={allProjectsHref}>
          {locale === 'en' ? 'All school projects' : 'Todos los proyectos de la escuela'}{' '}
          <span aria-hidden="true">
            <Icon name="i-arr" className="ic" />
          </span>
        </Link>
      </div>
    </>
  )
}

/* ============================================================================
   8. Procedures Index Live Search (/acceso-y-tramites) & Tabs & Copy Button
   ============================================================================ */

export type TramiteListItem = {
  id: number | string
  titulo: string
  resumen: string
  momentoCurso: string
  plazoTexto: string
  href: string
}

export type ImpresoListItem = {
  id: number | string
  numero: string
  titulo: string
  href: string
}

export function TramitesSearchSections({
  initialQuery = '',
  groups,
  impresos,
  locale = 'es',
}: {
  initialQuery?: string
  groups: { key: string; code: string; title: string; items: TramiteListItem[] }[]
  impresos: ImpresoListItem[]
  locale?: Locale
}) {
  const [q, setQ] = useState(initialQuery)
  const norm = q.trim().toLowerCase()

  const filteredGroups = useMemo(() => {
    if (!norm) return groups
    return groups
      .map((g) => ({
        ...g,
        items: g.items.filter(
          (it) =>
            it.titulo.toLowerCase().includes(norm) ||
            it.resumen.toLowerCase().includes(norm) ||
            it.plazoTexto.toLowerCase().includes(norm),
        ),
      }))
      .filter((g) => g.items.length > 0)
  }, [groups, norm])

  const filteredImpresos = useMemo(() => {
    if (!norm) return impresos
    return impresos.filter(
      (imp) =>
        imp.titulo.toLowerCase().includes(norm) || imp.numero.toLowerCase().includes(norm),
    )
  }, [impresos, norm])

  const totalMatches =
    filteredGroups.reduce((acc, g) => acc + g.items.length, 0) + filteredImpresos.length

  return (
    <>
      <div style={{ paddingInline: 'var(--side)', marginBottom: 24 }}>
        <div className="page-intro-grid">
          <div className="page-intro-side">
            <label htmlFor="tramite-search" className="mono muted">
              {locale === 'en' ? 'Quick search' : 'Buscador de trámites'}
            </label>
          </div>
          <div className="page-intro-main">
            <div className="search-box">
              <input
                id="tramite-search"
                type="search"
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder={
                  locale === 'en'
                    ? 'Search procedure or form: enrolment, scholarship, certificate…'
                    : 'Busca un trámite o impreso: matrícula, beca, convalidación, título…'
                }
              />
              {q && (
                <button type="button" onClick={() => setQ('')}>
                  {locale === 'en' ? 'Clear' : 'Limpiar'}
                </button>
              )}
            </div>

            <nav className="jump-bar mono" aria-label="Momentos del curso">
              {groups.map((g) => (
                <a key={g.key} href={`#grupo-${g.key}`}>
                  {g.code} {g.title}
                </a>
              ))}
              {impresos.length > 0 && <a href="#grupo-impresos">06 Impresos</a>}
            </nav>
          </div>
        </div>
      </div>

      {norm && totalMatches === 0 && (
        <div className="empty-state">
          <h2>
            {locale === 'en'
              ? `No procedures match “${q}”`
              : `No hay trámites ni impresos para «${q}»`}
          </h2>
          <p className="muted">
            Prueba con otra palabra clave o escribe directamente a Secretaría indicando tu ciclo.
          </p>
          <div className="empty-exits">
            <button type="button" className="btn btn-ink" onClick={() => setQ('')}>
              Ver todos los trámites
            </button>
            <a className="btn btn-line" href="mailto:escuela@artediez.es">
              Escribir a escuela@artediez.es
            </a>
          </div>
        </div>
      )}

      {filteredGroups.map((g) => (
        <section
          key={g.key}
          id={`grupo-${g.key}`}
          className="sec-ruled"
          aria-labelledby={`h-${g.key}`}
        >
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule" id={`h-${g.key}`}>
                {g.code} — {g.title}
              </h2>
            </div>
            <div className="sec-ruled-main">
              <div className="ruled-list">
                {g.items.map((it) => (
                  <Link key={it.id} href={it.href} className="ruled-row">
                    <div>
                      <span className="ruled-row-title">{it.titulo}</span>
                      {it.resumen && <span className="ruled-row-sub">{it.resumen}</span>}
                    </div>
                    <span className="mono muted" style={{ whiteSpace: 'nowrap' }}>
                      {it.plazoTexto || 'Consultar'}{' '}
                      <Icon name="i-arr" className="ic" />
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>
      ))}

      {filteredImpresos.length > 0 && (
        <section id="grupo-impresos" className="sec-ruled" aria-labelledby="h-impresos">
          <div className="sec-ruled-grid">
            <div className="sec-ruled-side">
              <h2 className="eyebrow dark rule" id="h-impresos">
                06 — {locale === 'en' ? 'Official forms' : 'Impresos'}
              </h2>
            </div>
            <div className="sec-ruled-main">
              <div className="doc-grid">
                {filteredImpresos.map((imp) => (
                  <a key={imp.id} href={imp.href} className="doc-btn">
                    {imp.numero && <span className="mono doc-btn-num">Nº {imp.numero}</span>}
                    <Icon name="i-doc" className="ic" />
                    <span>{imp.titulo}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  )
}

export function ProcedureCaseTabs({
  cases,
}: {
  cases: { id: string; title: string; content: React.ReactNode }[]
}) {
  const [active, setActive] = useState(0)
  if (!cases.length) return null

  return (
    <div>
      <div className="case-tabs-nav" role="tablist">
        {cases.map((c, idx) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            id={`tab-${c.id}`}
            aria-controls={`panel-${c.id}`}
            aria-selected={active === idx}
            className="case-tab-btn"
            onClick={() => setActive(idx)}
          >
            {c.title}
          </button>
        ))}
      </div>
      {cases.map((c, idx) => (
        <div
          key={c.id}
          role="tabpanel"
          id={`panel-${c.id}`}
          aria-labelledby={`tab-${c.id}`}
          hidden={active !== idx}
        >
          {c.content}
        </div>
      ))}
    </div>
  )
}

export function CopyTextButton({
  textToCopy,
  label = 'Copiar',
  copiedLabel = 'Copiado ✓',
  useCurrentUrl = false,
  className = 'subject-btn',
}: {
  textToCopy?: string
  label?: string
  copiedLabel?: string
  useCurrentUrl?: boolean
  className?: string
}) {
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    const target =
      useCurrentUrl && typeof window !== 'undefined' ? window.location.href : textToCopy || ''
    if (!target) return
    try {
      await navigator.clipboard.writeText(target)
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2200)
    } catch {
      setCopied(false)
    }
  }

  return (
    <button
      type="button"
      className={className}
      data-copied={copied ? 'true' : undefined}
      onClick={handleCopy}
    >
      {copied ? copiedLabel : label}
    </button>
  )
}

/* ============================================================================
   9. Narrative Escuela Street Plate & Year Index (/escuela#historia)
   ============================================================================ */

export function EscuelaHistoryHud({
  chapters,
}: {
  chapters: { id: string; anio: string; placaCalle: string }[]
}) {
  const [activeId, setActiveId] = useState(chapters[0]?.id ?? '')
  const [away, setAway] = useState(false)

  useEffect(() => {
    if (!chapters.length || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible[0]?.target?.id) {
          setActiveId(visible[0].target.id)
        }
      },
      { rootMargin: '-25% 0px -50% 0px', threshold: 0.05 },
    )
    for (const ch of chapters) {
      const el = document.getElementById(ch.id)
      if (el) io.observe(el)
    }

    const footer = document.getElementById('footer')
    let footerIo: IntersectionObserver | null = null
    if (footer) {
      footerIo = new IntersectionObserver(
        (entries) => setAway(Boolean(entries[0]?.isIntersecting)),
        { threshold: 0.08 },
      )
      footerIo.observe(footer)
    }

    return () => {
      io.disconnect()
      footerIo?.disconnect()
    }
  }, [chapters])

  if (!chapters.length) return null
  const current = chapters.find((c) => c.id === activeId) ?? chapters[0]

  return (
    <>
      <div className={`street-plate${away ? ' is-away' : ''}`} aria-live="polite">
        <span>{current.placaCalle}</span>
      </div>
      <nav
        className={`year-index mono${away ? ' is-away' : ''}`}
        aria-label="Capítulos de historia"
      >
        <ol>
          {chapters.map((ch) => (
            <li key={ch.id}>
              <a
                href={`#${ch.id}`}
                aria-current={ch.id === activeId ? 'true' : undefined}
              >
                {ch.anio}
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </>
  )
}

/* ============================================================================
   10. Interactive Weekly Schedule Explorer (/estudiantes/horarios — Proposal #1)
   ============================================================================ */

export type PublicScheduleGroup = {
  id: number | string
  etiquetaGrupo: string
  cicloNombre: string
  familiaSlug: string
  familiaNombre: string
  cursoNumero: string
  turno: 'manana' | 'tarde'
  aulaBase?: string | null
  pdfUrl?: string | null
  sesiones: {
    dia: string
    tramoCodigo: string
    subgrupo: string
    moduloNombre: string
    espacioCodigo?: string | null
    docenteNombre?: string | null
    nota?: string | null
  }[]
}

const DIAS = [
  { key: 'L', label: 'Lunes' },
  { key: 'M', label: 'Martes' },
  { key: 'X', label: 'Miércoles' },
  { key: 'J', label: 'Jueves' },
  { key: 'V', label: 'Viernes' },
]

export function ScheduleExplorer({
  grupos,
  tramosManana = DEFAULT_TRAMOS_MANANA,
  tramosTarde = DEFAULT_TRAMOS_TARDE,
}: {
  grupos: PublicScheduleGroup[]
  tramosManana?: typeof DEFAULT_TRAMOS_MANANA
  tramosTarde?: typeof DEFAULT_TRAMOS_TARDE
}) {
  const [turnoFilter, setTurnoFilter] = useState<'todos' | 'manana' | 'tarde'>('todos')
  const [selectedId, setSelectedId] = useState<string>(String(grupos[0]?.id ?? ''))

  const filtered = useMemo(() => {
    return grupos.filter((g) => turnoFilter === 'todos' || g.turno === turnoFilter)
  }, [grupos, turnoFilter])

  const activeGroup = useMemo(() => {
    return filtered.find((g) => String(g.id) === selectedId) ?? filtered[0] ?? null
  }, [filtered, selectedId])

  if (!grupos.length) return null

  const tramos =
    activeGroup?.turno === 'tarde'
      ? tramosTarde.length
        ? tramosTarde
        : DEFAULT_TRAMOS_TARDE
      : tramosManana.length
        ? tramosManana
        : DEFAULT_TRAMOS_MANANA

  return (
    <div>
      <div className="filter-stack" style={{ marginTop: 0 }}>
        <div className="filter-row">
          <span className="mono filter-row-label">Turno</span>
          <div className="filter-links">
            {(
              [
                ['todos', `Todos (${grupos.length})`],
                ['manana', `Mañana (${grupos.filter((g) => g.turno === 'manana').length})`],
                ['tarde', `Tarde (${grupos.filter((g) => g.turno === 'tarde').length})`],
              ] as const
            ).map(([val, label]) => (
              <button
                key={val}
                type="button"
                aria-pressed={turnoFilter === val}
                onClick={() => {
                  setTurnoFilter(val)
                  const first = grupos.find((g) => val === 'todos' || g.turno === val)
                  if (first) setSelectedId(String(first.id))
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="ed-field" style={{ maxWidth: 460 }}>
          <label htmlFor="horario-grupo-select">Grupo matriculado (Lunes a Viernes)</label>
          <select
            id="horario-grupo-select"
            value={String(activeGroup?.id ?? '')}
            onChange={(e) => setSelectedId(e.target.value)}
          >
            {filtered.map((g) => (
              <option key={g.id} value={String(g.id)}>
                {g.etiquetaGrupo} — {g.cicloNombre} ({g.cursoNumero}º ·{' '}
                {g.turno === 'tarde' ? 'Tarde' : 'Mañana'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {activeGroup && (
        <div style={{ marginTop: 24 }}>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              gap: 16,
            }}
          >
            <div>
              <p className="mono muted">
                {activeGroup.familiaNombre} ·{' '}
                {activeGroup.turno === 'tarde'
                  ? 'Turno de tarde (14:15 – 21:15 h)'
                  : 'Turno de mañana (08:15 – 15:15 h)'}
                {activeGroup.aulaBase ? ` · Aula base ${activeGroup.aulaBase}` : ''}
              </p>
              <h3 style={{ fontSize: 28, lineHeight: '34px', fontWeight: 500, marginTop: 4 }}>
                Grupo {activeGroup.etiquetaGrupo} · {activeGroup.cicloNombre}
              </h3>
            </div>
            {activeGroup.pdfUrl && (
              <a href={activeGroup.pdfUrl} className="doc-btn">
                <Icon name="i-doc" className="ic" />
                Descargar horario oficial (PDF)
              </a>
            )}
          </div>

          <div className="sched-wrap">
            <table className="sched-table">
              <thead>
                <tr>
                  <th scope="col">Tramo</th>
                  {DIAS.map((d) => (
                    <th key={d.key} scope="col">
                      {d.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tramos.map((tr) => {
                  if (!tr.esLectivo) {
                    return (
                      <tr key={tr.codigo} className="sched-recreo">
                        <td className="mono">
                          {tr.inicio}–{tr.fin}
                        </td>
                        <td colSpan={5}>{tr.etiqueta}</td>
                      </tr>
                    )
                  }
                  return (
                    <tr key={tr.codigo}>
                      <td className="sched-slot-col mono">
                        <strong>{tr.codigo}</strong>
                        <br />
                        {tr.inicio}–{tr.fin}
                      </td>
                      {DIAS.map((d) => {
                        const hits = activeGroup.sesiones.filter(
                          (s) => s.dia === d.key && s.tramoCodigo === tr.codigo,
                        )
                        return (
                          <td key={d.key}>
                            {hits.length === 0 ? (
                              <span className="muted">—</span>
                            ) : (
                              hits.map((h, idx) => (
                                <div key={idx} className="sched-cell-item">
                                  {h.subgrupo && h.subgrupo !== 'completo' && (
                                    <span className="sched-badge mono">{h.subgrupo}</span>
                                  )}
                                  <strong>{h.moduloNombre}</strong>
                                  {(h.espacioCodigo || h.docenteNombre || h.nota) && (
                                    <span className="sched-aula">
                                      {[h.espacioCodigo, h.docenteNombre, h.nota]
                                        .filter(Boolean)
                                        .join(' · ')}
                                    </span>
                                  )}
                                </div>
                              ))
                            )}
                          </td>
                        )
                      })}
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}

/* ============================================================================
   11. Academic Calendar Filter (/estudiantes/calendario — Proposal #4)
   ============================================================================ */

export type CalendarMilestoneItem = {
  id: number | string
  titulo: string
  tipo: string
  regimenAplicable: string
  fechaTexto: string
  descripcion?: string | null
}

export function CalendarioExplorer({ hitos }: { hitos: CalendarMilestoneItem[] }) {
  const [plan, setPlan] = useState<'todos' | 'loe' | 'logse'>('todos')

  const filtered = useMemo(() => {
    if (plan === 'todos') return hitos
    return hitos.filter(
      (h) =>
        h.regimenAplicable === 'todos' ||
        (plan === 'loe' && h.regimenAplicable === 'solo-loe') ||
        (plan === 'logse' && h.regimenAplicable === 'solo-logse'),
    )
  }, [hitos, plan])

  if (!hitos.length) return null

  return (
    <div>
      <div className="filter-stack" style={{ marginTop: 0, marginBottom: 24 }}>
        <div className="filter-row">
          <span className="mono filter-row-label">Plan</span>
          <div className="filter-links">
            <button
              type="button"
              aria-pressed={plan === 'todos'}
              onClick={() => setPlan('todos')}
            >
              Todos los hitos ({hitos.length})
            </button>
            <button
              type="button"
              aria-pressed={plan === 'loe'}
              onClick={() => setPlan('loe')}
            >
              Ciclos LOE
            </button>
            <button
              type="button"
              aria-pressed={plan === 'logse'}
              onClick={() => setPlan('logse')}
            >
              Ciclos LOGSE y Proyecto final
            </button>
          </div>
        </div>
      </div>

      <div className="ruled-list">
        {filtered.map((h) => (
          <div key={h.id} className="ruled-row">
            <div>
              <span className="ruled-row-title">{h.titulo}</span>
              {h.descripcion && <span className="ruled-row-sub">{h.descripcion}</span>}
            </div>
            <span className="mono" style={{ whiteSpace: 'nowrap' }}>
              {h.fechaTexto}
              {h.regimenAplicable !== 'todos' && (
                <span className="muted">
                  {' '}
                  · {h.regimenAplicable === 'solo-logse' ? 'LOGSE' : 'LOE'}
                </span>
              )}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

/* ============================================================================
   12. Moderated Public Forms (/empresas & /proyectos — Proposal #5)
   ============================================================================ */

export function EmpresaOfertaForm({
  familias,
}: {
  familias: { id: number | string; nombre: string }[]
}) {
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  const [msg, setMsg] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const form = e.currentTarget
    setStatus('sending')
    try {
      const famId = fd.get('familiaId') ? Number(fd.get('familiaId')) : undefined
      const res = await fetch('/api/v1.5/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'empresa',
          empresa: fd.get('empresa'),
          contactoNombre: fd.get('contactoNombre'),
          contactoEmail: fd.get('contactoEmail'),
          webEmpresa: fd.get('webEmpresa'),
          tipoOferta: fd.get('tipoOferta'),
          tituloPuesto: fd.get('tituloPuesto'),
          descripcion: `[Modalidad: ${fd.get('modalidad') || 'presencial'}${famId ? ` · Familia #${famId}` : ''}] ${fd.get('descripcionTexto')}`,
          consentimiento: fd.get('consentimiento') === 'on',
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'No se pudo enviar la propuesta.')
      setStatus('ok')
      setMsg(json.message)
      form.reset()
    } catch (err) {
      setStatus('err')
      setMsg(err instanceof Error ? err.message : 'Error al enviar el formulario.')
    }
  }

  return (
    <form className="ed-form" onSubmit={onSubmit}>
      <div className="ed-form-row">
        <div className="ed-field">
          <label htmlFor="emp-nombre">Empresa o estudio *</label>
          <input id="emp-nombre" name="empresa" required />
        </div>
        <div className="ed-field">
          <label htmlFor="emp-web">Sitio web</label>
          <input id="emp-web" name="webEmpresa" type="url" placeholder="https://" />
        </div>
      </div>

      <div className="ed-form-row">
        <div className="ed-field">
          <label htmlFor="emp-contacto">Persona de contacto *</label>
          <input id="emp-contacto" name="contactoNombre" required />
        </div>
        <div className="ed-field">
          <label htmlFor="emp-email">Correo electrónico *</label>
          <input id="emp-email" name="contactoEmail" type="email" required />
        </div>
      </div>

      <div className="ed-form-row">
        <div className="ed-field">
          <label htmlFor="emp-tipo">Tipo de propuesta *</label>
          <select id="emp-tipo" name="tipoOferta" defaultValue="convenio-fct">
            <option value="convenio-fct">Acoger estudiantes en prácticas (FFE / FCT)</option>
            <option value="empleo">Publicar oferta de empleo o bolsa</option>
            <option value="extracurricular">Prácticas extracurriculares o proyecto de aula</option>
          </select>
        </div>
        <div className="ed-field">
          <label htmlFor="emp-familia">Familia profesional</label>
          <select id="emp-familia" name="familiaId" defaultValue="">
            <option value="">Cualquier familia</option>
            {familias.map((f) => (
              <option key={f.id} value={String(f.id)}>
                {f.nombre}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="ed-form-row">
        <div className="ed-field">
          <label htmlFor="emp-puesto">Puesto o perfil buscado *</label>
          <input
            id="emp-puesto"
            name="tituloPuesto"
            required
            placeholder="Ej. Diseñador/a editorial junior o prácticas"
          />
        </div>
        <div className="ed-field">
          <label htmlFor="emp-modalidad">Modalidad</label>
          <select id="emp-modalidad" name="modalidad" defaultValue="presencial">
            <option value="presencial">Presencial (Madrid)</option>
            <option value="hibrido">Híbrida</option>
            <option value="remoto">Remota</option>
          </select>
        </div>
      </div>

      <div className="ed-field">
        <label htmlFor="emp-desc">Descripción de tareas y horario *</label>
        <textarea id="emp-desc" name="descripcionTexto" required />
      </div>

      <label className="ed-check">
        <input type="checkbox" name="consentimiento" required />
        <span>
          Acepto el tratamiento de estos datos por la Escuela de Arte Número Diez para gestionar el
          convenio de prácticas o la oferta en la bolsa de empleo.
        </span>
      </label>

      <div>
        <button type="submit" className="btn btn-ink" disabled={status === 'sending'}>
          {status === 'sending' ? 'Enviando…' : 'Enviar propuesta al departamento'}
        </button>
      </div>

      {msg && (
        <p className={`ed-form-status${status === 'err' ? ' is-err' : ''}`} role="status">
          {msg}
        </p>
      )}
    </form>
  )
}

export function ProyectoSubmitForm({
  ciclos,
}: {
  ciclos: { id: number | string; nombre: string }[]
}) {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<'idle' | 'sending' | 'ok' | 'err'>('idle')
  const [msg, setMsg] = useState('')

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const form = e.currentTarget
    setStatus('sending')
    try {
      const res = await fetch('/api/v1.5/forms', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          kind: 'proyecto',
          titulo: fd.get('titulo'),
          programaId: Number(fd.get('programaId')),
          creditosTexto: fd.get('estudianteNombre'),
          fotografo: fd.get('tutorDocente'),
          portfolioUrl: fd.get('urlExterna'),
          resumen: fd.get('descripcionTexto'),
          consentimientoRegistrado: fd.get('consentimientoRegistrado') === 'on',
        }),
      })
      const json = await res.json()
      if (!res.ok) throw new Error(json.error || 'No se pudo registrar el proyecto.')
      setStatus('ok')
      setMsg(json.message)
      form.reset()
    } catch (err) {
      setStatus('err')
      setMsg(err instanceof Error ? err.message : 'Error al enviar el proyecto.')
    }
  }

  return (
    <div>
      <button
        type="button"
        className="btn btn-line"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {open ? 'Cerrar formulario ×' : 'Enviar proyecto de estudiante →'}
      </button>

      {open && (
        <form className="ed-form" style={{ marginTop: 20 }} onSubmit={onSubmit}>
          <div className="ed-form-row">
            <div className="ed-field">
              <label htmlFor="pr-titulo">Título del proyecto *</label>
              <input id="pr-titulo" name="titulo" required />
            </div>
            <div className="ed-field">
              <label htmlFor="pr-ciclo">Ciclo formativo *</label>
              <select id="pr-ciclo" name="programaId" required defaultValue="">
                <option value="" disabled>
                  Selecciona tu ciclo
                </option>
                {ciclos.map((c) => (
                  <option key={c.id} value={String(c.id)}>
                    {c.nombre}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="ed-form-row">
            <div className="ed-field">
              <label htmlFor="pr-autor">Autoría (estudiante) *</label>
              <input id="pr-autor" name="estudianteNombre" required />
            </div>
            <div className="ed-field">
              <label htmlFor="pr-tutor">Tutor/a docente</label>
              <input id="pr-tutor" name="tutorDocente" />
            </div>
          </div>

          <div className="ed-field">
            <label htmlFor="pr-url">Enlace a portfolio o vídeo (opcional)</label>
            <input id="pr-url" name="urlExterna" type="url" placeholder="https://" />
          </div>

          <div className="ed-field">
            <label htmlFor="pr-desc">Memoria breve del proyecto *</label>
            <textarea id="pr-desc" name="descripcionTexto" required />
          </div>

          <label className="ed-check">
            <input type="checkbox" name="consentimientoRegistrado" required />
            <span>
              Autorizo a la Escuela de Arte Número Diez (Artediez) a publicar este trabajo con fines
              académicos y culturales, conservando mi autoría moral.
            </span>
          </label>

          <div>
            <button type="submit" className="btn btn-ink" disabled={status === 'sending'}>
              {status === 'sending' ? 'Enviando borrador…' : 'Enviar para revisión departamental'}
            </button>
          </div>

          {msg && (
            <p className={`ed-form-status${status === 'err' ? ' is-err' : ''}`} role="status">
              {msg}
            </p>
          )}
        </form>
      )}
    </div>
  )
}
