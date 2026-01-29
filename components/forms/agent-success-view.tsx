import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Switch } from "@/components/ui/switch"
import { Label } from "@/components/ui/label"
import { CheckCircle2, Eye, EyeOff, Pencil, AlertCircle, Calendar, CreditCard, Clock } from "lucide-react"
import { useAgentProfile } from "@/lib/hooks/use-agent-profile"
import { useSubscription } from "@/lib/hooks/use-subscription"
import { RenewSubscriptionModal } from "@/components/modals/renew-subscription-modal"

interface AgentSuccessViewProps {
  agentId: string
  profileData: {
    display_first_name: string
    display_last_initial: string
    brokerage_name?: string
    license_type?: string
    license_expiration_date?: string
    preferred_contact_method?: string
    service_zip_codes: string[]
    language_ids: string[]
    is_active?: boolean
    inactivation_reason?: string | null
    is_trial?: boolean
    is_subscribed?: boolean
    trial_ends_date?: string
    subscription_start_date?: string
  }
  onEdit: () => void
  title?: string
}

export function AgentSuccessView({ agentId, profileData, onEdit, title }: AgentSuccessViewProps) {
  const { toggleActive, profile, checkSubscriptionStatus } = useAgentProfile()
  const { startCheckout, cancel, isLoading: isSubscriptionLoading } = useSubscription()
  const [isActive, setIsActive] = useState(profileData.is_active ?? true)
  const [showErrorModal, setShowErrorModal] = useState(false)
  const [errorMessage, setErrorMessage] = useState("")
  const [isTogglingStatus, setIsTogglingStatus] = useState(false)
  const [showCancelConfirm, setShowCancelConfirm] = useState(false)
  const [showRenewModal, setShowRenewModal] = useState(false)
  const [renewReason, setRenewReason] = useState<"trial_expired" | "subscription_expired">("trial_expired")

  const handleStatusToggle = async (newValue: boolean) => {
    setIsTogglingStatus(true)
    try {
      const result = await toggleActive()
      
      if (result.success) {
        setIsActive(result.isActive ?? newValue)
      } else {
        // Check if it's a subscription-related error
        if (result.errorCode === "TRIAL_EXPIRED") {
          setRenewReason("trial_expired")
          setShowRenewModal(true)
        } else if (result.errorCode === "SUBSCRIPTION_EXPIRED") {
          setRenewReason("subscription_expired")
          setShowRenewModal(true)
        } else if (result.errorCode === "NO_SUBSCRIPTION") {
          // For NO_SUBSCRIPTION, also show renewal modal
          setRenewReason("trial_expired")
          setShowRenewModal(true)
        } else {
          // License error or other - show error modal
          setErrorMessage(result.error || "Unable to change agent status")
          setShowErrorModal(true)
        }
      }
    } catch (error) {
      setErrorMessage(error instanceof Error ? error.message : "An unexpected error occurred")
      setShowErrorModal(true)
    } finally {
      setIsTogglingStatus(false)
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
  }

  const isLicenseExpired = () => {
    if (!profileData.license_expiration_date) return false
    const expiry = new Date(profileData.license_expiration_date)
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    return expiry < today
  }

  const isTrialActive = profileData.is_trial && profileData.trial_ends_date
  const isPaidSubscription = profileData.is_subscribed && !profileData.is_trial
  
  const getTrialDaysRemaining = () => {
    if (!profileData.trial_ends_date) return 0
    const trialEnd = new Date(profileData.trial_ends_date)
    const today = new Date()
    const diffTime = trialEnd.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return Math.max(0, diffDays)
  }

  const handleUpgrade = async () => {
    try {
      await startCheckout()
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to start checkout")
      setShowErrorModal(true)
    }
  }

  const handleRenew = async () => {
    try {
      await startCheckout()
      setShowRenewModal(false)
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to start checkout")
      setShowErrorModal(true)
      setShowRenewModal(false)
    }
  }

  const handleCancelSubscription = async () => {
    try {
      const confirmed = await cancel()
      if (confirmed) {
        setShowCancelConfirm(false)
        // Refresh page to show updated status
        window.location.reload()
      }
    } catch (error: any) {
      setErrorMessage(error.message || "Failed to cancel subscription")
      setShowErrorModal(true)
    }
  }

  // Check subscription status on mount
  useEffect(() => {
    if (profile) {
      const status = checkSubscriptionStatus()
      if (status === "trial_expired" || status === "subscribed_expired") {
        // Don't auto-show modal on mount - only show when user tries to toggle
        // But update the inactive reason if needed
        if (!isActive && !profileData.inactivation_reason) {
          // Profile is inactive but no reason - likely expired
          const reason = status === "trial_expired" ? "Free trial ended" : "Subscription expired"
          // Note: This is just for display, the actual DB update happens in toggle
        }
      }
    }
  }, [profile, checkSubscriptionStatus])

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        {/* Success Header */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
            <CheckCircle2 className="w-8 h-8 text-green-600" />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2">{title || "Profile Created Successfully!"}</h1>
          <p className="text-slate-600">Your agent profile is now in the system</p>
        </div>

        {/* Agent ID Card */}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur mb-6">
          <CardContent className="pt-6">
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 p-6 rounded-lg border-2 border-[#0F2537]/20">
              <Label className="text-sm text-slate-600 mb-2 block">Your Platform Agent ID</Label>
              <div className="text-3xl font-mono font-bold text-[#0F2537] mb-3 tracking-wide">{agentId}</div>
              <p className="text-sm text-slate-600">
                This unique identifier has been assigned to your account. Keep it for your records.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Profile Controls Card */}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur mb-6">
          <CardHeader>
            <CardTitle className="text-xl">Profile Controls</CardTitle>
            <CardDescription>Manage your profile settings and visibility</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Agent Status Toggle */}
            <div className="flex items-center justify-between p-4 bg-slate-50 rounded-lg border-2 border-slate-200">
              <div className="flex items-center gap-3 flex-1">
                {isActive ? (
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-slate-400" />
                )}
                <div className="flex-1">
                  <p className="font-medium text-slate-900">Agent Status</p>
                  <p className="text-sm text-slate-600">
                    {isActive 
                      ? "Your profile is active and visible to new clients" 
                      : "Your profile is inactive and not visible to new clients"}
                  </p>
                  {!isActive && profileData.inactivation_reason && (
                    <p className="text-sm text-red-600 mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {profileData.inactivation_reason}
                    </p>
                  )}
                </div>
              </div>
              <Switch
                checked={isActive}
                onCheckedChange={handleStatusToggle}
                disabled={isTogglingStatus}
              />
            </div>

            {/* Status Info */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
              <div className="flex items-start gap-2">
                {isActive ? (
                  <Eye className="w-5 h-5 text-blue-600 mt-0.5" />
                ) : (
                  <EyeOff className="w-5 h-5 text-slate-500 mt-0.5" />
                )}
                <div className="flex-1">
                  <p className="text-sm font-medium text-blue-900">
                    {isActive ? "Visible to Tenants" : "Hidden from Tenants"}
                  </p>
                  <p className="text-sm text-blue-700 mt-1">
                    {isActive
                      ? "Your profile appears in tenant searches and you can receive match notifications."
                      : "Your profile is hidden from searches and you cannot perform matches while inactive."}
                  </p>
                </div>
              </div>
            </div>

            {/* Status Badges */}
            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant={isActive ? "default" : "secondary"} className="text-sm">
                {isActive ? "Active & Visible" : "Inactive & Hidden"}
              </Badge>
              <Badge variant="outline" className="text-sm">
                FARE Act Compliant
              </Badge>
              {isLicenseExpired() && (
                <Badge variant="destructive" className="text-sm">
                  License Expired
                </Badge>
              )}
            </div>

            {/* Edit Button */}
            <Button onClick={onEdit} className="w-full" size="lg" variant="outline">
              <Pencil className="w-4 h-4 mr-2" />
              Edit Profile
            </Button>
          </CardContent>
        </Card>

        {/* Subscription Management Card */}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur mb-6">
          <CardHeader>
            <CardTitle className="text-xl flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              Subscription
            </CardTitle>
            <CardDescription>Manage your agent membership billing</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isTrialActive && (
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 border-2 border-green-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
                  <Clock className="w-5 h-5 text-green-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-green-900">Free Trial Active</p>
                    <p className="text-sm text-green-700 mt-1">
                      {getTrialDaysRemaining()} days remaining
                    </p>
                    <p className="text-xs text-green-600 mt-2">
                      Ends on {formatDate(profileData.trial_ends_date)}
                    </p>
                  </div>
                  <Badge variant="default" className="bg-green-600">
                    30-Day Trial
                  </Badge>
                </div>
                <Button
                  onClick={handleUpgrade}
                  disabled={isSubscriptionLoading}
                  className="w-full mt-4 bg-green-600 hover:bg-green-700"
                >
                  {isSubscriptionLoading ? "Processing..." : "Upgrade to Paid ($99/month)"}
                </Button>
              </div>
            )}

            {isPaidSubscription && (
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4">
                <div className="flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-blue-900">Active Subscription</p>
                    <p className="text-sm text-blue-700 mt-1">
                      $99/month • Recurring billing
                    </p>
                    {profileData.subscription_start_date && (
                      <p className="text-xs text-blue-600 mt-2">
                        Started on {formatDate(profileData.subscription_start_date)}
                      </p>
                    )}
                  </div>
                  <Badge variant="default" className="bg-blue-600">
                    Active
                  </Badge>
                </div>
                <Button
                  onClick={() => setShowCancelConfirm(true)}
                  variant="outline"
                  className="w-full mt-4 border-red-300 text-red-600 hover:bg-red-50"
                  disabled={isSubscriptionLoading}
                >
                  Cancel Subscription
                </Button>
              </div>
            )}

            <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600">
              <p className="font-medium mb-1">Subscription Details:</p>
              <ul className="space-y-1 list-disc list-inside">
                <li>$99/month after 30-day free trial</li>
                <li>Cancel anytime - no long-term commitment</li>
                <li>Billing managed securely via Stripe</li>
                <li>All match notifications included</li>
              </ul>
            </div>
          </CardContent>
        </Card>

        {/* Profile Summary Card */}
        <Card className="shadow-xl border-0 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="text-xl">Profile Summary</CardTitle>
            <CardDescription>Your submitted information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-slate-600">Display Name</p>
                <p className="font-medium text-slate-900">
                  {profileData.display_first_name} {profileData.display_last_initial}.
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600">Brokerage</p>
                <p className="font-medium text-slate-900">{profileData.brokerage_name || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-600">License Type</p>
                <p className="font-medium text-slate-900 capitalize">{profileData.license_type || "N/A"}</p>
              </div>
              <div>
                <p className="text-xs text-slate-600">License Expiry</p>
                <p className={`font-medium ${isLicenseExpired() ? "text-red-600" : "text-slate-900"}`}>
                  {formatDate(profileData.license_expiration_date)}
                </p>
                {isLicenseExpired() && (
                  <p className="text-xs text-red-600 mt-0.5">Expired</p>
                )}
              </div>
              <div>
                <p className="text-xs text-slate-600">Contact Method</p>
                <p className="font-medium text-slate-900 capitalize">
                  {profileData.preferred_contact_method || "N/A"}
                </p>
              </div>
              <div>
                <p className="text-xs text-slate-600">Service Zip Codes</p>
                <p className="font-medium text-slate-900">{profileData.service_zip_codes.length} areas</p>
              </div>
              <div>
                <p className="text-xs text-slate-600">Languages</p>
                <p className="font-medium text-slate-900">{profileData.language_ids.length} languages</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-8 text-center text-xs text-slate-500">
          <p>All information is stored securely and used only for internal routing.</p>
          <p className="mt-1">FARE Act compliant • NYC Local Law 119 of 2024</p>
        </div>

        {/* Error Modal for License Validation */}
        {showErrorModal && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md shadow-2xl border-red-200">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <CardTitle className="text-red-900">Cannot Activate Agent</CardTitle>
                </div>
                <CardDescription className="text-red-700">
                  {errorMessage}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {isLicenseExpired() && (
                  <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                    <div className="flex items-start gap-2">
                      <Calendar className="w-5 h-5 text-red-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-red-900">License Expired</p>
                        <p className="text-sm text-red-700 mt-1">
                          Expiry Date: {formatDate(profileData.license_expiration_date)}
                        </p>
                        <p className="text-sm text-red-700 mt-2">
                          Please update your license information with a valid expiration date to activate your profile.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                <div className="flex gap-3 justify-end">
                  <Button variant="outline" onClick={() => setShowErrorModal(false)}>
                    Close
                  </Button>
                  <Button onClick={() => {
                    setShowErrorModal(false)
                    onEdit()
                  }}>
                    Update License
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Cancel Subscription Confirmation */}
        {showCancelConfirm && (
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <Card className="w-full max-w-md shadow-2xl">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <CardTitle>Cancel Subscription?</CardTitle>
                </div>
                <CardDescription>
                  Are you sure you want to cancel your agent subscription?
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm text-amber-900">
                    Your subscription will be cancelled at the end of the current billing period.
                    You'll retain access until then.
                  </p>
                </div>
                <div className="flex gap-3 justify-end">
                  <Button
                    variant="outline"
                    onClick={() => setShowCancelConfirm(false)}
                    disabled={isSubscriptionLoading}
                  >
                    Keep Subscription
                  </Button>
                  <Button
                    variant="destructive"
                    onClick={handleCancelSubscription}
                    disabled={isSubscriptionLoading}
                  >
                    {isSubscriptionLoading ? "Cancelling..." : "Confirm Cancel"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Renew Subscription Modal */}
        <RenewSubscriptionModal
          isOpen={showRenewModal}
          onClose={() => setShowRenewModal(false)}
          onRenew={handleRenew}
          reason={renewReason}
          trialEndDate={profileData.trial_ends_date}
          isLoading={isSubscriptionLoading}
        />
      </div>
    </div>
  )
}
