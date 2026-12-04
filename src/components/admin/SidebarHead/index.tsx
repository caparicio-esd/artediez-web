'use client'

import { useConfig, usePreferences } from '@payloadcms/ui'
import Link from 'next/link'
import { useEffect } from 'react'
import './index.scss'

type NavPrefs = { groups?: Record<string, { open?: boolean }> }

/**
 * Top of the admin sidebar: the ARTEDIEZ brand label and a link to the public site.
 *
 * Also starts navigation groups collapsed when the user has no saved preference yet,
 * keeping only the group holding the current page open. Toggling goes through Payload's
 * native control so every subsequent user choice is persisted automatically.
 */
export function SidebarHead() {
  const { config } = useConfig()
  const { getPreference } = usePreferences()
  const adminRoute = config.routes.admin

  useEffect(() => {
    let cancelled = false
    getPreference<NavPrefs>('nav').then((prefs) => {
      if (cancelled) return
      const known = prefs?.groups ?? {}
      document.querySelectorAll<HTMLElement>('.nav .nav-group').forEach((group) => {
        const toggle = group.querySelector<HTMLButtonElement>('.nav-group__toggle')
        const label = toggle?.textContent?.trim()
        if (!toggle || !label || label in known) return
        if (group.querySelector('.nav__link.active, .nav__link-indicator')) return
        if (toggle.classList.contains('nav-group__toggle--open')) toggle.click()
      })
    })
    return () => {
      cancelled = true
    }
  }, [getPreference])

  return (
    <div className="adz-sidehead">
      <Link className="adz-sidehead__brand" href={adminRoute} title="Ir al panel de control">
        <span className="adz-sidehead__dot" aria-hidden />
        <span className="adz-sidehead__name">ARTEDIEZ</span>
      </Link>
      <a className="adz-sidehead__web" href="/" target="_blank" rel="noreferrer">
        Ver web
        <span className="adz-ico adz-ico--external" aria-hidden />
      </a>
    </div>
  )
}
