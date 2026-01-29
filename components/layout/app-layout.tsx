"use client"

import React from "react"
import { Loader2 } from "lucide-react"
import { Header } from "./header"
import { AppSidebar } from "./app-sidebar"
import type { AgentProfile } from "@/lib/types/database"

interface CurrentUser {
  id: string
  name: string
  email: string
}

interface AppLayoutProps {
  children: React.ReactNode
  authLoading?: boolean
  // Header props
  isAuthenticated: boolean
  isMounted: boolean
  currentUser: CurrentUser
  agentProfile: AgentProfile | null

  showProfileDropdown: boolean
  setShowProfileDropdown: (show: boolean) => void
  setShowChangePasswordModal: (show: boolean) => void
  setShowSignInModal: (show: boolean) => void
  onSignOut: () => void
  
  // Sidebar props
  // dashboardTab props REMOVED - managed by URL
  isDashboardOpen: boolean
  setIsDashboardOpen: (open: boolean) => void
  isSidebarCollapsed: boolean
  setIsSidebarCollapsed: (collapsed: boolean) => void
  setPendingAction: (action: string | null) => void
}

export function AppLayout({
  children,
  authLoading = false,
  isAuthenticated,
  isMounted,
  currentUser,
  agentProfile,
  showProfileDropdown,
  setShowProfileDropdown,
  setShowChangePasswordModal,
  setShowSignInModal,
  onSignOut,
  
  isDashboardOpen,
  setIsDashboardOpen,
  isSidebarCollapsed,
  setIsSidebarCollapsed,
  setPendingAction,
}: AppLayoutProps) {
  // Loading state
  if (authLoading) {
    return (
      <div className="flex h-screen items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-3">
          <Loader2 className="w-8 h-8 animate-spin text-teal-600" />
          <p className="text-sm text-slate-600">Loading...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-stone-50">
      {/* Header */}
      <Header
        isAuthenticated={isAuthenticated}
        isMounted={isMounted}
        currentUser={currentUser}
        agentProfile={agentProfile}
        showProfileDropdown={showProfileDropdown}
        setShowProfileDropdown={setShowProfileDropdown}
        setShowChangePasswordModal={setShowChangePasswordModal}
        setShowSignInModal={setShowSignInModal}
        onSignOut={onSignOut}
      />

      {/* Main Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <AppSidebar
          isDashboardOpen={isDashboardOpen}
          setIsDashboardOpen={setIsDashboardOpen}
          isSidebarCollapsed={isSidebarCollapsed}
          setIsSidebarCollapsed={setIsSidebarCollapsed}
          isAuthenticated={isAuthenticated}
          setShowSignInModal={setShowSignInModal}
          setPendingAction={setPendingAction}
        />

        {/* Main Content */}
        <main className="flex-1 overflow-y-auto">{children}</main>
      </div>
    </div>
  )
}
