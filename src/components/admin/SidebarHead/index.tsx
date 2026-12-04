'use client'

import { usePreferences } from '@payloadcms/ui'
import { useEffect } from 'react'
import './index.scss'

type NavPrefs = { groups?: Record<string, { open?: boolean }> }

/**
 * Top of the admin sidebar: the ARTEDIEZ name and a link to the public site.
 *
 * It also starts the sidebar's groups closed. Payload opens every group unless the user's
 * preferences say otherwise, so on load any group with no saved state is closed (except the one
 * holding the current page). Closing goes through Payload's own toggle, which saves the
 * preference: from then on each group stays as the user leaves it.
 */
export function SidebarHead() {
  const { getPreference } = usePreferences()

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
      <span className="adz-sidehead__name">ARTEDIEZ</span>
      <a className="adz-sidehead__web" href="/" target="_blank" rel="noreferrer">
        Ver la web
        <span className="adz-ico adz-ico--external" aria-hidden />
      </a>
    </div>
  )
}
