"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import { TextInput, TextArea, Select } from "@/components/ui/form-elements"
import { useHousingProfile } from "@/lib/hooks/use-housing-profile"
import { useLookupData } from "@/lib/hooks/use-lookup-data"
import { useAgentDirectory } from "@/lib/hooks/use-agent-directory"
import type { HousingProfileInput } from "@/lib/types/database"

interface HousingProfileFormProps {
  onSuccess?: () => void
  onShowToast?: (message: string) => void
}

function formatPersonName(first?: string, last?: string) {
  if (!first && !last) return ""
  return `${first || ""} ${last || ""}`.trim()
}

export function HousingProfileForm({ onSuccess, onShowToast }: HousingProfileFormProps) {
  const { profile, moveReasonIds, languageIds, hasProfile, createProfile, updateProfile, toggleVisibility } = useHousingProfile()
  const { boroughs, voucherTypes, moveReasons, languages, isLoading: isLoadingLookup } = useLookupData()
  const { agents, searchAgent } = useAgentDirectory()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  // Initialize with empty defaults, will populate from profile in useEffect
  const [draft, setDraft] = useState<Partial<HousingProfileInput>>({
    first_name: "",
    last_name: "",
    borough_id: "",
    bedrooms: 1,
    household_size: 1,
    voucher_type_id: "",
    monthly_voucher_amount: undefined,
    desired_move_in_date: "",
    readiness: undefined,
    has_pets: false,
    pet_is_service_animal: false,
    pet_has_documentation: false,
    pet_description: "",
    message_to_landlord: "",
    bio: "",
    preferred_agent_id: undefined,
    move_reason_ids: [],
    language_ids: [],
    has_agent_in_house: false,
  })

  // ... (useEffect remains same) ...
  const [agentSearchMode, setAgentSearchMode] = useState<"theHouse" | "search">("search")
  const [searchAgentId, setSearchAgentId] = useState("")
  const [foundAgent, setFoundAgent] = useState<any>(null)
  const [agentAcknowledgements, setAgentAcknowledgements] = useState({
    commissionNotice: false,
    disclaimer: false,
  })

  // Load existing profile data
  useEffect(() => {
    if (profile) {
      setDraft({
        first_name: profile.first_name,
        last_name: profile.last_name,
        borough_id: profile.borough_id || "",
        bedrooms: profile.bedrooms,
        household_size: profile.household_size,
        voucher_type_id: profile.voucher_type_id || "",
        monthly_voucher_amount: profile.monthly_voucher_amount || undefined,
        desired_move_in_date: profile.desired_move_in_date || "",
        readiness: profile.readiness || undefined,
        has_pets: profile.has_pets,
        pet_is_service_animal: profile.pet_is_service_animal,
        pet_has_documentation: profile.pet_has_documentation,
        pet_description: profile.pet_description || "",
        message_to_landlord: profile.message_to_landlord || "",
        bio: profile.bio || "",
        preferred_agent_id: profile.preferred_agent_id || undefined,
        move_reason_ids: moveReasonIds,
        language_ids: languageIds,
        has_agent_in_house: profile.has_agent_in_house,
      })
      
      // Auto-set acknowledgements if editing
      if (hasProfile) {
        setAgentAcknowledgements({ commissionNotice: true, disclaimer: true })
      }

      // Determine agent mode
      if (profile.preferred_agent_id) {
        if (profile.has_agent_in_house) {
          setAgentSearchMode("theHouse")
        } else {
             setAgentSearchMode("search")
             // Fetch the agent details directly to ensure we get it even if inactive
             const fetchAgent = async () => {
                 try {
                     const supabase = getSupabaseBrowserClient()
                     if (!supabase) return

                     // Try to fetch agent profile (subject to RLS)
                     const { data, error } = await supabase
                        .from('agent_profiles')
                        .select('*')
                        .eq('id', profile.preferred_agent_id)
                        .single()
                     
                     if (data) {
                         // Construct display name
                         const displayName = data.display_first_name 
                            ? `${data.display_first_name} ${data.display_last_initial || ''}`
                            : `${data.first_name || ''} ${data.last_name || ''}`.trim()
                         
                         setFoundAgent({
                             ...data,
                             name: displayName || "Unknown Agent"
                         })
                         setSearchAgentId(data.agent_id)
                     } else {
                         // Agent exists in profile but could not be fetched (likely RLS/Inactive)
                         console.warn("Could not fetch details for selected agent (likely inactive/restricted). ID:", profile.preferred_agent_id)
                         setFoundAgent({
                             id: profile.preferred_agent_id,
                             name: "Agent Information Unavailable",
                             bio: "This agent may be inactive or restricted.",
                             agent_id: "UNKNOWN"
                         })
                         // Don't set searchAgentId to UUID as it confuses the search
                     }
                 } catch (err) {
                     console.error("Exception fetching agent:", err)
                 }
             }
             fetchAgent()
        }
      }
    }
  }, [profile, moveReasonIds, languageIds, hasProfile])

  const handleChange = (field: string, value: any) => {
    setDraft((prev) => ({ ...prev, [field]: value }))
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  // ... (handleMoveReason/LanguageToggle remains same) ...
  const handleMoveReasonToggle = (reasonId: string) => {
    setDraft((prev) => {
        const current = prev.move_reason_ids || []
        const updated = current.includes(reasonId) ? current.filter((id) => id !== reasonId) : [...current, reasonId]
        return { ...prev, move_reason_ids: updated }
    })
  }
  const handleLanguageToggle = (languageId: string) => {
    setDraft((prev) => {
        const current = prev.language_ids || []
        const updated = current.includes(languageId) ? current.filter((id) => id !== languageId) : [...current, languageId]
        return { ...prev, language_ids: updated }
    })
  }

  const handleSearchAgent = async () => {
    if (!searchAgentId.trim()) return
    const agent = await searchAgent(searchAgentId.trim())
    if (agent) {
      setFoundAgent(agent)
      handleChange("preferred_agent_id", agent.id)
      handleChange("has_agent_in_house", false)
      setDraft(d => ({ ...d, preferred_agent_id: agent.id, has_agent_in_house: false }))
    } else {
      setFoundAgent(null)
      onShowToast?.("Agent not found or is inactive.")
    }
  }

  const handleSelectTheHouse = () => {
     handleChange("has_agent_in_house", true)
     handleChange("preferred_agent_id", undefined)
     setFoundAgent(null)
     setSearchAgentId("")
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}
    
    if (!draft.first_name?.trim()) newErrors.first_name = "First name is required"
    if (!draft.last_name?.trim()) newErrors.last_name = "Last name is required"
    if (!draft.borough_id) newErrors.borough_id = "Borough is required"
    if (!draft.voucher_type_id) newErrors.voucher_type_id = "Voucher type is required"
    
    if (!draft.desired_move_in_date) {
        newErrors.desired_move_in_date = "Desired move-in date is required"
    }
    
    if (!draft.readiness) newErrors.readiness = "Move readiness is required"

    if (draft.has_pets) {
       // Just as an example, if description is mandatory when pets exist
       // if (!draft.pet_description?.trim()) newErrors.pet_description = "Please describe your pet"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
       onShowToast?.("Please fill in all required fields.")
       return
    }

    if (!draft.preferred_agent_id && !draft.has_agent_in_house) {
       onShowToast?.("Please select a preferred agent to continue.")
       return
    }
    if (!agentAcknowledgements.commissionNotice || !agentAcknowledgements.disclaimer) {
       onShowToast?.("Please acknowledge the commission notice and disclaimer to continue.")
       return
    }

    setIsSubmitting(true)

    try {
      if (hasProfile) {
        await updateProfile(draft)
        onShowToast?.("Housing Profile updated successfully")
      } else {
        await createProfile(draft as HousingProfileInput)
        onShowToast?.("Housing Profile created successfully")
      }
      onSuccess?.()
    } catch (err: any) {
      onShowToast?.(err.message || "Failed to save profile")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleToggleVisibility = async () => {
    try {
      const newVisibility = await toggleVisibility()
      onShowToast?.(
        newVisibility ? "Profile is now visible in Tenant Directory" : "Profile is now hidden from Tenant Directory",
      )
    } catch (err: any) {
      onShowToast?.(err.message || "Failed to toggle visibility")
    }
  }

  if (isLoadingLookup) {
    return <div className="p-4 text-center text-sm text-slate-500">Loading...</div>
  }

  const previewName = formatPersonName(draft.first_name, draft.last_name) || "Your Name"
  const selectedVoucherType = voucherTypes.find(v => v.id === draft.voucher_type_id)?.name || "Voucher"
  const selectedBorough = boroughs.find(b => b.id === draft.borough_id)?.name || "N/A"
  const agentName = foundAgent?.name || (draft.has_agent_in_house ? (draft.preferred_agent_id ? "Agent Assigned (The House)" : "The House (Auto-Assign)") : (draft.preferred_agent_id ? "Agent Selected" : "Not selected"))


  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)]">
      <form
        onSubmit={handleSubmit}
        className="border border-slate-200 rounded-xl p-4 bg-white text-xs space-y-4 shadow-sm"
      >
        <h2 className="font-semibold text-sm mb-1 text-slate-900">
          {hasProfile ? "Edit Housing Profile" : "Create Housing Profile"}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <TextInput
            label="First name"
            placeholder="e.g. Alicia"
            value={draft.first_name || ""}
            onChange={(e) => handleChange("first_name", e.target.value)}
            error={errors.first_name}
          />
          <TextInput
            label="Last name"
            placeholder="e.g. Flores"
            value={draft.last_name || ""}
            onChange={(e) => handleChange("last_name", e.target.value)}
            error={errors.last_name}
          />
        </div>

        <Select
          label="Borough"
          value={draft.borough_id || ""}
          onChange={(e) => handleChange("borough_id", e.target.value)}
          options={boroughs.map((b) => ({ value: b.id, label: b.name }))}
          includeEmpty
          error={errors.borough_id}
        />

        <Select
          label="Bedrooms needed"
          value={draft.bedrooms}
          onChange={(e) => handleChange("bedrooms", Number(e.target.value))}
          options={[
            { value: 0, label: "Studio" },
            { value: 1, label: "1 BR" },
            { value: 2, label: "2 BR" },
            { value: 3, label: "3 BR" },
            { value: 4, label: "4+ BR" },
          ]}
        />

        <Select
          label="Household size"
          value={draft.household_size}
          onChange={(e) => handleChange("household_size", Number(e.target.value))}
          options={[
            { value: 1, label: "1 person" },
            { value: 2, label: "2 people" },
            { value: 3, label: "3 people" },
            { value: 4, label: "4 people" },
            { value: 5, label: "5 people" },
            { value: 6, label: "6+ people" },
          ]}
        />

        <Select
          label="Voucher type"
          value={draft.voucher_type_id || ""}
          onChange={(e) => handleChange("voucher_type_id", e.target.value)}
          options={voucherTypes.map((v) => ({ value: v.id, label: v.name }))}
          includeEmpty
          error={errors.voucher_type_id}
        />

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Monthly voucher amount</label>
          <div className="relative">
            <span className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-500 text-xs">$</span>
            <input
              type="number"
              className="w-full pl-6 pr-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0F2537]"
              placeholder="e.g. 2000"
              value={draft.monthly_voucher_amount || ""}
              onChange={(e) => handleChange("monthly_voucher_amount", Number(e.target.value))}
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-1">Desired move-in date</label>
          <input
            type="date"
            className={`w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0F2537] ${errors.desired_move_in_date ? "border-red-500" : ""}`}
            value={draft.desired_move_in_date || ""}
            onChange={(e) => handleChange("desired_move_in_date", e.target.value)}
          />
          {errors.desired_move_in_date && <p className="text-xs text-red-600 mt-0.5">{errors.desired_move_in_date}</p>}
        </div>

        <Select
          label="Move readiness"
          value={draft.readiness || ""}
          onChange={(e) => handleChange("readiness", e.target.value as any)}
          options={["Ready now", "30 days", "60+ days"]}
          includeEmpty
          error={errors.readiness}
        />

        <div className="space-y-3 p-3 border border-slate-200 rounded-lg bg-slate-50/50">
          <label className="block text-xs font-semibold text-slate-900">Pet Information</label>
          <Select
            label="Do you have Pets?"
            value={draft.has_pets ? "Yes" : "No"}
            onChange={(e) => {
              const hasPets = e.target.value === "Yes"
              handleChange("has_pets", hasPets)
              if (!hasPets) {
                handleChange("pet_is_service_animal", false)
                handleChange("pet_has_documentation", false)
                handleChange("pet_description", "")
              }
            }}
            options={["Yes", "No"]}
            includeEmpty
          />

          {draft.has_pets && (
            <div className="space-y-3 pt-2 border-t border-slate-200">
              <Select
                label="Is your pet a service animal?"
                value={draft.pet_is_service_animal ? "Yes" : "No"}
                onChange={(e) => handleChange("pet_is_service_animal", e.target.value === "Yes")}
                options={["Yes", "No"]}
                includeEmpty
              />

              {draft.pet_is_service_animal && (
                <Select
                  label="Do you have documentation?"
                  value={draft.pet_has_documentation ? "Yes" : "No"}
                  onChange={(e) => handleChange("pet_has_documentation", e.target.value === "Yes")}
                  options={["Yes", "No"]}
                  includeEmpty
                />
              )}

              <TextInput
                label="Tell us about your pet (max 44 chars)"
                placeholder="e.g. Small friendly dog"
                value={draft.pet_description || ""}
                onChange={(e) => handleChange("pet_description", e.target.value.slice(0, 44))}
                maxLength={44}
              />
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-700 mb-2">Why are you looking to move?</label>
          <div className="flex flex-wrap gap-2">
            {moveReasons.map((reason) => {
              const isSelected = draft.move_reason_ids?.includes(reason.id) || false
              return (
                <button
                  key={reason.id}
                  type="button"
                  onClick={() => handleMoveReasonToggle(reason.id)}
                  className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors cursor-pointer ${
                    isSelected
                      ? "bg-[#0F2537] text-white"
                      : "bg-white text-slate-700 border border-slate-300 hover:border-slate-400"
                  }`}
                >
                  {reason.title}
                </button>
              )
            })}
          </div>
        </div>

        <TextArea
          label="Bio (max 60 chars)"
          placeholder="Tell us about yourself..."
          value={draft.bio || ""}
          onChange={(e) => handleChange("bio", e.target.value.slice(0, 60))}
          maxLength={60}
          rows={2}
        />

        <TextArea
          label="Message to Landlord (max 60 chars)"
          placeholder="Introduce yourself..."
          value={draft.message_to_landlord || ""}
          onChange={(e) => handleChange("message_to_landlord", e.target.value.slice(0, 60))}
          maxLength={60}
          rows={2}
        />

        {/* Agent Selection logic remains same */}
        <div className="space-y-2">
          {/* ... existing agent selection ... */}
          <label className="block text-xs font-semibold text-slate-900">Choose Your Preferred Agent</label>
          <p className="text-[11px] text-slate-600 mb-3">
            Your preferred agent will receive notifications when landlords match you.
          </p>

          <div className="flex gap-2 mb-3">
            <button
              type="button"
              onClick={() => {
                setAgentSearchMode("theHouse")
                handleSelectTheHouse()
              }}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                agentSearchMode === "theHouse"
                  ? "bg-[#0F2537] text-white"
                  : "bg-white text-slate-700 border border-slate-300"
              }`}
            >
              The House
            </button>
            <button
              type="button"
              onClick={() => {
                  setAgentSearchMode("search")
                  // Don't auto-clear if we already switched, but here we can
              }}
              className={`flex-1 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${
                agentSearchMode === "search"
                  ? "bg-[#0F2537] text-white"
                  : "bg-white text-slate-700 border border-slate-300"
              }`}
            >
              Find My Agent
            </button>
          </div>

          {agentSearchMode === "theHouse" && (
            <div className="bg-white rounded-lg p-3 border border-slate-200">
              <p className="text-xs font-medium text-slate-900">The House</p>
              <p className="text-[11px] text-slate-600 mt-1">
                MatchMyVoucher's in-house Preferred Agent will represent you throughout the entire transaction.
                We will assign an agent based on your location and language preferences.
              </p>
            </div>
          )}

          {agentSearchMode === "search" && (
            <div className="space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  className="flex-1 px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0F2537]"
                  placeholder="Enter Agent ID (e.g., HA-234-5678)"
                  value={searchAgentId}
                  onChange={(e) => setSearchAgentId(e.target.value.toUpperCase())}
                />
                <button
                  type="button"
                  onClick={handleSearchAgent}
                  className="px-4 py-1.5 rounded-lg text-xs font-medium bg-[#0F2537] text-white hover:bg-[#0A1A28]"
                >
                  Search
                </button>
              </div>
              {foundAgent && (
                <div className="bg-green-50 rounded-lg p-3 border border-green-200">
                  <p className="text-xs font-medium text-slate-900">{foundAgent.name}</p>
                  <p className="text-[11px] text-slate-600 mt-1">{foundAgent.bio}</p>
                  <span className="text-green-600 text-xs">Selected</span>
                </div>
              )}
            </div>
          )}

          {agentSearchMode && (
             <>
               <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mt-3">
                 <p className="text-[11px] font-medium text-amber-900 mb-2">Commission Notice</p>
                 <label className="flex items-start gap-2 cursor-pointer">
                   <input
                     type="checkbox"
                     checked={agentAcknowledgements.commissionNotice}
                     onChange={(e) =>
                       setAgentAcknowledgements((prev) => ({ ...prev, commissionNotice: e.target.checked }))
                     }
                     className="mt-0.5 h-4 w-4 rounded border-amber-300"
                   />
                   <span className="text-[10px] text-amber-900">I acknowledge the commission notice</span>
                 </label>
               </div>
               <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                 <p className="text-[11px] font-medium text-blue-900 mb-2">Fair Housing Disclaimer</p>
                 <label className="flex items-start gap-2 cursor-pointer">
                   <input
                     type="checkbox"
                     checked={agentAcknowledgements.disclaimer}
                     onChange={(e) => setAgentAcknowledgements((prev) => ({ ...prev, disclaimer: e.target.checked }))}
                     className="mt-0.5 h-4 w-4 rounded border-blue-300"
                   />
                   <span className="text-[10px] text-blue-900">I acknowledge the fair housing disclaimer</span>
                 </label>
               </div>
             </>
           )}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full text-xs px-3 py-2 rounded-full bg-[#0F2537] text-stone-50 hover:bg-[#0A1A28] font-semibold disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : hasProfile ? "Update Housing Profile" : "Create Housing Profile"}
        </button>

        {hasProfile && (
          <button
            type="button"
            onClick={handleToggleVisibility}
            className="w-full text-xs px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300"
          >
            {profile?.is_visible ? "Hide from Directory" : "Show in Directory"}
          </button>
        )}
      </form>
      
      {/* Sidebar logic remains same */}
       <div className="border border-slate-200 rounded-xl p-4 bg-white text-xs shadow-sm h-fit sticky top-6">
        <h2 className="font-semibold text-sm mb-3 text-slate-900">Profile Preview</h2>
        <div className="border border-slate-200 rounded-lg p-3 bg-slate-50">
          <div className="flex items-center justify-between mb-2">
            <span className="font-semibold text-sm text-slate-900">{previewName}</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#0f172a] text-white font-medium">
              {selectedVoucherType}
            </span>
          </div>
          <div className="space-y-1 text-[11px] text-slate-600">
            <p>
              <span className="font-medium">Borough:</span> {selectedBorough}
            </p>
            <p>
              <span className="font-medium">Bedrooms:</span> {draft.bedrooms}
            </p>
            <p>
              <span className="font-medium">Readiness:</span> {draft.readiness || "N/A"}
            </p>
            <p>
              <span className="font-medium">Pets:</span>{" "}
              {draft.has_pets ? draft.pet_description || "Yes" : "No"}
            </p>
            <p>
              <span className="font-medium">Preferred Agent:</span> {agentName}
            </p>
          </div>
        </div>
        <p className="mt-3 text-[10px] text-slate-500">
          Status:{" "}
          {hasProfile ? (profile?.is_visible ? "Visible in Directory" : "Hidden") : "Not created"}
        </p>
      </div>

    </div>
  )
}
