'use client'

import { toast, useAuth, useConfig, useLocale, useRouteTransition } from '@payloadcms/ui'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import './index.scss'

type AdminUser = {
  id: number | string
  email?: string
  nombre?: string | null
  roles?: string[]
  collection?: string
}

const initials = (u: AdminUser) => {
  const base = (u.nombre || u.email || '?').trim()
  const parts = base.split(/[\s@._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '?') + (u.nombre ? (parts[1]?.[0] ?? '') : '')).toUpperCase()
}

/**
 * Account menu in the admin header (top right): one control for who is signed in and which language
 * is being edited. The trigger shows the initials, the name and the editing locale (ES/EN); the menu
 * holds the locale switch, "Mi cuenta" and "Cerrar sesión". Replaces Payload's bare avatar link,
 * its separate locale popup (hidden in custom.scss) and the logout icon at the foot of the sidebar.
 */
export function AccountMenu() {
  const { user, logOut } = useAuth<AdminUser>()
  const { config } = useConfig()
  const router = useRouter()
  const locale = useLocale()
  const { startRouteTransition } = useRouteTransition()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const menuId = useId()

  const adminRoute = config.routes.admin
  const apiRoute = config.routes.api

  useEffect(() => {
    if (!open) return
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false)
        rootRef.current?.querySelector<HTMLButtonElement>('.adz-account__trigger')?.focus()
      }
    }
    document.addEventListener('pointerdown', onDown)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('pointerdown', onDown)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!user) return null

  const handleLogout = async () => {
    setBusy(true)
    try {
      await logOut()
      // logOut() clears local state even if the server rejects the request, so check that the
      // session cookie is really gone before reporting success.
      const res = await fetch(`${apiRoute}/${user.collection ?? 'users'}/me`, {
        credentials: 'include',
      })
      const me = res.ok ? await res.json() : null
      if (me?.user) {
        toast.error('No se ha podido cerrar la sesión. Recarga la página e inténtalo de nuevo.')
        setBusy(false)
        return
      }
      toast.success('Sesión cerrada')
      router.push(`${adminRoute}/login`)
      router.refresh()
    } catch {
      toast.error('No se ha podido cerrar la sesión.')
      setBusy(false)
    }
  }

  const role = user.roles?.[0]
  const locales = config.localization ? config.localization.locales : []
  const defaultLocale = config.localization ? config.localization.defaultLocale : undefined

  // Same as Payload's own locale popup: keep the query string, change ?locale=
  const switchLocale = (code: string) => {
    setOpen(false)
    if (code === locale?.code) return
    const params = new URLSearchParams(window.location.search)
    params.set('locale', code)
    startRouteTransition(() => router.push(`${window.location.pathname}?${params}`))
  }

  return (
    <div className="adz-account" ref={rootRef}>
      <button
        type="button"
        className="adz-account__trigger"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={menuId}
        onClick={() => setOpen((v) => !v)}
        title={user.email}
      >
        <span className="adz-account__avatar" aria-hidden>
          {initials(user)}
        </span>
        <span className="adz-account__name">{user.nombre || user.email}</span>
        {locale && (
          <span
            className={`adz-account__locale${locale.code !== defaultLocale ? ' adz-account__locale--alt' : ''}`}
            title={`Editando en ${locale.label as string}`}
          >
            {locale.code.toUpperCase()}
          </span>
        )}
        <svg
          className="adz-account__chevron"
          width="12"
          height="12"
          viewBox="0 0 12 12"
          aria-hidden
        >
          <path
            d="M3 4.5 6 7.5 9 4.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
        </svg>
      </button>

      {open && (
        <div className="adz-account__menu" id={menuId} role="menu">
          <div className="adz-account__who">
            <strong>{user.nombre || 'Sin nombre'}</strong>
            <span>{user.email}</span>
            {role && <span className="adz-account__role">{role}</span>}
          </div>
          {locales.length > 1 && (
            <div className="adz-account__section">
              <span className="adz-account__section-label">
                <svg width="14" height="14" viewBox="0 0 16 16" aria-hidden>
                  <circle cx="8" cy="8" r="6" fill="none" stroke="currentColor" strokeWidth="1.4" />
                  <path
                    d="M2 8h12M8 2c1.8 1.7 2.6 3.7 2.6 6S9.8 12.3 8 14M8 2C6.2 3.7 5.4 5.7 5.4 8s.8 4.3 2.6 6"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                  />
                </svg>
                Idioma del contenido
              </span>
              <div className="adz-account__locales" role="group" aria-label="Idioma del contenido">
                {locales.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={l.code === locale?.code}
                    className="adz-account__locale-opt"
                    onClick={() => switchLocale(l.code)}
                  >
                    {typeof l.label === 'string' ? l.label : l.code}
                  </button>
                ))}
              </div>
            </div>
          )}
          <Link
            href={`${adminRoute}/account`}
            role="menuitem"
            className="adz-account__item"
            onClick={() => setOpen(false)}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
              <circle cx="8" cy="5.5" r="2.8" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <path
                d="M2.8 13.5c.8-2.4 2.8-3.6 5.2-3.6s4.4 1.2 5.2 3.6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            </svg>
            Mi cuenta
          </Link>
          <button
            type="button"
            role="menuitem"
            className="adz-account__item adz-account__item--logout"
            onClick={handleLogout}
            disabled={busy}
          >
            <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden>
              <path
                d="M6 2.5H3.5a1 1 0 0 0-1 1v9a1 1 0 0 0 1 1H6M10.5 11 13.5 8l-3-3M13.5 8H6"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {busy ? 'Cerrando sesión…' : 'Cerrar sesión'}
          </button>
        </div>
      )}
    </div>
  )
}

/** Replaces the logout button at the foot of the sidebar; logging out now lives in the account menu. */
export function NoNavLogout() {
  return null
}
