export type SignInMethod = "google" | "email"

export const LAST_SIGNIN_COOKIE = "auth_last_signin"
const LAST_SIGNIN_STORAGE = "auth_last_signin"

function cookieDomain(): string | null {
  const domain = process.env.NEXT_PUBLIC_COOKIE_DOMAIN?.trim()
  return domain || null
}

export function rememberSignInMethod(method: SignInMethod) {
  if (typeof window === "undefined") return
  try {
    window.localStorage.setItem(LAST_SIGNIN_STORAGE, method)
  } catch {
    // ignore
  }
  const parts = [
    `${LAST_SIGNIN_COOKIE}=${method}`,
    "path=/",
    "SameSite=Lax",
    `max-age=${60 * 60 * 24 * 365}`,
  ]
  if (window.location.protocol === "https:") parts.push("Secure")
  const domain = cookieDomain()
  if (domain) parts.push(`domain=${domain}`)
  document.cookie = parts.join("; ")
}

export function readLastSignInMethod(): SignInMethod | null {
  if (typeof window === "undefined") return null
  const fromCookie = document.cookie
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${LAST_SIGNIN_COOKIE}=`))
    ?.slice(LAST_SIGNIN_COOKIE.length + 1)
  const raw =
    fromCookie ||
    (() => {
      try {
        return window.localStorage.getItem(LAST_SIGNIN_STORAGE)
      } catch {
        return null
      }
    })()
  if (raw === "google" || raw === "email") return raw
  return null
}
