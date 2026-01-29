"use client"

import type React from "react"

import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import Image from "next/image"
import { CheckCircle, Lock, Loader2, Eye, EyeOff } from "lucide-react"



export default function ResetPasswordPage() {
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [error1, setError1] = useState<string | null>(null) // keeping for backward compatibility if needed, but not using
  const [isLoading, setIsLoading] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isReady, setIsReady] = useState(false)
  const [isChecking, setIsChecking] = useState(true)
  const [countdown, setCountdown] = useState(5)
  const router = useRouter()
  
  // Custom validation state
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [generalError, setGeneralError] = useState<string | null>(null)

  useEffect(() => {
    let subscription: any = null

    const checkSession = async () => {
      const supabase = createClient()
      if (!supabase) {
        setIsChecking(false)
        setIsReady(false)
        return
      }

      // Listen for PASSWORD_RECOVERY event
      const {
        data: { subscription: authSubscription },
      } = supabase.auth.onAuthStateChange((event, session) => {
        console.log("[Reset Password] Auth state change:", event, session)
        if (event === "PASSWORD_RECOVERY") {
          setIsReady(true)
          setIsChecking(false)
        }
      })

      subscription = authSubscription

      // Check current session and user metadata
      const {
        data: { session },
      } = await supabase.auth.getSession()

      console.log("[Reset Password] Current session:", session)

      if (session) {
        // Check if this is a password recovery session
        const {
          data: { user },
        } = await supabase.auth.getUser()

        console.log("[Reset Password] Current user:", user)
        setIsReady(true)
      }

      setIsChecking(false)
    }

    checkSession()

    return () => {
      if (subscription) {
        subscription.unsubscribe()
      }
    }
  }, [])

  useEffect(() => {
    if (!isSuccess) return

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer)
          router.push("/?auth=password-reset")
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [isSuccess, router])

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    let isValid = true

    if (!password) {
        newErrors.password = "New password is required"
        isValid = false
    } else if (password.length < 6) {
        newErrors.password = "Password must be at least 6 characters"
        isValid = false
    }

    if (!confirmPassword) {
        newErrors.confirmPassword = "Confirm password is required"
        isValid = false
    } else if (password !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match"
        isValid = false
    }

    setFieldErrors(newErrors)
    return isValid
  }
  
  const clearFieldError = (field: string) => {
    if (fieldErrors[field]) {
      setFieldErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
    if (generalError) setGeneralError(null)
  }

  const handleUpdatePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setGeneralError(null)
    const supabase = createClient()
    if (!supabase) {
      setGeneralError("Supabase is not configured")
      return
    }
    
    if (!validateForm()) {
        return
    }

    setIsLoading(true)

    try {
      const { error } = await supabase.auth.updateUser({
        password: password,
      })
      if (error) throw error
      setIsSuccess(true)
    } catch (error: unknown) {
      setGeneralError(error instanceof Error ? error.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  // ... (Checking, Success, Invalid Link views remain same)

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br from-slate-50 to-white p-6 md:p-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          {/* ... Logo ... */}
          <div className="flex justify-center mb-4">
            <Link href="/">
              <Image
                src="/logo-full.png"
                alt="MatchMyVoucher Logo"
                width={200}
                height={60}
                className="h-12 w-auto"
              />
            </Link>
          </div>
          <Card className="border-0 shadow-xl">
            <CardHeader className="text-center">
               {/* ... Header content ... */}
               <div className="flex justify-center mb-4">
                <div className="rounded-full bg-[#E7ECED] p-3">
                  <Lock className="h-8 w-8 text-[#0F2537]" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-gray-900">Set New Password</CardTitle>
              <CardDescription className="text-gray-600">Enter your new password below</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleUpdatePassword}>
                <div className="flex flex-col gap-5">
                  <div className="grid gap-2">
                    <Label htmlFor="password" className="text-gray-700">
                      New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        placeholder="Min. 6 characters"
                        value={password}
                        onChange={(e) => {
                            setPassword(e.target.value)
                            clearFieldError("password")
                        }}
                        className={`h-11 pr-10 ${fieldErrors.password ? "border-red-500" : ""}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 cursor-pointer"
                        tabIndex={-1}
                      >
                        {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                    {fieldErrors.password && <p className="text-xs text-red-600">{fieldErrors.password}</p>}
                  </div>
                  <div className="grid gap-2">
                    <Label htmlFor="confirmPassword" className="text-gray-700">
                      Confirm New Password
                    </Label>
                    <div className="relative">
                      <Input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        placeholder="Confirm your password"
                        value={confirmPassword}
                        onChange={(e) => {
                             setConfirmPassword(e.target.value)
                             clearFieldError("confirmPassword")
                        }}
                        className={`h-11 pr-10 ${fieldErrors.confirmPassword ? "border-red-500" : ""}`}
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-700 cursor-pointer"
                        tabIndex={-1}
                      >
                        {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </button>
                    </div>
                     {fieldErrors.confirmPassword && <p className="text-xs text-red-600">{fieldErrors.confirmPassword}</p>}
                  </div>
                  {generalError && (
                    <div className="rounded-md bg-red-50 p-3">
                      <p className="text-sm text-red-600">{generalError}</p>
                    </div>
                  )}
                  <Button
                    type="submit"
                    className="w-full h-11 bg-[#0F2537] hover:bg-[#1a4a6d] text-white font-medium"
                    disabled={isLoading}
                  >
                    {isLoading ? "Updating..." : "Update Password"}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
