"use client"

import type React from "react"
import { useState, useEffect, Suspense, useCallback } from "react"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import { CheckCircle, Lock } from "lucide-react"

import { useAuth } from "@/lib/hooks/use-auth"
import { useAgentProfile } from "@/lib/hooks/use-agent-profile"
import { useConfirm } from "@/lib/hooks/use-confirm"
import { AppLayout } from "@/components/layout/app-layout"
import { SignInModal } from "@/components/auth/sign-in-modal"
import { Modal, TextInput, Toast } from "@/components/ui/form-elements"
import { AppProvider } from "@/context/app-context"

interface CurrentUser {
  id: string
  name: string
  email: string
}

interface ClientShellProps {
  children: React.ReactNode
}

function AuthParamsHandler({
  onAuthEvent,
}: {
  onAuthEvent: (type: string) => void
}) {
  const searchParams = useSearchParams()

  useEffect(() => {
    const authParam = searchParams?.get("auth")
    if (authParam) {
      onAuthEvent(authParam)
      window.history.replaceState({}, "/", "/")
    }
  }, [searchParams, onAuthEvent])

  return null
}

export function ClientShell({ children }: ClientShellProps) {
  // Global State
  const [showSignInModal, setShowSignInModal] = useState(false)
  const [showProfileDropdown, setShowProfileDropdown] = useState(false)
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false)
  
  // Sidebar/Layout State
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const [isDashboardOpen, setIsDashboardOpen] = useState(false)
  
  // Toast State
  const [toast, setToast] = useState<{ message: string; type: "success" | "error" | "info" } | null>(null)
  
  // Pending Action after Auth
  const [pendingAction, setPendingAction] = useState<string | null>(null)

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPassword, setNewPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [passwordError, setPasswordError] = useState("")
  const [passwordSuccess, setPasswordSuccess] = useState("")
  const [passwordFieldErrors, setPasswordFieldErrors] = useState<Record<string, string>>({})

  const [isMounted, setIsMounted] = useState(false)

  // Hooks
  const { user, isAuthenticated, isLoading: authLoading, signOut, updatePassword } = useAuth()
  const { profile: agentProfile } = useAgentProfile()
  const { confirm: showConfirm } = useConfirm()
  const pathname = usePathname()
  const router = useRouter()

  useEffect(() => {
    setIsMounted(true)
  }, [])

  // Sync isDashboardOpen with URL
  useEffect(() => {
    if (pathname?.startsWith("/dashboard")) {
      setIsDashboardOpen(true)
    }
  }, [pathname])

  const handleAuthEvent = useCallback((authParam: string) => {
    // Special handling for email confirmation
    if (authParam === "email-confirmed") {
      // Check if user is already authenticated (they should be after email confirmation)
      if (isAuthenticated) {
        // User is already signed in, show success message and don't show modal
        setToast({ 
          message: "🎉 Email confirmed! Welcome to MatchMyVoucher.", 
          type: "success" 
        })
      } else {
        // Edge case: somehow not authenticated, show sign-in modal
        setShowSignInModal(true)
        setToast({ 
          message: "Email confirmed! Please sign in to continue.", 
          type: "success" 
        })
      }
    } else if (authParam === "confirmed" || authParam === "success") {
      setShowSignInModal(true)
      setToast({ message: "Email confirmed! Please sign in to continue.", type: "success" })
    } else if (authParam === "password-reset") {
      setShowSignInModal(true)
      setToast({ message: "Password updated! Please sign in with your new password.", type: "success" })
    } else if (authParam === "signin") {
      setShowSignInModal(true)
    } else if (authParam === "signup") {
      setShowSignInModal(true)
    }
  }, [isAuthenticated])


  const currentUser: CurrentUser = {
    id: user?.id || "",
    name: user?.user_metadata?.first_name
      ? `${user.user_metadata.first_name} ${user.user_metadata.last_name || ""}`.trim()
      : user?.email?.split("@")[0] || "User",
    email: user?.email || "",
  }

  function showToast(message: string, type: "success" | "error" | "info" = "success") {
    setToast({ message, type })
  }

  async function handleSignOut() {
    const confirmed = await showConfirm(
      "Sign Out",
      "Are you sure you want to sign out?"
    )
    if (confirmed) {
      await signOut()
      router.push("/home")
      showToast("Signed out successfully.")
    }
  }

  function handleSignInSuccess() {
    setShowSignInModal(false)
    if (pendingAction) {
      if (pendingAction.startsWith("/")) {
        router.push(pendingAction)
      }
      setPendingAction(null)
    }
  }

  // ...

  // ...

  async function handleChangePassword(e: React.FormEvent) {
    e.preventDefault()
    setPasswordError("")
    setPasswordSuccess("")
    const newErrors: Record<string, string> = {}
    let isValid = true

    if (!currentPassword) {
      newErrors.currentPassword = "Current password is required"
      isValid = false
    }

    if (!newPassword) {
      newErrors.newPassword = "New password is required"
      isValid = false
    } else if (newPassword.length < 6) {
      newErrors.newPassword = "Password must be at least 6 characters"
      isValid = false
    }

    if (!confirmPassword) {
      newErrors.confirmPassword = "Confirm password is required"
      isValid = false
    } else if (newPassword !== confirmPassword) {
      newErrors.confirmPassword = "Passwords do not match"
      isValid = false
    }

    if (!isValid) {
      setPasswordFieldErrors(newErrors)
      return
    }

    try {
      const result = await updatePassword(newPassword)
      // ... same logic
      if (result.success) {
        setPasswordSuccess("Password changed successfully!")
        setCurrentPassword("")
        setNewPassword("")
        setConfirmPassword("")
        setPasswordFieldErrors({})
        setTimeout(() => {
          setShowChangePasswordModal(false)
          setPasswordSuccess("")
        }, 2000)
      } else {
        setPasswordError(result.error || "Failed to update password")
      }
    } catch (error) {
      setPasswordError("An error occurred while updating password")
    }
  }

  const clearPasswordFieldError = (field: string) => {
    if (passwordFieldErrors[field]) {
      setPasswordFieldErrors(prev => {
        const next = { ...prev }
        delete next[field]
        return next
      })
    }
    if (passwordError) setPasswordError("")
  }

  return (
    <AppLayout
      authLoading={authLoading}
      isAuthenticated={isAuthenticated}
      isMounted={isMounted}
      currentUser={currentUser}
      agentProfile={agentProfile || null}
      showProfileDropdown={showProfileDropdown}
      setShowProfileDropdown={setShowProfileDropdown}
      setShowChangePasswordModal={setShowChangePasswordModal}
      setShowSignInModal={setShowSignInModal}
      onSignOut={handleSignOut}
      
      isDashboardOpen={isDashboardOpen}
      setIsDashboardOpen={setIsDashboardOpen}
      isSidebarCollapsed={isSidebarCollapsed}
      setIsSidebarCollapsed={setIsSidebarCollapsed}
      setPendingAction={setPendingAction}
    >
      <AppProvider value={{ isSignedIn: isAuthenticated, setShowSignInModal }}>
        <Suspense fallback={null}>
          <AuthParamsHandler onAuthEvent={handleAuthEvent} />
        </Suspense>
        {children}
      </AppProvider>

      {/* Modals */}
      {showSignInModal && <SignInModal onClose={() => setShowSignInModal(false)} onSuccess={handleSignInSuccess} />}

       {/* Change Password Modal */}
       {showChangePasswordModal && (
        <Modal onClose={() => setShowChangePasswordModal(false)} title="Change Password" size="sm">
          <form onSubmit={handleChangePassword} className="space-y-4">
            <TextInput
              label="Current Password"
              type="password"
              value={currentPassword}
              onChange={(e) => {
                setCurrentPassword(e.target.value)
                clearPasswordFieldError("currentPassword")
              }}
              placeholder="Enter current password"
              minLength={6}
              icon={<Lock className="w-4 h-4" />}
              error={passwordFieldErrors.currentPassword}
            />
            <TextInput
              label="New Password"
              type="password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value)
                clearPasswordFieldError("newPassword")
              }}
              placeholder="Enter new password"
              minLength={6}
              icon={<Lock className="w-4 h-4" />}
              error={passwordFieldErrors.newPassword}
            />
            <TextInput
              label="Confirm New Password"
              type="password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value)
                clearPasswordFieldError("confirmPassword")
              }}
              placeholder="Confirm new password"
              minLength={6}
              icon={<Lock className="w-4 h-4" />}
              error={passwordFieldErrors.confirmPassword}
            />
            {passwordError && (
              <div className="rounded-md bg-red-50 p-3 border border-red-200">
                <p className="text-xs text-red-600">{passwordError}</p>
              </div>
            )}
            {passwordSuccess && (
              <div className="rounded-md bg-green-50 p-3 border border-green-200 flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <p className="text-xs text-green-600">{passwordSuccess}</p>
              </div>
            )}
            <button
              type="submit"
              className="w-full text-xs px-4 py-2.5 rounded-lg bg-[#0F2537] text-white hover:bg-[#0A1A28] font-semibold transition-colors"
            >
              Update Password
            </button>
          </form>
        </Modal>
      )}

      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
    </AppLayout>
  )
}
