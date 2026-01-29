import { createClient } from "@/lib/supabase/server"
import { NextResponse } from "next/server"

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get("code")
  const token_hash = searchParams.get("token_hash")
  const type = searchParams.get("type") // 'signup', 'recovery', 'magiclink', 'email'
  const next = searchParams.get("next")

  console.log("========================================")
  console.log("[Auth Callback] FULL URL:", request.url)
  console.log("[Auth Callback] Processing callback:", { 
    hasCode: !!code, 
    hasTokenHash: !!token_hash, 
    type,
    origin 
  })

  if (code) {
    const supabase = await createClient()
    const { data, error } = await supabase.auth.exchangeCodeForSession(code)

    console.log("[Auth Callback] Exchange result:", {
      hasData: !!data,
      hasSession: !!data?.session,
      hasUser: !!data?.user,
      hasError: !!error,
      errorMessage: error?.message,
      errorStatus: error?.status
    })

    if (!error && data.session) {
      console.log("[Auth Callback] ✓ Code exchange successful")
      console.log("[Auth Callback] Session data:", { 
        userId: data.session.user?.id, 
        email: data.session.user?.email,
        emailConfirmed: data.session.user?.email_confirmed_at 
      })

      // Password recovery can be detected by:
      // 1. The 'type' parameter in URL
      // 2. Or by checking if the session has recovery metadata
      const isRecovery = type === "recovery" || data.session?.user?.recovery_sent_at

      if (isRecovery) {
        return NextResponse.redirect(`${origin}/auth/reset-password`)
      } else if (type === "signup" || type === "email") {
        return NextResponse.redirect(`${origin}/?auth=email-confirmed`)
      } else if (next) {
        return NextResponse.redirect(`${origin}${next}`)
      } else {
        // Default - check if this might be email confirmation by checking user
        if (data.user?.email_confirmed_at) {
          return NextResponse.redirect(`${origin}/?auth=email-confirmed`)
        }
        return NextResponse.redirect(`${origin}/?auth=success`)
      }
    } else if (error) {
      console.error("[Auth Callback] ✗ Code exchange failed with error:", {
        message: error.message,
        status: error.status,
        name: error.name
      })
      return NextResponse.redirect(`${origin}/auth/error?error=${encodeURIComponent(error.message)}`)
    } else {
      console.error("[Auth Callback] ✗ No session in response (but no error either)")
      return NextResponse.redirect(`${origin}/auth/error?error=no_session_in_response`)
    }
  }

  if (token_hash && type) {
    const supabase = await createClient()
    const { error } = await supabase.auth.verifyOtp({
      token_hash,
      type: type as any,
    })

    if (!error) {
      if (type === "recovery") {
        return NextResponse.redirect(`${origin}/auth/reset-password`)
      } else if (type === "signup" || type === "email" || type === "email_change") {
        return NextResponse.redirect(`${origin}/?auth=email-confirmed`)
      } else {
        return NextResponse.redirect(`${origin}/?auth=success`)
      }
    } else {
      return NextResponse.redirect(`${origin}/auth/error?error=${encodeURIComponent(error.message)}`)
    }
  }

  // Return the user to an error page with instructions
  return NextResponse.redirect(`${origin}/auth/error?error=missing_auth_code`)
}
