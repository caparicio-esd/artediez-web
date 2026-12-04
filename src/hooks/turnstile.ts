import { APIError, type CollectionBeforeChangeHook } from 'payload'

/**
 * Verifies Cloudflare Turnstile on public sign-ups.
 * - The token arrives in the `x-turnstile-token` header.
 * - Skipped for authenticated users, Local API calls (the server is trusted)
 *   and when TURNSTILE_SECRET_KEY is unset (development).
 */
export const verifyTurnstile: CollectionBeforeChangeHook = async ({ operation, req, data }) => {
  if (operation !== 'create' || req.user || req.payloadAPI === 'local') return data
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return data

  const token = req.headers.get('x-turnstile-token')
  if (!token) throw new APIError('Falta la verificación anti-bots.', 400, null, true)

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: new URLSearchParams({ secret, response: token }),
  })
  const result = (await res.json()) as { success: boolean }
  if (!result.success) throw new APIError('Verificación anti-bots fallida.', 400, null, true)
  return data
}
