"use client"

import type React from "react"
import { useState, useEffect, useRef } from"react"
import { TextInput, TextArea, Select } from "@/components/ui/form-elements"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useAgentProfile } from "@/lib/hooks/use-agent-profile"
import { useLookupData } from "@/lib/hooks/use-lookup-data"
import { useSubscription } from "@/lib/hooks/use-subscription"
import { RenewSubscriptionModal } from "@/components/modals/renew-subscription-modal"
import type { AgentProfileInput } from "@/lib/types/database"
import {
  AlertCircle,
  CheckCircle2,
  ChevronRight,
  Shield,
  MapPin,
  Globe,
  Award,
  Building,
  FileCheck,
} from "lucide-react"

interface AgentProfileWizardProps {
  onSuccess?: (agentId: string, data?: any, isUpdate?: boolean) => void
  onShowToast?: (message: string, type?: "success" | "error" | "info") => void
}

interface FormData extends Partial<AgentProfileInput> {
  service_zip_codes: string[]
  voucher_program_experience: string[]
  lease_up_support: string[]
  unit_sizes_supported: string[]
  language_ids: string[]
}

const SECTIONS = [
  { id: 1, title: "Identity & Verification", icon: Shield },
  { id: 2, title: "Contact Methods", icon: Building },
  { id: 3, title: "Coverage Area", icon: MapPin },
  { id: 4, title: "Languages", icon: Globe },
  { id: 5, title: "Voucher Experience", icon: Award },
  { id: 6, title: "Unit Preferences", icon: Building },
  { id: 7, title: "Compliance", icon: FileCheck },
]

export function AgentProfileWizard({ onSuccess, onShowToast }: AgentProfileWizardProps) {
  const { createProfile, hasProfile, updateProfile, checkSubscriptionStatus, error: profileError, profile, languageIds, agentId } = useAgentProfile()
  const { languages, isLoading: isLoadingLookup } = useLookupData()
  const { startCheckout, isLoading: isSubscriptionLoading } = useSubscription()

  const [currentSection, setCurrentSection] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [showPaymentModal, setShowPaymentModal] = useState(false)
  const [showRenewModal, setShowRenewModal] = useState(false)
  const [paymentMode, setPaymentMode] = useState<"trial" | "renew">("trial")
  const [newZip, setNewZip] = useState("")
  const [errors, setErrors] = useState<Record<string, string>>({})
  
  // Track if renewal modal has been shown to prevent re-opening
  const renewalModalShownRef = useRef(false)

  const [paymentDetails, setPaymentDetails] = useState({
    cardNumber: "",
    cardName: "",
    expiryDate: "",
    cvv: "",
  })

  const [formData, setFormData] = useState<FormData>({
    legal_first_name: "",
    legal_last_name: "",
    display_first_name: "",
    display_last_initial: "",
    license_type: undefined,
    license_number: "",
    license_expiration_date: "",
    brokerage_name: "",
    business_email: "",
    business_phone: "",
    preferred_contact_method: undefined,
    contact_hours: "",
    home_base_zip: "",
    service_zip_codes: [],
    max_distance_miles: undefined,
    coverage_priority: undefined,
    language_ids: [],
    primary_language_id: "",
    interpretation_supported: false,
    voucher_program_experience: [],
    lease_up_support: [],
    unit_sizes_supported: [],
    comfortable_with_large_households: undefined,
    attest_no_landlord_fee: false,
    attest_no_conditioning: false,
    attest_no_discrimination: false,
    attest_no_discriminatory_ads: false,
    bio: "",
  })

  const totalSections = SECTIONS.length
  const progress = (currentSection / totalSections) * 100

  const handleChange = (field: keyof FormData, value: any) => {
    setFormData((prev) => ({ ...prev, [field]: value }))
    // Clear error for this field when user types/selects
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const handleMultiSelect = (field: keyof FormData, value: string) => {
    const currentValues = formData[field] as string[]
    let newValues: string[]

    if (currentValues.includes(value)) {
      newValues = currentValues.filter((v) => v !== value)
    } else {
      newValues = [...currentValues, value]
    }

    setFormData({
      ...formData,
      [field]: newValues,
    })

    // Clear error for this field
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors[field]
        return newErrors
      })
    }
  }

  const addServiceZip = () => {
    if (newZip && newZip.length === 5 && !formData.service_zip_codes.includes(newZip)) {
      setFormData({
        ...formData,
        service_zip_codes: [...formData.service_zip_codes, newZip],
      })
      setNewZip("")

      // Clear error for service_zip_codes
      if (errors.service_zip_codes) {
        setErrors((prev) => {
          const newErrors = { ...prev }
          delete newErrors.service_zip_codes
          return newErrors
        })
      }
    }
  }

  const removeServiceZip = (zip: string) => {
    setFormData({
      ...formData,
      service_zip_codes: formData.service_zip_codes.filter((z) => z !== zip),
    })

    // Clear error for service_zip_codes (in case they remove an invalid one, or just to interact)
    if (errors.service_zip_codes) {
      setErrors((prev) => {
        const newErrors = { ...prev }
        delete newErrors.service_zip_codes
        return newErrors
      })
    }
  }

  // Validation regex patterns
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  const phoneRegex = /\d{10,}/
  const zipRegex = /^\d{5}$/

  const getValidationErrors = (section: number, data: FormData): Record<string, string> => {
    const newErrors: Record<string, string> = {}

    switch (section) {
      case 1:
        if (!data.legal_first_name?.trim()) newErrors.legal_first_name = "Legal First Name is required"
        if (!data.legal_last_name?.trim()) newErrors.legal_last_name = "Legal Last Name is required"
        if (!data.display_first_name?.trim()) newErrors.display_first_name = "Display First Name is required"
        if (!data.display_last_initial?.trim()) newErrors.display_last_initial = "Display Last Initial is required"
        if (!data.license_type) newErrors.license_type = "License Type is required"
        if (!data.license_number?.trim()) newErrors.license_number = "License Number is required"
        if (!data.license_expiration_date) newErrors.license_expiration_date = "License Expiration Date is required"
        if (!data.brokerage_name?.trim()) newErrors.brokerage_name = "Brokerage Name is required"

        // Date validation
        if (data.license_expiration_date && new Date(data.license_expiration_date) < new Date()) {
          newErrors.license_expiration_date = "License Expiration Date must be in the future"
        }
        break

      case 2:
        if (!data.business_email?.trim()) {
          newErrors.business_email = "Business Email is required"
        } else if (!emailRegex.test(data.business_email)) {
          newErrors.business_email = "Please enter a valid Business Email address"
        }

        if (!data.business_phone?.trim()) {
          newErrors.business_phone = "Business Phone is required"
        } else if (!phoneRegex.test(data.business_phone.replace(/\D/g, ""))) {
          newErrors.business_phone = "Please enter a valid Business Phone number (at least 10 digits)"
        }

        if (!data.preferred_contact_method) newErrors.preferred_contact_method = "Preferred Contact Method is required"
        break

      case 3:
        if (!data.home_base_zip?.trim()) {
          newErrors.home_base_zip = "Home Base Zip Code is required"
        } else if (!zipRegex.test(data.home_base_zip)) {
          newErrors.home_base_zip = "Please enter a valid 5-digit Home Base Zip Code"
        }

        if (data.service_zip_codes.length === 0) {
          newErrors.service_zip_codes = "At least one Service Zip Code is required"
        }

        if (!data.max_distance_miles) newErrors.max_distance_miles = "Maximum Distance is required"
        break

      case 4:
        if (data.language_ids.length === 0) {
          newErrors.language_ids = "Languages Spoken selection is required"
        }

        if (!data.primary_language_id) {
          newErrors.primary_language_id = "Primary Language is required"
        } else if (!data.language_ids.includes(data.primary_language_id)) {
          newErrors.primary_language_id = "Primary Language must be one of your selected Languages Spoken"
        }
        break

      case 5:
        if (data.voucher_program_experience.length === 0) {
          newErrors.voucher_program_experience = "Voucher Program Experience selection is required"
        }
        break

      case 7:
        if (!data.attest_no_landlord_fee) newErrors.attest1 = "You must agree to the commission attestation"
        if (!data.attest_no_conditioning) newErrors.attest2 = "You must agree to the no-conditioning attestation"
        if (!data.attest_no_discrimination) newErrors.attest3 = "You must agree to the non-discrimination attestation"
        if (!data.attest_no_discriminatory_ads) newErrors.attest4 = "You must agree to the advertising attestation"
        break
    }

    return newErrors
  }

  const validateSection = (section: number): boolean => {
    const newErrors = getValidationErrors(section, formData)
    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const isCurrentSectionValid = Object.keys(getValidationErrors(currentSection, formData)).length === 0

  const nextSection = () => {
    if (validateSection(currentSection)) {
      if (currentSection < totalSections) {
        setCurrentSection(currentSection + 1)
      }
    }
  }

  const prevSection = () => {
    if (currentSection > 1) {
      setCurrentSection(currentSection - 1)
    }
  }

  // Check for subscription expiration on mount (for edit mode)
  useEffect(() => {
    if (hasProfile && !renewalModalShownRef.current) {
      const status = checkSubscriptionStatus()
      console.log('Subscription status check:', status, 'hasProfile:', hasProfile, 'renewalModalShown:', renewalModalShownRef.current)
      if (status === "trial_expired" || status === "subscribed_expired") {
        console.log('Showing renewal modal for:', status)
        setPaymentMode("renew")
        setShowPaymentModal(false) // Ensure payment modal is hidden
        setShowRenewModal(true)
        renewalModalShownRef.current = true // Mark as shown
      }
    }
  }, [hasProfile, checkSubscriptionStatus])

  const handleRenewFromWizard = async () => {
    console.log('handleRenewFromWizard called')
    try {
      await startCheckout()
      setShowRenewModal(false)
    } catch (error: any) {
      onShowToast?.(error.message || "Failed to start checkout", "error")
      setShowRenewModal(false)
    }
  }

  // Populate form data if profile exists
  useEffect(() => {
    if (profile && hasProfile) {
      setFormData((prev) => ({
        ...prev,
        legal_first_name: profile.legal_first_name || "",
        legal_last_name: profile.legal_last_name || "",
        display_first_name: profile.display_first_name || "",
        display_last_initial: profile.display_last_initial || "",
        license_type: profile.license_type as any,
        license_number: profile.license_number || "",
        license_expiration_date: profile.license_expiration_date || "",
        brokerage_name: profile.broker_company || "",
        business_email: profile.email || "",
        business_phone: profile.phone || "",
        preferred_contact_method: profile.preferred_contact_method as any,
        contact_hours: profile.contact_hours || "",
        home_base_zip: profile.service_area_zipcode || "",
        service_zip_codes: profile.service_zip_codes || [],
        max_distance_miles: profile.max_distance_miles ?? undefined,
        coverage_priority: profile.coverage_priority as any,
        primary_language_id: profile.primary_language_id || "",
        interpretation_supported: profile.interpretation_supported || false,
        language_ids: languageIds || [],
        voucher_program_experience: profile.voucher_program_experience || [],
        lease_up_support: profile.lease_up_support || [],
        unit_sizes_supported: profile.unit_sizes_supported || [],
        comfortable_with_large_households: profile.comfortable_with_large_households as any,
        attest_no_landlord_fee: profile.attest_no_landlord_fee || false,
        attest_no_conditioning: profile.attest_no_conditioning || false,
        attest_no_discrimination: profile.attest_no_discrimination || false,
        attest_no_discriminatory_ads: profile.attest_no_discriminatory_ads || false,
        bio: profile.bio || "",
      }))
    }
  }, [profile, hasProfile])

  const handleSubmit = async () => {
    if (!validateSection(currentSection)) return

    // If profile exists and not expired, just update
    if (hasProfile && paymentMode !== "renew") {
      setIsSubmitting(true)
      try {
        const profileData: AgentProfileInput = {
          legal_first_name: formData.legal_first_name!,
          legal_last_name: formData.legal_last_name!,
          display_first_name: formData.display_first_name!,
          display_last_initial: formData.display_last_initial!,
          license_type: formData.license_type,
          license_number: formData.license_number,
          license_expiration_date: formData.license_expiration_date,
          brokerage_name: formData.brokerage_name,
          business_email: formData.business_email,
          business_phone: formData.business_phone,
          preferred_contact_method: formData.preferred_contact_method,
          contact_hours: formData.contact_hours,
          home_base_zip: formData.home_base_zip,
          service_zip_codes: formData.service_zip_codes,
          max_distance_miles: formData.max_distance_miles,
          coverage_priority: formData.coverage_priority,
          primary_language_id: formData.primary_language_id,
          interpretation_supported: formData.interpretation_supported,
          language_ids: formData.language_ids,
          voucher_program_experience: formData.voucher_program_experience,
          lease_up_support: formData.lease_up_support,
          unit_sizes_supported: formData.unit_sizes_supported,
          comfortable_with_large_households: formData.comfortable_with_large_households || null,
          attest_no_landlord_fee: formData.attest_no_landlord_fee,
          attest_no_conditioning: formData.attest_no_conditioning,
          attest_no_discrimination: formData.attest_no_discrimination,
          attest_no_discriminatory_ads: formData.attest_no_discriminatory_ads,
          bio: formData.bio || null,
          // Legacy mapping
          first_name: formData.display_first_name,
          last_name: formData.display_last_initial,
          phone: formData.business_phone,
          email: formData.business_email,
          broker_company: formData.brokerage_name,
          service_area_zipcode: formData.home_base_zip,
        }
        await updateProfile(profileData)
        onShowToast?.("Profile updated successfully!", "success")
        if (onSuccess && agentId) onSuccess(agentId, profileData, true)
      } catch (err: any) {
        onShowToast?.(err.message || "Failed to update profile", "error")
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    // Show payment modal for new profiles
    setPaymentMode("trial")
    setShowPaymentModal(true)
  }

  const handlePaymentComplete = async (e: React.FormEvent) => {
    e.preventDefault()

    // Basic validation only for renewals
    if (paymentMode === "renew") {
      if (!paymentDetails.cardNumber.trim() || !paymentDetails.cardName.trim() || !paymentDetails.expiryDate.trim() || !paymentDetails.cvv.trim()) {
        onShowToast?.("Please complete all payment details", "error")
        return
      }
    }

    setIsSubmitting(true)

    try {
      // If renewing
      if (paymentMode === "renew") {
        const now = new Date()
        const renewEnds = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000)
        
        await updateProfile({
          is_active: true,
          subscription_start_date: now.toISOString(),
          trial_ends_date: renewEnds.toISOString(),
          payment_method: "credit_card"
        })
        
        setShowPaymentModal(false)
        onShowToast?.("Subscription renewed successfully!", "success")
        return
      }

      // Prepare data with legacy field compatibility
      const profileData: AgentProfileInput = {
        legal_first_name: formData.legal_first_name!,
        legal_last_name: formData.legal_last_name!,
        display_first_name: formData.display_first_name!,
        display_last_initial: formData.display_last_initial!,
        license_type: formData.license_type,
        license_number: formData.license_number,
        license_expiration_date: formData.license_expiration_date,
        brokerage_name: formData.brokerage_name,
        business_email: formData.business_email,
        business_phone: formData.business_phone,
        preferred_contact_method: formData.preferred_contact_method,
        contact_hours: formData.contact_hours,
        home_base_zip: formData.home_base_zip,
        service_zip_codes: formData.service_zip_codes,
        max_distance_miles: formData.max_distance_miles,
        coverage_priority: formData.coverage_priority,
        primary_language_id: formData.primary_language_id,
        interpretation_supported: formData.interpretation_supported,
        language_ids: formData.language_ids,
        voucher_program_experience: formData.voucher_program_experience,
        lease_up_support: formData.lease_up_support,
        unit_sizes_supported: formData.unit_sizes_supported,
        comfortable_with_large_households: formData.comfortable_with_large_households || null,
        attest_no_landlord_fee: formData.attest_no_landlord_fee,
        attest_no_conditioning: formData.attest_no_conditioning,
        attest_no_discrimination: formData.attest_no_discrimination,
        attest_no_discriminatory_ads: formData.attest_no_discriminatory_ads,
        bio: formData.bio || null,
        // Auto-populate legacy fields
        first_name: formData.display_first_name,
        last_name: formData.display_last_initial,
        phone: formData.business_phone,
        email: formData.business_email,
        broker_company: formData.brokerage_name,
        service_area_zipcode: formData.home_base_zip,
        payment_method: "trial",
        is_active: true,
        is_subscribed: true,
        is_trial: true
      }

      const result = await createProfile(profileData)
      setShowPaymentModal(false)
      onShowToast?.("Profile created successfully!", "success")
      onSuccess?.(result.agent_id, profileData, false)
    } catch (err: any) {
      onShowToast?.(err.message || "Failed to create profile", "error")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoadingLookup) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#0F2537]"></div>
      </div>
    )
  }

  if (profileError) {
    return (
      <div className="p-4 bg-red-50 text-red-700 rounded-lg">
        <p>Error loading profile: {profileError.message}</p>
        <Button onClick={() => window.location.reload()} className="mt-2" variant="outline">
          Retry
        </Button>
      </div>
    )
  }

  return (
    <>
      <div className="min-h-screen bg-slate-50 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="mb-8 text-center">
            <h1 className="text-3xl font-bold text-slate-900 mb-2">Agent Profile</h1>
            <p className="text-slate-600">Complete your profile to receive tenant matches</p>
            <Badge variant="outline" className="mt-3">
              Internal Use Only • FARE Act Compliant
            </Badge>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-slate-700">
                Section {currentSection} of {totalSections}
              </span>
              <span className="text-sm text-slate-600">{Math.round(progress)}% Complete</span>
            </div>
            <div className="h-2 bg-slate-200 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#0F2537] to-[#1a3a4d] transition-all duration-300 ease-out"
                style={{ width: `${progress}%` }}
              />
            </div>
          </div>

          {/* Section Navigation Pills */}
          <div className="mb-6 overflow-x-auto pb-2">
            <div className="flex gap-2 min-w-max">
              {SECTIONS.map((section) => {
                const Icon = section.icon
                const isCompleted = section.id < currentSection
                const isCurrent = section.id === currentSection

                return (
                  <button
                    key={section.id}
                    onClick={() => {
                      if (section.id < currentSection) {
                        setCurrentSection(section.id)
                      }
                    }}
                    disabled={section.id > currentSection}
                    className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all ${
                      isCurrent
                        ? "bg-[#0F2537] text-white shadow-lg shadow-slate-300"
                        : isCompleted
                          ? "bg-green-100 text-green-700 hover:bg-green-200"
                          : "bg-slate-100 text-slate-400 cursor-not-allowed opacity-60"
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <Icon className="w-4 h-4" />}
                    <span className="whitespace-nowrap">{section.title}</span>
                  </button>
                )
              })}
            </div>
          </div>

          {/* Form Card */}
          <Card className="shadow-xl border-0 bg-white/80 backdrop-blur">
            <CardHeader>
              <div className="flex items-center gap-3">
                {(() => {
                  const Icon = SECTIONS[currentSection - 1].icon
                  return <Icon className="w-6 h-6 text-[#0F2537]" />
                })()}
                <div>
                  <CardTitle className="text-2xl">{SECTIONS[currentSection - 1].title}</CardTitle>
                  <CardDescription className="mt-1">
                    {currentSection === 1 && "Verify your identity and license information"}
                    {currentSection === 2 && "How tenants will reach you after a match"}
                    {currentSection === 3 && "Define your service area and coverage"}
                    {currentSection === 4 && "Languages you speak and support"}
                    {currentSection === 5 && "Your voucher program experience"}
                    {currentSection === 6 && "Property types and household sizes"}
                    {currentSection === 7 && "Required compliance attestations"}
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-6">
              {/* Section 1: Identity & Verification */}
              {currentSection === 1 && (
                <div className="space-y-4">
                  <Alert className="bg-blue-50 border-blue-200">
                    <AlertCircle className="h-4 w-4 text-[#0F2537]" />
                    <AlertDescription className="text-sm text-blue-900">
                      Your legal name is for verification only and will never be shown to tenants.
                    </AlertDescription>
                  </Alert>

                  {!hasProfile && (
                    <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                      <h3 className="font-semibold text-sm text-amber-900 mb-2">Become a Member Agent</h3>
                      <ul className="text-xs text-slate-700 space-y-1 list-disc list-inside">
                        <li>30 days free trial</li>
                        <li>$99/month after trial - cancel anytime</li>
                        <li>Get your unique Agent ID</li>
                        <li>Receive match notifications for your clients</li>
                      </ul>
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-4">
                    <TextInput
                      label="Legal First Name *"
                      value={formData.legal_first_name}
                      onChange={(e) => handleChange("legal_first_name", e.target.value)}
                      error={errors.legal_first_name}
                    />
                    <TextInput
                      label="Legal Last Name *"
                      value={formData.legal_last_name}
                      onChange={(e) => handleChange("legal_last_name", e.target.value)}
                      error={errors.legal_last_name}
                    />
                  </div>

                  <div className="border-t pt-4">
                    <p className="text-sm font-medium text-slate-700 mb-3">Display Name (Shown to Tenants)</p>
                    <div className="grid grid-cols-2 gap-4">
                      <TextInput
                        label="First Name *"
                        value={formData.display_first_name}
                        onChange={(e) => handleChange("display_first_name", e.target.value)}
                        error={errors.display_first_name}
                      />
                      <TextInput
                        label="Last Initial *"
                        maxLength={1}
                        value={formData.display_last_initial}
                        onChange={(e) => handleChange("display_last_initial", e.target.value.toUpperCase())}
                        error={errors.display_last_initial}
                        placeholder="M"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>License Type *</Label>
                    <Select
                      value={formData.license_type || ""}
                      onChange={(e) => handleChange("license_type", e.target.value as "salesperson" | "broker")}
                      options={[
                        { value: "salesperson", label: "Real Estate Salesperson" },
                        { value: "broker", label: "Real Estate Broker" },
                      ]}
                      includeEmpty
                      placeholder="Select license type"
                      error={errors.license_type}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <TextInput
                      label="License Number *"
                      value={formData.license_number}
                      onChange={(e) => handleChange("license_number", e.target.value)}
                      error={errors.license_number}
                    />
                    <TextInput
                      label="License Expiration Date *"
                      type="date"
                      value={formData.license_expiration_date}
                      onChange={(e) => handleChange("license_expiration_date", e.target.value)}
                      error={errors.license_expiration_date}
                    />
                  </div>

                  <TextInput
                    label="Sponsoring Brokerage *"
                    value={formData.brokerage_name}
                    onChange={(e) => handleChange("brokerage_name", e.target.value)}
                    error={errors.brokerage_name}
                  />
                </div>
              )}

              {/* Section 2: Contact Methods */}
              {currentSection === 2 && (
                <div className="space-y-4">
                  <Alert className="bg-amber-50 border-amber-200">
                    <AlertCircle className="h-4 w-4 text-amber-600" />
                    <AlertDescription className="text-sm text-amber-900">
                      Your contact details remain private until a match occurs.
                    </AlertDescription>
                  </Alert>

                  <TextInput
                    label="Business Email *"
                    type="email"
                    value={formData.business_email}
                    onChange={(e) => handleChange("business_email", e.target.value)}
                    error={errors.business_email}
                    placeholder="agent@brokerage.com"
                  />

                  <TextInput
                    label="Business Phone *"
                    type="tel"
                    value={formData.business_phone}
                    onChange={(e) => handleChange("business_phone", e.target.value)}
                    error={errors.business_phone}
                    placeholder="(555) 123-4567"
                  />

                  <div className="space-y-2">
                    <Label>Preferred Contact Method *</Label>
                    <Select
                      value={formData.preferred_contact_method || ""}
                      onChange={(e) => handleChange("preferred_contact_method", e.target.value as "email" | "phone")}
                      options={[
                        { value: "email", label: "Email" },
                        { value: "phone", label: "Phone" },
                      ]}
                      includeEmpty
                      placeholder="Select method"
                      error={errors.preferred_contact_method}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Contact Hours (Optional)</Label>
                    <Select
                      value={formData.contact_hours || ""}
                      onChange={(e) => handleChange("contact_hours", e.target.value)}
                      options={[
                        { value: "weekdays", label: "Weekdays" },
                        { value: "evenings", label: "Evenings" },
                        { value: "weekends", label: "Weekends" },
                        { value: "flexible", label: "Flexible" },
                      ]}
                      includeEmpty
                      placeholder="Select availability"
                    />
                  </div>
                </div>
              )}

              {/* Section 3: Coverage Area */}
              {currentSection === 3 && (
                <div className="space-y-4">
                  <TextInput
                    label="Home Base Zip Code *"
                    value={formData.home_base_zip}
                    onChange={(e) => handleChange("home_base_zip", e.target.value)}
                    error={errors.home_base_zip}
                    placeholder="10001"
                    maxLength={5}
                  />
                  <p className="text-xs text-slate-600 -mt-2">Primary dispatch origin for proximity calculation</p>

                  <div className="space-y-2">
                    <Label>Service Area Zip Codes *</Label>
                    <div className="flex gap-2">
                      <TextInput
                        value={newZip}
                        onChange={(e) => setNewZip(e.target.value)}
                        placeholder="Add zip code"
                        maxLength={5}
                        onKeyDown={(e: React.KeyboardEvent) =>
                          e.key === "Enter" && (e.preventDefault(), addServiceZip())
                        }
                      />
                      <Button type="button" onClick={addServiceZip} variant="outline">
                        Add
                      </Button>
                    </div>
                    {errors.service_zip_codes && <p className="text-xs text-red-600">{errors.service_zip_codes}</p>}

                    {formData.service_zip_codes.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-3">
                        {formData.service_zip_codes.map((zip) => (
                          <Badge
                            key={zip}
                            variant="secondary"
                            className="pl-3 pr-2 py-1 cursor-pointer hover:bg-slate-200"
                            onClick={() => removeServiceZip(zip)}
                          >
                            {zip}
                            <span className="ml-2 text-slate-500">×</span>
                          </Badge>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label>Max Travel Distance (Miles) *</Label>
                    <Select
                      value={formData.max_distance_miles?.toString() || ""}
                      onChange={(e) => handleChange("max_distance_miles", parseInt(e.target.value))}
                      options={["1", "2", "3", "5", "8", "10", "15"].map((dist) => ({
                        value: dist,
                        label: `${dist} miles`,
                      }))}
                      includeEmpty
                      placeholder="Select distance"
                      error={errors.max_distance_miles}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label>Coverage Priority (Optional)</Label>
                    <Select
                      value={formData.coverage_priority || ""}
                      onChange={(e) =>
                        handleChange("coverage_priority", e.target.value as "closest" | "specific" | "balanced")
                      }
                      options={[
                        { value: "closest", label: "Prefer closest match" },
                        { value: "specific", label: "Prefer specific zips" },
                        { value: "balanced", label: "Balanced" },
                      ]}
                      includeEmpty
                      placeholder="Select priority"
                    />
                  </div>
                </div>
              )}

              {/* Section 4: Languages */}
              {currentSection === 4 && (
                <div className="space-y-4">
                  <div className="space-y-3">
                    <Label>Languages Spoken * (Select all that apply)</Label>
                    {errors.language_ids && <p className="text-xs text-red-600">{errors.language_ids}</p>}
                    <div className="grid grid-cols-2 gap-3">
                      {languages.map((lang) => (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => handleMultiSelect("language_ids", lang.id)}
                          className={`px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all cursor-pointer ${
                            formData.language_ids.includes(lang.id)
                              ? "border-[#0F2537] bg-[#0F2537]/10 text-[#0F2537] font-semibold"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {lang.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Primary Language *</Label>
                    <Select
                      value={formData.primary_language_id || ""}
                      onChange={(e) => handleChange("primary_language_id", e.target.value)}
                      options={formData.language_ids
                        .map((langId) => {
                          const lang = languages.find((l) => l.id === langId)
                          return lang ? { value: lang.id, label: lang.name } : null
                        })
                        .filter(Boolean) as { value: string; label: string }[]}
                      includeEmpty
                      placeholder="Select primary language"
                      error={errors.primary_language_id}
                    />
                  </div>

                  <div className="flex items-center space-x-2">
                    <Checkbox
                      id="interpretation"
                      checked={formData.interpretation_supported}
                      onCheckedChange={(checked: boolean | "indeterminate") =>
                        handleChange("interpretation_supported", checked === true)
                      }
                    />
                    <Label htmlFor="interpretation" className="text-sm cursor-pointer">
                      Interpretation support available
                    </Label>
                  </div>
                </div>
              )}

              {/* Section 5: Voucher Experience */}
              {currentSection === 5 && (
                <div className="space-y-4">
                  <Alert className="bg-green-50 border-green-200">
                    <AlertCircle className="h-4 w-4 text-green-600" />
                    <AlertDescription className="text-sm text-green-900">
                      This helps match you with tenants who need your specific expertise.
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-3">
                    <Label>Voucher Program Experience * (Select all that apply)</Label>
                    {errors.voucher_program_experience && (
                      <p className="text-xs text-red-600">{errors.voucher_program_experience}</p>
                    )}
                    <div className="grid gap-3">
                      {["Section 8", "CityFHEPS", "FHEPS", "HASA", "Other"].map((program) => (
                        <button
                          key={program}
                          type="button"
                          onClick={() => handleMultiSelect("voucher_program_experience", program)}
                          className={`px-4 py-3 rounded-lg border-2 text-sm font-medium text-left transition-all cursor-pointer ${
                            formData.voucher_program_experience.includes(program)
                              ? "border-green-500 bg-green-50 text-green-700"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {program}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label>Lease-Up Support Services (Optional)</Label>
                    <div className="grid gap-3">
                      {[
                        "Package checklist guidance",
                        "Inspection scheduling coordination",
                        "Landlord outreach / document collection",
                        "HRA/NYCHA process familiarity",
                        "Client timeline planning",
                      ].map((support) => (
                        <button
                          key={support}
                          type="button"
                          onClick={() => handleMultiSelect("lease_up_support", support)}
                          className={`px-4 py-3 rounded-lg border-2 text-sm font-medium text-left transition-all cursor-pointer ${
                            formData.lease_up_support.includes(support)
                              ? "border-[#0F2537] bg-[#0F2537]/10 text-[#0F2537] font-semibold"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {support}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Section 6: Unit Preferences */}
              {currentSection === 6 && (
                <div className="space-y-4">
                  <p className="text-sm text-slate-600">These preferences help with routing but are optional.</p>

                  <div className="space-y-3">
                    <Label>Unit Sizes Supported (Optional)</Label>
                    <div className="grid grid-cols-3 gap-3">
                      {["SRO", "Studio", "1BR", "2BR", "3BR", "4BR+"].map((size) => (
                        <button
                          key={size}
                          type="button"
                          onClick={() => handleMultiSelect("unit_sizes_supported", size)}
                          className={`px-4 py-3 rounded-lg border-2 text-sm font-medium transition-all cursor-pointer ${
                            formData.unit_sizes_supported.includes(size)
                              ? "border-[#0F2537] bg-[#0F2537]/10 text-[#0F2537] font-semibold"
                              : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Comfortable with Large Households (Optional)</Label>
                    <Select
                      value={formData.comfortable_with_large_households || ""}
                      onChange={(e) =>
                        handleChange("comfortable_with_large_households", e.target.value as "yes" | "no" | "case-by-case")
                      }
                      options={[
                        { value: "yes", label: "Yes" },
                        { value: "no", label: "No" },
                        { value: "case-by-case", label: "Case-by-case" },
                      ]}
                      includeEmpty
                      placeholder="Select preference"
                    />
                  </div>
                </div>
              )}

              {/* Section 7: Compliance */}
              {currentSection === 7 && (
                <div className="space-y-4">
                  <Alert className="bg-red-50 border-red-200">
                    <Shield className="h-4 w-4 text-red-600" />
                    <AlertDescription className="text-sm text-red-900">
                      <strong>Required:</strong> All attestations must be accepted to receive matches. These align with NYC
                      Local Law 119 of 2024 (FARE Act).
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-4">
                    <div className="flex items-start space-x-3 p-4 bg-white border-2 border-slate-200 rounded-lg">
                      <Checkbox
                        id="attest1"
                        checked={formData.attest_no_landlord_fee}
                        onCheckedChange={(checked: boolean | "indeterminate") =>
                          handleChange("attest_no_landlord_fee", checked === true)
                        }
                      />
                      <div className="flex-1">
                        <Label htmlFor="attest1" className="text-sm font-medium cursor-pointer">
                          I will not charge or attempt to charge any tenant for the landlord's agent commission *
                        </Label>
                        {errors.attest1 && <p className="text-xs text-red-600 mt-1">{errors.attest1}</p>}
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 p-4 bg-white border-2 border-slate-200 rounded-lg">
                      <Checkbox
                        id="attest2"
                        checked={formData.attest_no_conditioning}
                        onCheckedChange={(checked: boolean | "indeterminate") =>
                          handleChange("attest_no_conditioning", checked === true)
                        }
                      />
                      <div className="flex-1">
                        <Label htmlFor="attest2" className="text-sm font-medium cursor-pointer">
                          I will not condition acceptance of a voucher on additional fees or unauthorized payments *
                        </Label>
                        {errors.attest2 && <p className="text-xs text-red-600 mt-1">{errors.attest2}</p>}
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 p-4 bg-white border-2 border-slate-200 rounded-lg">
                      <Checkbox
                        id="attest3"
                        checked={formData.attest_no_discrimination}
                        onCheckedChange={(checked: boolean | "indeterminate") =>
                          handleChange("attest_no_discrimination", checked === true)
                        }
                      />
                      <div className="flex-1">
                        <Label htmlFor="attest3" className="text-sm font-medium cursor-pointer">
                          I will not discriminate based on lawful source of income (including vouchers) or protected class *
                        </Label>
                        {errors.attest3 && <p className="text-xs text-red-600 mt-1">{errors.attest3}</p>}
                      </div>
                    </div>

                    <div className="flex items-start space-x-3 p-4 bg-white border-2 border-slate-200 rounded-lg">
                      <Checkbox
                        id="attest4"
                        checked={formData.attest_no_discriminatory_ads}
                        onCheckedChange={(checked: boolean | "indeterminate") =>
                          handleChange("attest_no_discriminatory_ads", checked === true)
                        }
                      />
                      <div className="flex-1">
                        <Label htmlFor="attest4" className="text-sm font-medium cursor-pointer">
                          I will not use discriminatory language in advertisements, communications, or tenant interactions *
                        </Label>
                        {errors.attest4 && <p className="text-xs text-red-600 mt-1">{errors.attest4}</p>}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation Buttons */}
          <div className="mt-6 flex gap-3">
            {currentSection > 1 && (
              <Button onClick={prevSection} variant="outline" size="lg" className="flex-1">
                Previous
              </Button>
            )}

            {currentSection < totalSections ? (
              <Button
                onClick={nextSection}
                size="lg"
                className="flex-1 bg-[#0F2537] hover:bg-[#0A1A28] text-white"
              >
                Next Section
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            ) : (
              <Button
                onClick={handleSubmit}
                size="lg"
                disabled={isSubmitting}
                className="flex-1 bg-green-600 hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Submit Profile
                <CheckCircle2 className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>

          {/* Footer */}
          <div className="mt-8 text-center text-xs text-slate-500">
            <p>All information is stored securely and used only for internal routing.</p>
            <p className="mt-1">FARE Act compliant • NYC Local Law 119 of 2024</p>
          </div>
        </div>
      </div>

      {/* Payment Modal */}
      {/* Renew Subscription Modal - shown when trial/subscription expired */}
      <RenewSubscriptionModal
        isOpen={showRenewModal}
        onClose={() => setShowRenewModal(false)}
        onRenew={handleRenewFromWizard}
        reason={paymentMode === "renew" ? "trial_expired" : "trial_expired"}
        trialEndDate={profile?.trial_ends_date ?? undefined}
        isLoading={isSubscriptionLoading}
      />

      {/* Original payment modal for new profile creation */}
      {showPaymentModal && paymentMode === "trial" && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="bg-white rounded-xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="bg-[#0F2537] text-white px-5 py-3">
              <h2 className="text-base font-bold">Membership Payment</h2>
              <p className="text-xs text-stone-200">Start your 30-day free trial</p>
            </div>
            <form onSubmit={handlePaymentComplete} className="p-5 space-y-4">
              <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                <h3 className="font-semibold text-xs text-green-900 mb-1.5">30 Days Free Trial</h3>
                <ul className="text-xs text-slate-700 space-y-0.5">
                  <li>No charge today</li>
                  <li>Full platform access for 30 days</li>
                  <li>$99/month after trial - cancel anytime</li>
                </ul>
              </div>

              <div className="py-4 text-center space-y-2">
                <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-green-100 text-green-600 mb-2">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <h4 className="font-medium text-slate-900">No Credit Card Required</h4>
                <p className="text-sm text-slate-500 max-w-xs mx-auto">
                  Your 30-day free trial includes full access to tenant matching. You'll only need to add payment info if you choose to continue after the trial.
                </p>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <Button type="button" onClick={() => setShowPaymentModal(false)} variant="outline" className="text-xs px-4 py-2">
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting} className="text-xs px-4 py-2 bg-[#0F2537] hover:bg-[#0A1A28]">
                  {isSubmitting ? "Processing..." : "Activate Free Trial"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  )
}
