'use client'

import { RefreshRouteOnSave } from '@payloadcms/live-preview-react'
import { usePathname, useRouter } from 'next/navigation'
import { useSyncExternalStore } from 'react'

/** Reads a browser-only value after hydration (null on the server), without effects. */
const noSubscribe = () => () => {}
const useClientValue = <T,>(get: () => T): T | null => useSyncExternalStore(noSubscribe, get, () => null)

/**
 * Mounted only in draft mode. Inside the admin's Live Preview iframe, re-renders the page
 * (server components included) each time the editor autosaves or saves.
 */
export function LivePreviewListener() {
  const router = useRouter()
  const origin = useClientValue(() => window.location.origin) // admin and site share the origin
  return origin ? <RefreshRouteOnSave refresh={() => router.refresh()} serverURL={origin} /> : null
}

/** Draft-mode banner with a form that leaves preview and returns to the same page. */
export function PreviewBanner({ text, exit }: { text: string; exit: string }) {
  const path = usePathname()
  const inIframe = useClientValue(() => window.self !== window.top)
  if (inIframe) return null // inside Live Preview the admin already makes the context obvious
  return (
    <form className="preview-banner" method="post" action="/next/exit-preview">
      <span>{text}</span>
      <input type="hidden" name="path" value={path} />
      <button type="submit">{exit}</button>
    </form>
  )
}
