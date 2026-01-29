import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { AlertTriangle } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

// Convert technical errors to user-friendly messages
function getUserFriendlyMessage(error: string): string {
  const errorLower = error.toLowerCase()
  
  // Common Supabase errors
  if (errorLower.includes("email link is invalid") || errorLower.includes("invalid") || errorLower.includes("expired")) {
    return "Your confirmation link has expired or is invalid. Please request a new one."
  }
  if (errorLower.includes("no_session") || errorLower.includes("session")) {
    return "We couldn't sign you in automatically. Please try signing in manually."
  }
  if (errorLower.includes("missing_auth_code") || errorLower.includes("code")) {
    return "The authentication link appears to be incomplete. Please use the link from your email again."
  }
  if (errorLower.includes("already registered") || errorLower.includes("already")) {
    return "This email is already registered. Try signing in instead."
  }
  if (errorLower.includes("email not confirmed")) {
    return "Please check your email and click the confirmation link first."
  }
  if (errorLower.includes("network") || errorLower.includes("fetch")) {
    return "Network connection issue. Please check your internet and try again."
  }
  
  // Fallback for unknown errors
  return "Something went wrong during authentication. Please try again or contact support if the problem persists."
}

export default async function AuthErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>
}) {
  const params = await searchParams
  const technicalError = params?.error ? decodeURIComponent(params.error) : ""
  const errorMessage = technicalError ? getUserFriendlyMessage(technicalError) : "An unexpected error occurred during authentication."

  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br from-red-50 via-white to-slate-50 p-6 md:p-10">
      <div className="w-full max-w-md">
        <div className="flex flex-col gap-6">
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
                <div className="rounded-full bg-red-100 p-4 ring-4 ring-red-50">
                  <AlertTriangle className="h-10 w-10 text-red-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-[#0F2537]">Authentication Error</CardTitle>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              {/* Error message */}
              <div className="rounded-xl bg-gradient-to-r from-red-50 to-orange-50 border border-red-100 p-4">
                <p className="text-sm text-red-800 font-medium mb-1">Something went wrong</p>
                <p className="text-xs text-red-700 break-words">
                  {errorMessage}
                </p>
              </div>

              {/* Help text */}
              <div className="bg-slate-50 rounded-lg p-4 text-left">
                <p className="text-xs font-medium text-slate-700 mb-2">What you can do:</p>
                <ul className="text-xs text-slate-600 space-y-1">
                  <li>• Try signing up or signing in again</li>
                  <li>• Check if your email confirmation link has expired</li>
                  <li>• Make sure you're using a valid email address</li>
                </ul>
              </div>

              {/* Action buttons */}
              <div className="flex flex-col gap-3">
                <Link
                  href="/?auth=signin"
                  className="inline-flex items-center justify-center rounded-full bg-[#0F2537] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#1a4a6b] transition-colors w-full"
                >
                  Try Again
                </Link>
                <Link 
                  href="/" 
                  className="text-sm text-slate-600 hover:text-slate-900 transition-colors"
                >
                  Back to Home
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
