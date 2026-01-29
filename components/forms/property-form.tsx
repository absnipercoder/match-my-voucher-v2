"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { X } from "lucide-react"
import { TextInput, Select } from "@/components/ui/form-elements"
import { useProperties } from "@/lib/hooks/use-properties"
import { useLookupData } from "@/lib/hooks/use-lookup-data"
import { useAgentDirectory } from "@/lib/hooks/use-agent-directory"
import { useConfirm } from "@/lib/hooks/use-confirm"
import type { PropertyInput, Property } from "@/lib/types/database"

interface PropertyFormProps {
  editingProperty?: Property | null
  onSuccess?: () => void
  onCancel?: () => void
  onShowToast?: (message: string) => void
}

export function PropertyForm({ editingProperty, onSuccess, onCancel, onShowToast }: PropertyFormProps) {
  const { createProperty, updateProperty, deleteProperty } = useProperties()
  const { boroughs, isLoading: isLoadingLookup } = useLookupData()
  const { searchAgent, getAgent } = useAgentDirectory()
  const { confirm: showConfirm } = useConfirm()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [agentSearchMode, setAgentSearchMode] = useState<"theHouse" | "search" | "selfRep">("theHouse")
  const [searchAgentId, setSearchAgentId] = useState("")
  const [foundAgent, setFoundAgent] = useState<any>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})

  const [draft, setDraft] = useState<Partial<PropertyInput>>({
    unit_title: "",
    owner_name: "",
    contact_phone: "",
    contact_email: "",
    borough_id: "",
    zipcode: "",
    bedrooms: 1,
    approximate_rent: undefined,
    available_date: "",
    minimum_lease_term: undefined,
    utilities_description: "",
    has_agent_assigned: true,
    assigned_agent_id: undefined,
    is_self_representative: false,
  })

  // Load existing property data for editing
  useEffect(() => {
    if (editingProperty) {
      setDraft({
        unit_title: editingProperty.unit_title,
        owner_name: editingProperty.owner_name || "",
        contact_phone: editingProperty.contact_phone || "",
        contact_email: editingProperty.contact_email || "",
        borough_id: editingProperty.borough_id || "",
        zipcode: editingProperty.zipcode || "",
        bedrooms: editingProperty.bedrooms,
        approximate_rent: editingProperty.approximate_rent || undefined,
        available_date: editingProperty.available_date || "",
        minimum_lease_term: editingProperty.minimum_lease_term || undefined,
        utilities_description: editingProperty.utilities_description || "",
        has_agent_assigned: editingProperty.has_agent_assigned,
        assigned_agent_id: editingProperty.assigned_agent_id || undefined,
        is_self_representative: editingProperty.is_self_representative,
      })

      // Determine agent mode based on property data
      if (editingProperty.is_self_representative) {
        setAgentSearchMode("selfRep")
      } else if (editingProperty.assigned_agent_id) {
        setAgentSearchMode("search")
        // Fetch agent details for display - assigned_agent_id is a UUID, so we use getAgent
        if (getAgent) {
             getAgent(editingProperty.assigned_agent_id).then((agent) => {
              if (agent) {
                setFoundAgent(agent)
                // We do not pre-fill the search input, as per user request
                // setSearchAgentId(agent.agent_id)
              }
            })
        }
      } else {
        // No assigned agent and not self-rep means "The House"
        setAgentSearchMode("theHouse")
      }
    }
  }, [editingProperty])

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    // Borough validation
    if (!draft.borough_id || draft.borough_id === "") {
        newErrors.borough_id = "Please select a borough"
    }

    // Owner name validation
    if (!draft.owner_name || draft.owner_name.trim().length < 2) {
      newErrors.owner_name = "Owner name is required"
    }

    // Unit title validation
    if (!draft.unit_title || draft.unit_title.trim().length < 5) {
      newErrors.unit_title = "Unit title must be at least 5 characters"
    }

    // Contact phone validation
    if (!draft.contact_phone || draft.contact_phone.trim() === "") {
      newErrors.contact_phone = "Contact phone is required"
    } else if (!/\d{10,}/.test(draft.contact_phone.replace(/\D/g, ""))) {
      newErrors.contact_phone = "Please enter a valid phone number (at least 10 digits)"
    }

    // Contact email validation
    if (!draft.contact_email || draft.contact_email.trim() === "") {
      newErrors.contact_email = "Contact email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.contact_email)) {
      newErrors.contact_email = "Please enter a valid email address"
    }

    // Zipcode validation
    if (!draft.zipcode || draft.zipcode.trim() === "") {
      newErrors.zipcode = "Zip code is required"
    } else if (!/^\d{5}$/.test(draft.zipcode)) {
      newErrors.zipcode = "Please enter a valid 5-digit zip code"
    }

    // Available date validation
    if (!draft.available_date || draft.available_date.trim() === "") {
      newErrors.available_date = "Available date is required"
    }

    // Approximate rent validation
    if (!draft.approximate_rent || draft.approximate_rent <= 0) {
      newErrors.approximate_rent = "Rent is required and must be a positive number"
    }
    
    // Minimum lease term validation
    if (!draft.minimum_lease_term) {
        newErrors.minimum_lease_term = "Minimum lease term is required"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleChange = (field: string, value: any) => {
    setDraft((prev) => ({ ...prev, [field]: value }))
    // Clear error for this field when user starts typing
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const handleSearchAgent = async () => {
    if (!searchAgentId.trim()) return
    const agent = await searchAgent(searchAgentId.trim())
    if (agent) {
      setFoundAgent(agent)
      handleChange("assigned_agent_id", agent.id)
      handleChange("has_agent_assigned", true)
      handleChange("is_self_representative", false)
    } else {
      onShowToast?.("Agent not found")
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!validateForm()) {
      onShowToast?.("Please fix the errors before submitting")
      return
    }

    setIsSubmitting(true)

    try {
      if (editingProperty) {
        await updateProperty(editingProperty.id, draft)
        onShowToast?.("Unit updated successfully")
      } else {
        await createProperty(draft as PropertyInput)
        onShowToast?.("Unit added successfully")
      }
      onSuccess?.()
    } catch (err: any) {
      onShowToast?.(err.message || "Failed to save unit")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async () => {
    if (!editingProperty) return
    const confirmed = await showConfirm(
      "Delete Unit",
      "Are you sure you want to delete this unit? This action cannot be undone."
    )
    if (!confirmed) return

    try {
      await deleteProperty(editingProperty.id)
      onShowToast?.("Unit deleted")
      onSuccess?.()
    } catch (err: any) {
      onShowToast?.(err.message || "Failed to delete unit")
    }
  }

  if (isLoadingLookup) {
    return <div className="p-4 text-center text-sm text-slate-500">Loading...</div>
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm space-y-4"
    >
      <div className="border-b border-slate-200 pb-4 mb-4">
        <h2 className="text-lg font-semibold text-slate-900">{editingProperty ? "Edit Unit" : "Add a Unit"}</h2>
        <p className="text-sm text-slate-600 mt-1">Fill in the property details below</p>
      </div>

      <div className="space-y-4">
        <div>
          <TextInput
            label="Unit title *"
            placeholder="e.g. 3BR near Yankee Stadium"
            value={draft.unit_title || ""}
            onChange={(e) => handleChange("unit_title", e.target.value)}
          />
          {errors.unit_title && (
            <p className="text-xs text-red-600 mt-1">{errors.unit_title}</p>
          )}
        </div>

        <div>
          <TextInput
            label="Owner/Contact name *"
            placeholder="e.g. John Smith"
            value={draft.owner_name || ""}
            onChange={(e) => handleChange("owner_name", e.target.value)}
          />
          {errors.owner_name && (
            <p className="text-xs text-red-600 mt-1">{errors.owner_name}</p>
          )}
        </div>

        <div>
          <TextInput
            label="Contact phone *"
            type="tel"
            placeholder="e.g. (555) 123-4567"
            value={draft.contact_phone || ""}
            onChange={(e) => handleChange("contact_phone", e.target.value)}
          />
          {errors.contact_phone && (
            <p className="text-xs text-red-600 mt-1">{errors.contact_phone}</p>
          )}
        </div>

        <div>
          <TextInput
            label="Contact email *"
            type="email"
            placeholder="e.g. owner@example.com"
            value={draft.contact_email || ""}
            onChange={(e) => handleChange("contact_email", e.target.value)}
          />
          {errors.contact_email && (
            <p className="text-xs text-red-600 mt-1">{errors.contact_email}</p>
          )}
        </div>

        <div>
          <Select
            label="Borough *"
            value={draft.borough_id || ""}
            onChange={(e) => handleChange("borough_id", e.target.value)}
            options={boroughs.map((b) => ({ value: b.id, label: b.name }))}
            includeEmpty
          />
           {errors.borough_id && (
            <p className="text-xs text-red-600 mt-1">{errors.borough_id}</p>
          )}
        </div>

        <div>
          <TextInput
            label="Zip Code *"
            placeholder="e.g. 10001"
            value={draft.zipcode || ""}
            onChange={(e) => {
              const value = e.target.value.replace(/\D/g, "").slice(0, 5)
              handleChange("zipcode", value)
            }}
            maxLength={5}
          />
          {errors.zipcode && (
            <p className="text-xs text-red-600 mt-1">{errors.zipcode}</p>
          )}
        </div>

        <div>
          <Select
            label="Bedrooms *"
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
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Approximate rent *</label>
          <div className="relative">
            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">$</span>
            <input
              type="number"
              className="w-full pl-8 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2537] focus:border-transparent"
              placeholder="e.g. 2500"
              value={draft.approximate_rent || ""}
              onChange={(e) => handleChange("approximate_rent", Number(e.target.value))}
            />
          </div>
          {errors.approximate_rent && (
            <p className="text-xs text-red-600 mt-1">{errors.approximate_rent}</p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">Available date *</label>
          <input
            type="date"
            className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0F2537] focus:border-transparent"
            value={draft.available_date || ""}
            onChange={(e) => handleChange("available_date", e.target.value)}
          />
          {errors.available_date && (
            <p className="text-xs text-red-600 mt-1">{errors.available_date}</p>
          )}
        </div>

        <div>
          <Select
            label="Minimum lease term *"
            value={draft.minimum_lease_term || ""}
            onChange={(e) => handleChange("minimum_lease_term", e.target.value as any)}
            options={["1 year", "2 year", "Flexible"]}
            includeEmpty
          />
            {errors.minimum_lease_term && (
            <p className="text-xs text-red-600 mt-1">{errors.minimum_lease_term}</p>
          )}
        </div>

        <div>
          <TextInput
            label="Utilities included"
            placeholder="e.g. Heat and hot water"
            value={draft.utilities_description || ""}
            onChange={(e) => handleChange("utilities_description", e.target.value)}
          />
        </div>
      </div>

      {/* Agent assignment section */}
      <div className="border border-slate-200 rounded-lg p-4 bg-slate-50 mt-6">
        <label className="block text-sm font-semibold text-slate-900 mb-1">Assign Agent for This Unit</label>
        <p className="text-xs text-slate-600 mb-3">
          Your assigned agent will receive match notifications for this unit.
        </p>

        <div className="grid grid-cols-3 gap-2 mb-4">
          <button
            type="button"
            onClick={() => {
              setAgentSearchMode("theHouse")
              handleChange("assigned_agent_id", null)
              handleChange("has_agent_assigned", true)
              handleChange("is_self_representative", false)
              setFoundAgent(null)
            }}
            className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              agentSearchMode === "theHouse"
                ? "bg-[#0F2537] text-white"
                : "bg-white text-slate-700 border border-slate-300 hover:border-slate-400"
            }`}
          >
            The House
          </button>
          <button
            type="button"
            onClick={() => setAgentSearchMode("search")}
            className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              agentSearchMode === "search"
                ? "bg-[#0F2537] text-white"
                : "bg-white text-slate-700 border border-slate-300 hover:border-slate-400"
            }`}
          >
            I already have an agent
          </button>
          <button
            type="button"
            onClick={() => {
              setAgentSearchMode("selfRep")
              handleChange("assigned_agent_id", null)
              handleChange("has_agent_assigned", false)
              handleChange("is_self_representative", true)
              setFoundAgent(null)
            }}
            className={`px-3 py-2.5 rounded-lg text-sm font-medium transition-colors cursor-pointer ${
              agentSearchMode === "selfRep"
                ? "bg-[#0F2537] text-white"
                : "bg-white text-slate-700 border border-slate-300 hover:border-slate-400"
            }`}
          >
            Self Rep
          </button>
        </div>

        {agentSearchMode === "theHouse" && (
          <div className="bg-white rounded-lg p-3 border border-slate-200">
            <p className="text-xs font-medium text-slate-900">The House</p>
            <p className="text-[11px] text-slate-600 mt-1">
              MatchMyVoucher in-house team will support the matching process at no commission cost.
            </p>
          </div>
        )}

        {agentSearchMode === "search" && (
          <div className="space-y-2">
            <div className="flex gap-2">
              <input
                type="text"
                className="flex-1 px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0F2537]"
                placeholder="Enter Agent ID (e.g., AG-234-5678)"
                value={searchAgentId}
                onChange={(e) => setSearchAgentId(e.target.value.toUpperCase())}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault()
                    handleSearchAgent()
                  }
                }}
              />
              <button
                type="button"
                onClick={handleSearchAgent}
                className="px-4 py-1.5 rounded-lg text-xs font-medium bg-[#0F2537] text-white hover:bg-[#0A1A28] cursor-pointer"
              >
                Search
              </button>
            </div>
            {foundAgent ? (
              <div className="bg-green-50 rounded-lg p-3 border border-green-200 animate-in fade-in slide-in-from-top-1 relative">
                <button 
                  type="button"
                  onClick={() => {
                    setFoundAgent(null)
                    setSearchAgentId("")
                    handleChange("assigned_agent_id", null)
                    // If they remove the specific agent but stay in this mode, we assume they need to search again.
                    // We don't necessarily reset has_agent_assigned because they are still in the intent of having one.
                    // But effectively no specific agent is assigned yet.
                  }}
                  className="absolute top-2 right-2 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-white/50 transition-colors"
                  title="Remove agent"
                >
                  <X className="w-4 h-4" />
                </button>
                <p className="text-xs font-medium text-slate-900 pr-6">{foundAgent.name}</p>
                <p className="text-[11px] text-slate-600 mt-1">{foundAgent.bio}</p>
                <p className="text-[10px] text-slate-500 mt-2">Agent ID: {foundAgent.agent_id}</p>
              </div>
            ) : null}
          </div>
        )}

        {agentSearchMode === "selfRep" && (
          <div className="bg-white rounded-lg p-3 border border-slate-200">
            <p className="text-xs font-medium text-slate-900">Self Representative</p>
            <p className="text-[11px] text-slate-600 mt-1">
              You are not working with an agent and have chosen to represent yourself in the matching and leasing process. You will communicate with the tenant's agent, not directly with the tenant.
            </p>
          </div>
        )}
      </div>

      <div className="flex gap-3 mt-6">
        <button
          type="submit"
          disabled={isSubmitting}
          className="flex-1 px-4 py-2.5 rounded-lg bg-[#0F2537] text-white text-sm font-semibold hover:bg-[#0A1A28] transition-colors disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
        >
          {isSubmitting ? "Saving..." : editingProperty ? "Update Unit" : "Add Unit"}
        </button>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 rounded-lg text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors cursor-pointer"
          >
            Cancel
          </button>
        )}
      </div>

      {editingProperty && (
        <button
          type="button"
          onClick={handleDelete}
          className="w-full mt-3 px-4 py-2.5 rounded-lg bg-red-50 hover:bg-red-100 text-red-600 text-sm font-medium border border-red-200 transition-colors cursor-pointer"
        >
          Delete Unit
        </button>
      )}
    </form>
  )
}
