'use client'

import {
  toast,
  useAuth,
  useConfig,
  useLocale,
  useRouteTransition,
  useTheme,
  type Theme,
} from '@payloadcms/ui'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { formatRole } from '../labels'
import './index.scss'

type AdminUser = {
  id: number | string
  email?: string
  nombre?: string | null
  roles?: string[]
  collection?: string
}

type ThemeOption = 'auto' | Theme

const THEME_OPTIONS: { value: ThemeOption; label: string }[] = [
  { value: 'auto', label: 'Auto' },
  { value: 'light', label: 'Claro' },
  { value: 'dark', label: 'Oscuro' },
]

const initials = (u: AdminUser) => {
  const base = (u.nombre || u.email || '?').trim()
  const parts = base.split(/[\s@._-]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '?') + (u.nombre ? (parts[1]?.[0] ?? '') : '')).toUpperCase()
}

/**
 * Account menu in the admin header (top right): consolidates user identity, content editing
 * locale (ES/EN), interface theme (Auto/Claro/Oscuro), "Mi cuenta" and "Cerrar sesión".
 * Replaces Payload's bare avatar link, separate locale popup and sidebar footer logout icon.
 */
export function AccountMenu() {
  const { user, logOut } = useAuth<AdminUser>()
  const { config } = useConfig()
  const router = useRouter()
  const locale = useLocale()
  const { autoMode, setTheme, theme } = useTheme()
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
      // logOut() clears local state even if the server rejects the request; verify the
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

  const roles = user.roles ?? []
  const locales = config.localization ? config.localization.locales : []
  const defaultLocale = config.localization ? config.localization.defaultLocale : undefined
  const activeTheme: ThemeOption = autoMode ? 'auto' : theme

  // Same behaviour as Payload's native locale popup: preserve query params, update ?locale=
  const switchLocale = (code: string) => {
    setOpen(false)
    if (code === locale?.code) return
    const params = new URLSearchParams(window.location.search)
    params.set('locale', code)
    startRouteTransition(() => router.push(`${window.location.pathname}?${params}`))
  }

  // Payload's ThemeProvider accepts 'auto' | 'light' | 'dark' at runtime even though Theme narrows to 'light' | 'dark'.
  const switchTheme = (value: ThemeOption) => {
    setTheme(value as Theme)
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
            title={`Editando en ${typeof locale.label === 'string' ? locale.label : locale.code}`}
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
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open && (
        <div className="adz-account__menu" id={menuId} role="menu">
          <div className="adz-account__who">
            <span className="adz-account__who-avatar" aria-hidden>
              {initials(user)}
            </span>
            <div className="adz-account__who-info">
              <strong className="adz-account__who-name">{user.nombre || 'Sin nombre'}</strong>
              <span className="adz-account__who-email">{user.email}</span>
              {roles.length > 0 && (
                <div className="adz-account__roles">
                  {roles.map((r) => (
                    <span key={r} className="adz-account__role">
                      {formatRole(r)}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>

          {locales.length > 1 && (
            <div className="adz-account__section">
              <span className="adz-account__section-label">
                <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden>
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
              <div className="adz-account__segmented" role="group" aria-label="Idioma del contenido">
                {locales.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={l.code === locale?.code}
                    className="adz-account__seg-opt"
                    onClick={() => switchLocale(l.code)}
                  >
                    {typeof l.label === 'string' ? l.label : l.code}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="adz-account__section">
            <span className="adz-account__section-label">
              <svg width="13" height="13" viewBox="0 0 16 16" aria-hidden>
                <circle cx="8" cy="8" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                <path d="M8 2.5a5.5 5.5 0 0 1 0 11z" fill="currentColor" />
              </svg>
              Tema de la interfaz
            </span>
            <div className="adz-account__segmented" role="group" aria-label="Tema de la interfaz">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  role="menuitemradio"
                  aria-checked={activeTheme === opt.value}
                  className="adz-account__seg-opt"
                  onClick={() => switchTheme(opt.value)}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <div className="adz-account__actions">
            <Link
              href={`${adminRoute}/account`}
              role="menuitem"
              className="adz-account__item"
              onClick={() => setOpen(false)}
            >
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden>
                <circle cx="8" cy="5.5" r="2.7" fill="none" stroke="currentColor" strokeWidth="1.45" />
                <path
                  d="M2.9 13.4c.8-2.3 2.7-3.5 5.1-3.5s4.3 1.2 5.1 3.5"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.45"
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
              <svg width="15" height="15" viewBox="0 0 16 16" aria-hidden>
                <path
                  d="M6 2.5H3.6a1.1 1.1 0 0 0-1.1 1.1v8.8a1.1 1.1 0 0 0 1.1 1.1H6M10.5 11 13.5 8l-3-3M13.5 8H6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.45"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              {busy ? 'Cerrando sesión…' : 'Cerrar sesión'}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

/** Replaces the logout button at the foot of the sidebar; logging out lives in the account menu. */
export function NoNavLogout() {
  return null
}
