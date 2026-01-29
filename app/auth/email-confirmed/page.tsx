"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Sparkles } from "lucide-react"
import Link from "next/link"
import Image from "next/image"
import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { useAuth } from "@/lib/hooks/use-auth"

export default function EmailConfirmedPage() {
  const router = useRouter()
  const { isAuthenticated, isLoading } = useAuth()
  const [countdown, setCountdown] = useState(3)

  // Check if user is already authenticated and redirect them immediately
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      // User is already signed in after confirmation, redirect immediately
      router.push("/?auth=email-confirmed")
    }
  }, [isAuthenticated, isLoading, router])

  // Countdown timer for non-authenticated users (edge case)
  useEffect(() => {
    if (!isAuthenticated && !isLoading) {
      const timer = setInterval(() => {
        setCountdown((prev) => prev - 1)
      }, 1000)

      return () => clearInterval(timer)
    }
  }, [isAuthenticated, isLoading])

  useEffect(() => {
    if (countdown <= 0 && !isAuthenticated) {
      router.push("/?auth=confirmed")
    }
  }, [countdown, isAuthenticated, router])

  // Show loading state while checking auth
  if (isLoading) {
    return (
      <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-6">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#0F2537] mx-auto"></div>
          <p className="mt-4 text-sm text-slate-600">Verifying your account...</p>
        </div>
      </div>
    )
  }

  // If authenticated, show nothing (will redirect)
  if (isAuthenticated) {
    return null
  }

  // For non-authenticated users (edge case), show the confirmation page
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br from-green-50 via-white to-emerald-50 p-6 md:p-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
          {/* Logo */}
          <div className="flex justify-center mb-2">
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

          <Card className="border-0 shadow-xl bg-white/80 backdrop-blur">
            <CardHeader className="text-center pb-2">
              <div className="flex justify-center mb-4">
                <div className="rounded-full bg-green-100 p-4 ring-4 ring-green-50 relative">
                  <CheckCircle className="h-10 w-10 text-green-600" />
                  <Sparkles className="h-4 w-4 text-yellow-500 absolute -top-1 -right-1" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-[#0F2537]">Email Confirmed!</CardTitle>
              <CardDescription className="text-slate-600 text-sm">
                Your account has been successfully verified
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              {/* Success message */}
              <div className="rounded-xl bg-gradient-to-r from-green-50 to-emerald-50 border border-green-100 p-4">
                <p className="text-sm text-green-800">
                  🎉 Welcome to MatchMyVoucher! Please sign in to start using all features.
                </p>
              </div>

              {/* Countdown */}
              <div className="bg-slate-50 rounded-lg p-4">
                <p className="text-sm text-slate-700">
                  Redirecting to sign in... <span className="font-bold text-[#0F2537]">{countdown}s</span>
                </p>
                <div className="w-full bg-slate-200 rounded-full h-1.5 mt-2">
                  <div
                    className="bg-[#0F2537] h-1.5 rounded-full transition-all duration-1000"
                    style={{ width: `${((3 - countdown) / 3) * 100}%` }}
                  />
                </div>
              </div>

              {/* Sign In Button */}
              <Link
                href="/?auth=confirmed"
                className="inline-flex items-center justify-center rounded-full bg-[#0F2537] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1a4a6b] transition-colors w-full"
              >
                Sign In Now
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
