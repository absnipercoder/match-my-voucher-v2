"use client"

import { useState, useEffect } from "react"
import { AgentProfileWizard } from "@/components/forms/agent-profile-wizard"
import { AgentSuccessView } from "@/components/forms/agent-success-view"
import { useAgentProfile } from "@/lib/hooks/use-agent-profile"
import { Loader2 } from "lucide-react"

export default function AgentProfilePage() {
  const { profile, hasProfile, isLoading, agentId, languageIds } = useAgentProfile()
  const [isEditing, setIsEditing] = useState(false)
  const [successMode, setSuccessMode] = useState<"view" | "create" | "update">("view")

  // Handlers
  const handleEdit = () => {
    setIsEditing(true)
  }

  const handleSuccess = (agentId: string, data?: any, isUpdate?: boolean) => {
    setIsEditing(false)
    setSuccessMode(isUpdate ? "update" : "create")
  }

  const getSuccessTitle = () => {
    if (successMode === "update") return "Profile Updated Successfully!"
    if (successMode === "create") return "Profile Created Successfully!"
    return "Agent Profile Active"
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-indigo-600" />
      </div>
    )
  }

  if (hasProfile && !isEditing && profile) {
    return (
      <AgentSuccessView
        agentId={agentId || ""}
        title={getSuccessTitle()}
        profileData={{
          display_first_name: profile.display_first_name || "",
          display_last_initial: profile.display_last_initial || "",
          brokerage_name: profile.broker_company || "",
          license_type: profile.license_type || "",
          license_expiration_date: profile.license_expiration_date || "",
          preferred_contact_method: profile.preferred_contact_method || "",
          service_zip_codes: profile.service_zip_codes || [],
          language_ids: languageIds || [],
          is_active: profile.is_active,
          inactivation_reason: profile.inactivation_reason || null,
          is_trial: profile.is_trial,
          is_subscribed: profile.is_subscribed,
          trial_ends_date: profile.trial_ends_date || undefined,
          subscription_start_date: profile.subscription_start_date || undefined,
        }}
        onEdit={handleEdit}
      />
    )
  }

  return (
    <AgentProfileWizard
      onSuccess={handleSuccess}
      onShowToast={(message, type) => {
        // You might want to use a real toast component here
        console.log(`[Toast ${type}]:`, message)
      }}
    />
  )
}
