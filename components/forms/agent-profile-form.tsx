"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { TextInput, TextArea, Select, Modal } from "@/components/ui/form-elements"
import { useAgentProfile } from "@/lib/hooks/use-agent-profile"
import { useLookupData } from "@/lib/hooks/use-lookup-data"
import type { AgentProfileInput } from "@/lib/types/database"

interface AgentProfileFormProps {
  onSuccess?: () => void
  onShowToast?: (message: string) => void
}

export function AgentProfileForm({ onSuccess, onShowToast }: AgentProfileFormProps) {
  const {
    profile,
    languageIds,
    hasProfile,
    isActive,
    isSubscribed,
    isTrial,
    agentId,
    getDaysRemainingInTrial,
    createProfile,
    updateProfile,
    toggleActive,
  } = useAgentProfile()
  const { states, boroughs, languages, isLoading: isLoadingLookup } = useLookupData()

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showWelcomeModal, setShowWelcomeModal] = useState(false)
  const [pendingProfileData, setPendingProfileData] = useState<AgentProfileInput | null>(null)
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  const [inviteEmails, setInviteEmails] = useState("")

  // Payment mock details
  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: "",
    cardName: "",
    expiryDate: "",
    cvv: "",
  })

  // ... (draft state definition remains same)
  const [draft, setDraft] = useState<Partial<AgentProfileInput>>({
    first_name: "",
    last_name: "",
    phone: "",
    email: "",
    license_number: "",
    broker_company: "",
    service_area_state_id: "",
    service_area_borough_id: "",
    service_area_zipcode: "",
    bio: "",
    language_ids: [],
  })

  // ... (useEffect remains same) ...
  useEffect(() => {
    if (profile) {
      setDraft({
        first_name: profile.first_name,
        last_name: profile.last_name,
        phone: profile.phone || "",
        email: profile.email || "",
        license_number: profile.license_number || "",
        broker_company: profile.broker_company || "",
        service_area_state_id: profile.service_area_state_id || "",
        service_area_borough_id: profile.service_area_borough_id || "",
        service_area_zipcode: profile.service_area_zipcode || "",
        bio: profile.bio || "",
        language_ids: languageIds,
      })
    }
  }, [profile, languageIds])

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

  const handleLanguageToggle = (languageId: string) => {
    setDraft((prev) => {
      const current = prev.language_ids || []
      const updated = current.includes(languageId) ? current.filter((id) => id !== languageId) : [...current, languageId]
      
      // Clear error if at least one language is selected
      if (updated.length > 0 && errors.language_ids) {
         setErrors((errs) => {
             const newErrors = { ...errs }
             delete newErrors.language_ids
             return newErrors
         })
      }
      return { ...prev, language_ids: updated }
    })
  }

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {}

    if (!draft.first_name?.trim()) newErrors.first_name = "First Name is required"
    if (!draft.last_name?.trim()) newErrors.last_name = "Last Name is required"
    
    if (!draft.phone?.trim()) {
        newErrors.phone = "Phone Number is required"
    } else if (!/\d{10,}/.test((draft.phone || "").replace(/\D/g, ""))) {
        newErrors.phone = "Please enter a valid phone number"
    }

    if (!draft.email?.trim()) {
        newErrors.email = "Email is required"
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email || "")) {
        newErrors.email = "Please enter a valid email address"
    }

    if (!draft.license_number?.trim()) newErrors.license_number = "Real Estate License Number is required"
    
    if (!draft.service_area_state_id) newErrors.service_area_state_id = "State is required"
    if (!draft.service_area_borough_id) newErrors.service_area_borough_id = "Borough is required"
    if (!draft.service_area_zipcode?.trim()) {
        newErrors.service_area_zipcode = "Zipcode is required"
    } else if (!/^\d{5}$/.test(draft.service_area_zipcode)) {
        newErrors.service_area_zipcode = "Invalid zip code"
    }

    if (!draft.bio?.trim()) {
        newErrors.bio = "Bio is required"
    } else if ((draft.bio?.length || 0) < 60) {
        newErrors.bio = `Bio must be at least 60 characters (${60 - (draft.bio?.length || 0)} more needed)`
    }

    if (!draft.language_ids || draft.language_ids.length === 0) {
        newErrors.language_ids = "Please select at least one language"
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!validateForm()) {
      onShowToast?.("Please fix the errors before submitting")
      return
    }

    // For new profiles, show payment modal first
    if (!hasProfile) {
      setPendingProfileData(draft as AgentProfileInput)
      setShowPaymentModal(true)
      return
    }

    // Update existing profile
    setIsSubmitting(true)
    try {
      await updateProfile(draft)
      onShowToast?.("Agent Profile updated successfully")
      onSuccess?.()
    } catch (err: any) {
      onShowToast?.(err.message || "Failed to update profile")
    } finally {
      setIsSubmitting(false)
    }
  }

  // ... (handlePaymentComplete, handleToggleActive, handleInviteClients remain same)
  const handlePaymentComplete = async () => {
    if (!pendingProfileData) return
    
    setIsSubmitting(true)
    try {
      // Create profile (which starts trial automatically in hook)
      await createProfile(pendingProfileData)
      setShowPaymentModal(false)
      setShowWelcomeModal(true)
      onShowToast?.("Welcome to MatchMyVoucher!")
    } catch (err: any) {
      onShowToast?.(err.message || "Failed to create profile")
    } finally {
       setIsSubmitting(false)
    }
  }

  const handleToggleActive = async () => {
    try {
      const newActive = await toggleActive()
      onShowToast?.(newActive ? "Agent Profile is now ACTIVE" : "Agent Profile is now OFF")
    } catch (err: any) {
      onShowToast?.(err.message || "Failed to toggle status")
    }
  }

  const handleInviteClients = () => {
    if (!inviteEmails.trim()) return
    onShowToast?.(`Invites sent to ${inviteEmails.split('\n').length} clients!`)
    setInviteEmails("")
  }

  if (isLoadingLookup) {
    return <div className="p-4 text-center text-sm text-slate-500">Loading...</div>
  }

  return (
    <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)]">
      {/* Main Form Column */}
      <form
        onSubmit={handleSubmit}
        className="border border-slate-200 rounded-xl p-4 bg-white text-xs space-y-4 shadow-sm"
      >
        <h2 className="font-semibold text-sm mb-1 text-slate-900">
          {hasProfile ? "Edit Agent Profile" : "Become a Preferred Agent"}
        </h2>

        {isSubscribed && (
          <div
            className={`border rounded-lg p-3 ${isTrial ? "bg-green-50 border-green-200" : "bg-blue-50 border-blue-200"}`}
          >
            {isTrial ? (
              <p className="text-[11px] font-semibold text-green-700">
                Free Trial Active - {getDaysRemainingInTrial()} days remaining
              </p>
            ) : (
              <p className="text-[11px] font-semibold text-blue-700">Active Membership - $99/month</p>
            )}
          </div>
        )}

        {hasProfile && agentId && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <p className="text-[10px] text-slate-600 mb-1">Your unique Agent ID</p>
            <p className="text-lg font-bold text-[#0F2537] tracking-wide">{agentId}</p>
            <p className="text-[10px] text-slate-600 mt-1">Share this ID with your clients.</p>
          </div>
        )}

        {!hasProfile && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <h3 className="font-semibold text-xs text-amber-900 mb-1">Become a Member Agent</h3>
            <ul className="text-[10px] text-slate-700 space-y-1 list-disc list-inside">
              <li>30 days free trial</li>
              <li>$99/month after trial - cancel anytime</li>
              <li>Get your unique Agent ID</li>
              <li>Receive match notifications for your clients</li>
            </ul>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <TextInput
            label="First Name *"
            placeholder="e.g. Lisa"
            value={draft.first_name || ""}
            onChange={(e) => handleChange("first_name", e.target.value)}
            error={errors.first_name}
          />
          <TextInput
            label="Last Name *"
            placeholder="e.g. Morales"
            value={draft.last_name || ""}
            onChange={(e) => handleChange("last_name", e.target.value)}
            error={errors.last_name}
          />
        </div>

        <TextInput
          label="Phone Number *"
          placeholder="e.g. (212) 555-1234"
          value={draft.phone || ""}
          onChange={(e) => handleChange("phone", e.target.value)}
          error={errors.phone}
        />
        <TextInput
          label="Email *"
          type="email"
          placeholder="e.g. lisa@example.com"
          value={draft.email || ""}
          onChange={(e) => handleChange("email", e.target.value)}
          error={errors.email}
        />
        <TextInput
          label="Real Estate License Number *"
          placeholder="e.g. 12345678"
          value={draft.license_number || ""}
          onChange={(e) => handleChange("license_number", e.target.value)}
          error={errors.license_number}
        />
        <TextInput
          label="Broker / Company"
          placeholder="e.g. ABC Realty Group"
          value={draft.broker_company || ""}
          onChange={(e) => handleChange("broker_company", e.target.value)}
        />

        <div className="space-y-2">
          <label className="block text-[11px] font-medium text-slate-700">Service Area *</label>
          <Select
            value={draft.service_area_state_id || ""}
            onChange={(e) => handleChange("service_area_state_id", e.target.value)}
            options={states.map(s => ({ value: s.id, label: s.name }))}
            includeEmpty
            label=""
            error={errors.service_area_state_id}
            placeholder="Select State"
          />
          <Select
            value={draft.service_area_borough_id || ""}
            onChange={(e) => handleChange("service_area_borough_id", e.target.value)}
            options={boroughs.map(b => ({ value: b.id, label: b.name }))}
            includeEmpty
            label="" 
            error={errors.service_area_borough_id}
            placeholder="Select Borough"
          />
          <TextInput
            label="Zipcode"
            placeholder="e.g. 10001"
            value={draft.service_area_zipcode || ""}
            onChange={(e) => handleChange("service_area_zipcode", e.target.value)}
            error={errors.service_area_zipcode}
          />
        </div>

        <TextArea
          label="Short bio (60 characters minimum) *"
          placeholder="Who you serve, what you're great at."
          value={draft.bio || ""}
          onChange={(e) => handleChange("bio", e.target.value)}
          error={errors.bio}
        />
        
        <div>
           <label className="block text-[11px] font-medium text-slate-700 mb-1">Languages *</label>
           <div className="flex flex-wrap gap-2">
             {languages.map((lang) => {
               const isSelected = draft.language_ids?.includes(lang.id) || false
               return (
                 <button
                   key={lang.id}
                   type="button"
                   onClick={() => handleLanguageToggle(lang.id)}
                   className={`px-3 py-1.5 rounded-full text-xs font-medium transition-colors ${
                     isSelected
                       ? "bg-[#0F2537] text-white"
                       : "bg-white text-slate-700 border border-slate-300 hover:border-slate-400"
                   }`}
                 >
                   {lang.name}
                 </button>
               )
             })}
           </div>
           {errors.language_ids && <p className="text-xs text-red-600 mt-1">{errors.language_ids}</p>}
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="mt-2 w-full text-xs px-3 py-2 rounded-full bg-[#0F2537] text-stone-50 hover:bg-[#0A1A28] font-semibold disabled:opacity-50"
        >
          {isSubmitting ? "Saving..." : hasProfile ? "Update Agent Profile" : "Create Agent Profile & Start Free Trial"}
        </button>

        {hasProfile && (
          <button
            type="button"
            onClick={handleToggleActive}
            className="w-full text-xs px-3 py-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-300"
          >
            {isActive ? "Turn OFF Agent Profile" : "Turn ON Agent Profile"}
          </button>
        )}
      </form>

      {/* Sidebar: Status & Invites */}
      <div className="border border-slate-200 rounded-xl p-4 bg-white text-xs shadow-sm h-fit sticky top-6">
        <h2 className="font-semibold text-sm mb-2 text-slate-900">Agent Status & Client Invites</h2>
        <div className="space-y-1 text-[11px]">
          <p>
            <span className="font-medium text-slate-800">Profile:</span>{" "}
            {hasProfile ? "Created" : "Not created yet"}
          </p>
          <p>
            <span className="font-medium text-slate-800">Membership:</span>{" "}
            {isSubscribed
              ? isTrial
                ? `Free Trial (${getDaysRemainingInTrial()} days left)`
                : "Active ($99/month)"
              : "Not subscribed"}
          </p>
          <p>
            <span className="font-medium text-slate-800">Visibility:</span> {isActive ? "ON" : "OFF"}
          </p>
          {hasProfile && agentId && (
            <p>
              <span className="font-medium text-slate-800">Agent ID:</span> {agentId}
            </p>
          )}
        </div>

        {hasProfile && (
          <div className="mt-4 space-y-2">
            <label className="block text-[11px] font-medium text-slate-700">Invite Clients (one email per line)</label>
            <textarea
              className="w-full px-2 py-1.5 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#0F2537]"
              placeholder="client1@example.com&#10;client2@example.com"
              value={inviteEmails}
              onChange={(e) => setInviteEmails(e.target.value)}
              rows={3}
            />
            <button
              type="button"
              onClick={handleInviteClients}
              className="w-full text-xs px-3 py-2 rounded-full bg-[#0F2537] text-stone-50 hover:bg-[#0A1A28] font-semibold"
            >
              Send Invites
            </button>
          </div>
        )}
      </div>

       {/* Payment Modal */}
       {showPaymentModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0F2537] text-white px-5 py-3">
              <h2 className="text-base font-bold">Membership Payment</h2>
              <p className="text-xs text-stone-200">Start your 30-day free trial</p>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault()
                handlePaymentComplete()
              }}
              className="p-5 space-y-4"
            >
              {/* Mock payment form content - assuming standard required/error handling logic handled by form submission or simple pass-through for mock */}
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <h3 className="font-semibold text-xs text-green-900 mb-1.5">30 Days Free Trial</h3>
                <ul className="text-xs text-slate-700 space-y-0.5">
                  <li>No charge today</li>
                  <li>Full platform access for 30 days</li>
                  <li>$99/month after trial - cancel anytime</li>
                </ul>
              </div>
              <div className="space-y-3">
                <TextInput
                  label="Card number"
                  placeholder="XXXX XXXX XXXX XXXX"
                  value={paymentDetails.cardNumber}
                  onChange={(e) => setPaymentDetails((prev) => ({ ...prev, cardNumber: e.target.value }))}
                />
                <TextInput
                  label="Name on card"
                  placeholder="e.g. John Doe"
                  value={paymentDetails.cardName}
                  onChange={(e) => setPaymentDetails((prev) => ({ ...prev, cardName: e.target.value }))}
                />
                <div className="grid grid-cols-2 gap-3">
                  <TextInput
                    label="Expiry (MM/YY)"
                    placeholder="MM/YY"
                    value={paymentDetails.expiryDate}
                    onChange={(e) => setPaymentDetails((prev) => ({ ...prev, expiryDate: e.target.value }))}
                  />
                  <TextInput
                    label="CVV"
                    placeholder="XXX"
                    value={paymentDetails.cvv}
                    onChange={(e) => setPaymentDetails((prev) => ({ ...prev, cvv: e.target.value }))}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowPaymentModal(false)}
                  className="text-xs px-4 py-2 rounded-full bg-slate-100 text-slate-800 border border-slate-300"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="text-xs px-4 py-2 rounded-full bg-[#0F2537] text-stone-50 font-semibold disabled:opacity-50"
                >
                  {isSubmitting ? "Processing..." : "Start Free Trial"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Welcome Modal remains same */}
      {showWelcomeModal && (
        <Modal title="" onClose={() => setShowWelcomeModal(false)}>
          <div className="text-center space-y-4 py-4">
            <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
              <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <h2 className="text-lg font-bold text-[#0F2537]">Welcome to MatchMyVoucher!</h2>
            <div className="bg-blue-50 border-2 border-blue-200 rounded-xl p-4">
              <p className="text-[11px] text-slate-600 mb-2">Your unique Agent ID</p>
              <p className="text-2xl font-bold text-[#0F2537] tracking-wide">{agentId}</p>
              <p className="text-[10px] text-slate-600 mt-2">Share this ID with your clients.</p>
            </div>
            <button
              onClick={() => {
                setShowWelcomeModal(false)
                onSuccess?.()
              }}
              className="w-full text-xs px-4 py-2.5 rounded-full bg-[#0F2537] text-stone-50 font-semibold"
            >
              Get Started
            </button>
          </div>
        </Modal>
      )}
    </div>
  )
}
