"use client"

import { FormEvent, useEffect, useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Navigation } from "@/components/navigation"
import { Footer } from "@/components/footer"
import { Button } from "@/components/ui/button"
import { createClient } from "@/lib/supabase/client"
import { useAuth } from "@/components/providers/auth-provider"
import { Icons } from "@/components/icons"
import { readLastSignInMethod, rememberSignInMethod, type SignInMethod } from "@/lib/auth/last-signin"

export default function LoginPage() {
  const router = useRouter()
  const { user, loading: authLoading, refresh } = useAuth()
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [googleLoading, setGoogleLoading] = useState(false)
  const [lastMethod, setLastMethod] = useState<SignInMethod | null>(null)

  useEffect(() => {
    setLastMethod(readLastSignInMethod())
  }, [])

  useEffect(() => {
    if (authLoading) return
    if (user) router.replace("/profile")
  }, [user, authLoading, router])

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError(null)
    try {
      rememberSignInMethod("email")
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      })
      if (authError) {
        setError(authError.message)
        return
      }
      await refresh()
      router.replace("/profile")
      router.refresh()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed")
    } finally {
      setLoading(false)
    }
  }

  async function googleSignIn() {
    setError(null)
    setGoogleLoading(true)
    try {
      rememberSignInMethod("google")
      const supabase = createClient()
      const { error: authError } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      })
      if (authError) setError(authError.message)
    } finally {
      setGoogleLoading(false)
    }
  }

  if (authLoading || user) {
    return (
      <main className="min-h-screen bg-[#F5F5F0]">
        <Navigation />
        <p className="p-16 text-center text-[#6D5D56]">
          {user ? "Taking you to your profile…" : "Checking session…"}
        </p>
      </main>
    )
  }

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#F5F5F0]">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{
          backgroundImage: `repeating-radial-gradient(circle at 80% 20%, #8D5B3E 0, #8D5B3E 80px, transparent 81px, transparent 82px)`,
          backgroundSize: "220px 220px",
        }}
      />
      <div className="pointer-events-none absolute -left-24 top-24 h-72 w-72 rounded-full bg-[#D4AF37]/25 blur-3xl" />
      <div className="pointer-events-none absolute -right-16 bottom-32 h-80 w-80 rounded-full bg-[#8D5B3E]/20 blur-3xl" />

      <Navigation />
      <section className="relative z-10 container mx-auto flex justify-center px-4 py-16">
        <div className="w-full max-w-md rounded-3xl border border-white/50 bg-white/40 p-8 shadow-[0_20px_60px_rgba(62,44,28,0.12)] backdrop-blur-xl supports-[backdrop-filter]:bg-white/30">
          <h1 className="font-display text-3xl font-bold text-[#3E2C1C]">Join the Tribe</h1>
          <p className="mt-2 text-sm text-[#6D5D56]">
            Sign in with your Buddy App account. New here? Create one below. One login for both apps.
          </p>
          <form onSubmit={onSubmit} className="mt-8 space-y-4">
            <div>
              <label className="text-sm font-medium text-[#3E2C1C]">Email</label>
              <div className="relative mt-1">
                {lastMethod === "email" && (
                  <span className="absolute -top-2.5 right-3 z-10 rounded-full border border-[#D4AF37]/70 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8D5B3E]">
                    Last used
                  </span>
                )}
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className={`w-full rounded-xl bg-white/55 px-4 py-3 text-sm text-[#3E2C1C] outline-none backdrop-blur-sm focus:ring-2 focus:ring-[#D4AF37] ${
                    lastMethod === "email"
                      ? "border border-[#D4AF37] ring-1 ring-[#D4AF37]/40"
                      : "border border-white/60"
                  }`}
                />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium text-[#3E2C1C]">Password</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/60 bg-white/55 px-4 py-3 text-sm text-[#3E2C1C] outline-none backdrop-blur-sm focus:ring-2 focus:ring-[#D4AF37]"
              />
            </div>
            {error && <p className="text-sm text-red-700">{error}</p>}
            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-[#3E2C1C] text-[#F5F5F0] hover:bg-[#3E2C1C]/90 py-6"
            >
              {loading ? "Signing in…" : "Sign in"}
            </Button>
          </form>
          <div className="relative mt-3">
            {lastMethod === "google" && (
              <span className="absolute -top-2.5 right-3 z-10 rounded-full border border-[#D4AF37]/70 bg-white px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-[#8D5B3E]">
                Last used
              </span>
            )}
            <Button
              type="button"
              variant="outline"
              onClick={googleSignIn}
              disabled={googleLoading}
              className={`w-full bg-white/50 py-6 text-[#3E2C1C] backdrop-blur-sm transition-all hover:-translate-y-0.5 hover:border-[#8D5B3E]/40 hover:bg-[#8D5B3E]/10 hover:text-[#8D5B3E] hover:shadow-[0_12px_28px_rgba(141,91,62,0.15)] ${
                lastMethod === "google" ? "border-[#D4AF37] ring-1 ring-[#D4AF37]/40" : "border-[#3E2C1C]/20"
              }`}
            >
              <Icons.google className="mr-2 h-4 w-4 shrink-0" />
              {googleLoading ? "Redirecting…" : "Continue with Google"}
            </Button>
          </div>
          <p className="mt-6 text-center text-sm text-[#6D5D56]">
            Don’t have an account yet?{" "}
            <Link href="/signup" className="font-semibold text-[#D4AF37] hover:underline">
              Create one
            </Link>
          </p>
        </div>
      </section>
      <Footer />
    </main>
  )
}
