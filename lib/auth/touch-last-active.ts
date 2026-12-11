"use client"

import { AUTH_LAST_ACTIVE_COOKIE } from "@/lib/auth/idle-session"

function writeLastActiveCookie() {
  const parts = [
    `${AUTH_LAST_ACTIVE_COOKIE}=${Date.now()}`,
    "path=/",
    "SameSite=Lax",
    `max-age=${60 * 60 * 24 * 365}`,
  ]
  if (typeof window !== "undefined" && window.location.protocol === "https:") parts.push("Secure")
  const domain = process.env.NEXT_PUBLIC_COOKIE_DOMAIN?.trim()
  if (domain) parts.push(`domain=${domain}`)
  document.cookie = parts.join("; ")
}

export function startLastActiveTracker() {
  if (typeof window === "undefined") return () => {}
  let lastWrite = 0
  const touch = () => {
    const now = Date.now()
    if (now - lastWrite < 60_000) return
    lastWrite = now
    writeLastActiveCookie()
  }
  touch()
  const events = ["pointerdown", "keydown", "scroll", "visibilitychange"] as const
  for (const event of events) window.addEventListener(event, touch, { passive: true })
  return () => {
    for (const event of events) window.removeEventListener(event, touch)
  }
}
