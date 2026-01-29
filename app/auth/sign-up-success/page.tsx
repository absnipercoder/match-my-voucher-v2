"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, Mail, ArrowLeft } from "lucide-react"
import Link from "next/link"
import Image from "next/image"

export default function SignUpSuccessPage() {
  return (
    <div className="flex min-h-svh w-full items-center justify-center bg-gradient-to-br from-teal-50 via-white to-slate-50 p-6 md:p-10">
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
                <div className="rounded-full bg-teal-100 p-4 ring-4 ring-teal-50">
                  <CheckCircle className="h-10 w-10 text-teal-600" />
                </div>
              </div>
              <CardTitle className="text-2xl font-bold text-[#0F2537]">Check Your Email</CardTitle>
              <CardDescription className="text-slate-600 text-sm">
                We&apos;ve sent you a confirmation link
              </CardDescription>
            </CardHeader>
            <CardContent className="text-center space-y-4">
              {/* Email icon with message */}
              <div className="flex items-start gap-3 rounded-xl bg-gradient-to-r from-teal-50 to-blue-50 border border-teal-100 p-4 text-left">
                <Mail className="h-6 w-6 text-teal-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-[#0F2537] mb-1">Confirmation email sent!</p>
                  <p className="text-xs text-slate-600">
                    Please check your email inbox and click the confirmation link to activate your account.
                  </p>
                </div>
              </div>

              {/* Tips */}
              <div className="bg-slate-50 rounded-lg p-4 text-left">
                <p className="text-xs font-medium text-slate-700 mb-2">Didn&apos;t receive the email?</p>
                <ul className="text-xs text-slate-600 space-y-1">
                  <li>• Check your spam or junk folder</li>
                  <li>• Make sure you entered the correct email</li>
                  <li>• Wait a few minutes and try again</li>
                </ul>
              </div>

              {/* Back to Sign In */}
              <Link
                href="/?auth=signin"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#0F2537] px-6 py-2.5 text-sm font-semibold text-white hover:bg-[#0A1A28] transition-colors w-full"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Sign In
              </Link>

              <p className="text-xs text-slate-500">After confirming your email, you can sign in to your account.</p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
