"use client"

import { HousingProfileForm } from "@/components/forms/housing-profile-form"
import { AgentProfileForm } from "@/components/forms/agent-profile-form"
import { UnitsManager } from "@/components/dashboard/units-manager"

interface CurrentUser {
  id: string
  name: string
  email: string
}

interface DashboardTabProps {
  dashboardTab: string
  setDashboardTab: (tab: string) => void
  showToast: (msg: string, type?: "success" | "error" | "info") => void
  currentUser: CurrentUser
}

export function DashboardTab({
  dashboardTab,
  setDashboardTab,
  showToast,
  currentUser,
}: DashboardTabProps) {
  return (
    <div className="p-6">
      {/* Housing Profile Tab */}
      {dashboardTab === "housing" && (
        <HousingProfileForm onShowToast={(msg) => showToast(msg, "info")} onSuccess={() => showToast("Profile saved!", "success")} />
      )}

      {/* Agent Profile Tab */}
      {dashboardTab === "agent" && (
        <AgentProfileForm onShowToast={(msg) => showToast(msg, "info")} onSuccess={() => showToast("Profile saved!", "success")} />
      )}

      {/* Units Tab */}
      {dashboardTab === "units" && <UnitsManager showToast={showToast} />}
    </div>
  )
}
