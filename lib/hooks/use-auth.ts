"use client"

import { useState, useEffect, useCallback } from "react"
import useSWR from "swr"
import { getSupabaseBrowserClient, isSupabaseConfigured } from "@/lib/supabase/client"

async function fetchSession() {
  if (!isSupabaseConfigured()) return null
  const supabase = getSupabaseBrowserClient()
  if (!supabase) return null
  const { data, error } = await supabase.auth.getSession()
  if (error) throw error
  return data.session
}

export function useAuth() {
  const { data: session, error, isLoading, mutate } = useSWR("auth-session", fetchSession)
  const [isSigningIn, setIsSigningIn] = useState(false)

  // Listen for auth state changes
  useEffect(() => {
    if (!isSupabaseConfigured()) return
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      mutate(session, false)
    })

    return () => subscription.unsubscribe()
  }, [mutate])

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!isSupabaseConfigured()) {
        return { success: false, error: "Supabase is not configured" }
      }
      setIsSigningIn(true)
      try {
        const supabase = getSupabaseBrowserClient()
        if (!supabase) throw new Error("Supabase client not available")
        const { data, error } = await supabase.auth.signInWithPassword({ email, password })
        if (error) throw error
        mutate(data.session, false)
        return { success: true }
      } catch (err: any) {
        return { success: false, error: err.message }
      } finally {
        setIsSigningIn(false)
      }
    },
    [mutate],
  )

  const signUp = useCallback(async (email: string, password: string, firstName?: string, lastName?: string) => {
    if (!isSupabaseConfigured()) {
      return { success: false, error: "Supabase is not configured" }
    }
    setIsSigningIn(true)
    try {
      const supabase = getSupabaseBrowserClient()
      if (!supabase) throw new Error("Supabase client not available")

      // Sign up with Supabase Auth - store first/last name in user_metadata
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || (typeof window !== "undefined" ? window.location.origin : "")}/auth/callback`,
          data: {
            first_name: firstName || "",
            last_name: lastName || "",
          },
        },
      })

      if (error) {
        console.log("[v0] Signup error:", error.message, error)
        throw error
      }

      console.log("[v0] Signup successful:", data)
      return { success: true, data }
    } catch (err: any) {
      console.log("[v0] Signup caught error:", err)
      return { success: false, error: err.message }
    } finally {
      setIsSigningIn(false)
    }
  }, [])

  const signOut = useCallback(async () => {
    if (!isSupabaseConfigured()) return
    const supabase = getSupabaseBrowserClient()
    if (!supabase) return
    await supabase.auth.signOut()
    mutate(null, false)
  }, [mutate])

  const resetPassword = useCallback(async (email: string) => {
    if (!isSupabaseConfigured()) {
      return { success: false, error: "Supabase is not configured" }
    }
    try {
      const supabase = getSupabaseBrowserClient()
      if (!supabase) throw new Error("Supabase client not available")
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${process.env.NEXT_PUBLIC_DEV_SUPABASE_REDIRECT_URL || (typeof window !== "undefined" ? window.location.origin : "")}/auth/callback`,
      })
      if (error) throw error
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }, [])

  const updatePassword = useCallback(async (newPassword: string) => {
    if (!isSupabaseConfigured()) {
      return { success: false, error: "Supabase is not configured" }
    }
    try {
      const supabase = getSupabaseBrowserClient()
      if (!supabase) throw new Error("Supabase client not available")
      const { error } = await supabase.auth.updateUser({ password: newPassword })
      if (error) throw error
      return { success: true }
    } catch (err: any) {
      return { success: false, error: err.message }
    }
  }, [])

  return {
    user: session?.user || null,
    session,
    isLoading,
    isSigningIn,
    isAuthenticated: !!session?.user,
    signIn,
    signUp,
    signOut,
    resetPassword,
    updatePassword,
    error,
  }
}
