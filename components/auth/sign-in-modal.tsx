"use client"

import type React from "react"

import { useState } from "react"
import { Modal, TextInput } from "@/components/ui/form-elements"
import { useAuth } from "@/lib/hooks/use-auth"
import { useRouter } from "next/navigation"

interface SignInModalProps {
  onClose: () => void
  onSuccess?: () => void
}

export function SignInModal({ onClose, onSuccess }: SignInModalProps) {
  const [mode, setMode] = useState<"signin" | "signup" | "forgot">("signin")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [firstName, setFirstName] = useState("")
  const [lastName, setLastName] = useState("")
  
  // General error (api) vs Field errors (validation)
  const [error, setError] = useState("")
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})
  const [message, setMessage] = useState("")

  const { signIn, signUp, resetPassword, isSigningIn } = useAuth()
  const router = useRouter()

  const validateForm = () => {
    const newErrors: Record<string, string> = {}
    let isValid = true

    if (!email.trim()) {
      newErrors.email = "Email is required"
      isValid = false
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
       newErrors.email = "Invalid email format"
       isValid = false
    }

    if (mode !== "forgot") {
      if (!password) {
        newErrors.password = "Password is required"
        isValid = false
      } else if (password.length < 6) {
        newErrors.password = "Password must be at least 6 characters"
        isValid = false
      }
    }

    if (mode === "signup") {
      if (!firstName.trim()) {
        newErrors.firstName = "First name is required"
        isValid = false
      }
      if (!lastName.trim()) {
        newErrors.lastName = "Last name is required"
        isValid = false
      }
      if (!confirmPassword) {
        newErrors.confirmPassword = "Confirm password is required"
        isValid = false
      } else if (password !== confirmPassword) {
        newErrors.confirmPassword = "Passwords do not match"
        isValid = false
      }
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
    // Also clear general error when user types
    if (error) setError("")
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setMessage("")

    if (!validateForm()) {
        return
    }

    if (mode === "signin") {
      const result = await signIn(email, password)
      if (result.success) {
        onSuccess?.()
        onClose()
      } else {
        setError(result.error || "Failed to sign in")
      }
    } else if (mode === "signup") {
      const result = await signUp(email, password, firstName, lastName)
      if (result.success) {
        onClose()
        router.push("/auth/sign-up-success")
      } else {
        setError(result.error || "Failed to sign up")
      }
    } else if (mode === "forgot") {
      const result = await resetPassword(email)
      if (result.success) {
        setMode("signin")
        setMessage("Password reset link sent! Check your email and then sign in with your new password.")
      } else {
        setError(result.error || "Failed to send reset email")
      }
    }
  }

  return (
    <Modal
      title={mode === "signin" ? "Sign In" : mode === "signup" ? "Create Account" : "Reset Password"}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit} className="space-y-3">
        {mode === "signup" && (
          <div className="grid grid-cols-2 gap-2">
            <TextInput
              label="First Name"
              type="text"
              placeholder="John"
              value={firstName}
              onChange={(e) => {
                setFirstName(e.target.value)
                clearFieldError("firstName")
              }}
              error={fieldErrors.firstName}
            />
            <TextInput
              label="Last Name"
              type="text"
              placeholder="Doe"
              value={lastName}
              onChange={(e) => {
                setLastName(e.target.value)
                clearFieldError("lastName")
              }}
              error={fieldErrors.lastName}
            />
          </div>
        )}

        <TextInput
          label="Email"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => {
             setEmail(e.target.value)
             clearFieldError("email")
          }}
          error={fieldErrors.email}
        />

        {mode !== "forgot" && (
          <>
            <TextInput
              label="Password"
              type="password"
              placeholder="Your password"
              value={password}
              onChange={(e) => {
                setPassword(e.target.value)
                clearFieldError("password")
              }}
              error={fieldErrors.password}
              showPasswordToggle
            />
            {mode === "signup" && (
              <TextInput
                label="Confirm Password"
                type="password"
                placeholder="Confirm your password"
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value)
                  clearFieldError("confirmPassword")
                }}
                error={fieldErrors.confirmPassword}
                showPasswordToggle
              />
            )}
          </>
        )}

        {error && <p className="text-xs text-red-600 bg-red-50 p-2 rounded">{error}</p>}
        {message && <p className="text-xs text-green-600 bg-green-50 p-2 rounded">{message}</p>}

        <button
          type="submit"
          disabled={isSigningIn}
          className="w-full text-xs px-3 py-2 rounded-full bg-[#0F2537] text-white hover:bg-[#0A1A28] font-semibold disabled:opacity-50"
        >
          {isSigningIn
            ? "Please wait..."
            : mode === "signin"
              ? "Sign In"
              : mode === "signup"
                ? "Create Account"
                : "Send Reset Link"}
        </button>

        <div className="text-center text-xs text-slate-600 space-y-2">
          {mode === "signin" && (
            <>
              <button
                type="button"
                onClick={() => {
                  setMode("forgot")
                  setError("")
                  setFieldErrors({})
                  setMessage("")
                }}
                className="text-[#0F2537] hover:underline block mx-auto"
              >
                Forgot your password?
              </button>
              <p>
                {"Don't have an account? "}
                <button
                  type="button"
                  onClick={() => {
                    setMode("signup")
                    setError("")
                    setFieldErrors({})
                    setMessage("")
                  }}
                  className="text-[#0F2537] font-medium hover:underline"
                >
                  Sign Up
                </button>
              </p>
            </>
          )}
          {mode === "signup" && (
            <p>
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signin")
                  setError("")
                  setFieldErrors({})
                  setMessage("")
                }}
                className="text-[#0F2537] font-medium hover:underline"
              >
                Sign In
              </button>
            </p>
          )}
          {mode === "forgot" && (
            <p>
              Remember your password?{" "}
              <button
                type="button"
                onClick={() => {
                  setMode("signin")
                  setError("")
                  setFieldErrors({})
                  setMessage("")
                }}
                className="text-[#0F2537] font-medium hover:underline"
              >
                Sign In
              </button>
            </p>
          )}
        </div>
      </form>
    </Modal>
  )
}
