export const AUTH_LAST_ACTIVE_COOKIE = "auth_last_active"

export const IDLE_SESSION_MS = 14 * 24 * 60 * 60 * 1000

export function isIdleSession(cookies: { name: string; value: string }[], now = Date.now()): boolean {
  const raw = cookies.find((cookie) => cookie.name === AUTH_LAST_ACTIVE_COOKIE)?.value
  if (!raw) return false
  const stamp = Number(raw)
  if (!Number.isFinite(stamp) || stamp <= 0) return false
  return now - stamp > IDLE_SESSION_MS
}

export function lastActiveCookieOptions(base: {
  path?: string
  domain?: string
  sameSite?: "lax" | "strict" | "none"
  secure?: boolean
}) {
  return {
    ...base,
    path: base.path ?? "/",
    maxAge: 60 * 60 * 24 * 365,
  }
}
