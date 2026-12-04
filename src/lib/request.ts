import 'server-only'
import { draftMode } from 'next/headers'
import { lang } from 'next/root-params'
import { DEFAULT_LOCALE, isLocale, t, type Locale } from './i18n'

/** Locale of the current front-end request (the `[lang]` root segment). */
export const getLocale = async (): Promise<Locale> => {
  try {
    const l = await lang()
    return isLocale(l) ? l : DEFAULT_LOCALE
  } catch {
    return DEFAULT_LOCALE // outside a [lang] route (route handlers, scripts)
  }
}

/** Interface strings for the current request's locale. */
export const getDict = async () => t(await getLocale())

/** Whether the request is in Next draft mode (editor preview). False outside a request (build-time params). */
export const isDraft = async (): Promise<boolean> => {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}
