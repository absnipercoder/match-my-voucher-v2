"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { AlertCircle, CreditCard, Clock, CheckCircle2 } from "lucide-react"

interface RenewSubscriptionModalProps {
  isOpen: boolean
  onClose: () => void
  onRenew: () => void
  reason: "trial_expired" | "subscription_expired"
  trialEndDate?: string
  isLoading?: boolean
}

export function RenewSubscriptionModal({
  isOpen,
  onClose,
  onRenew,
  reason,
  trialEndDate,
  isLoading = false,
}: RenewSubscriptionModalProps) {
  if (!isOpen) return null

  const formatDate = (dateString?: string) => {
    if (!dateString) return "N/A"
    const date = new Date(dateString)
    return date.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })
  }

  const isTrialExpired = reason === "trial_expired"

  const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
    // Only close if clicking the backdrop itself, not the modal content
    if (e.target === e.currentTarget) {
      onClose()
    }
  }

  return (
    <div 
      className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={handleBackdropClick}
    >
      <Card className="w-full max-w-lg shadow-2xl border-0">
        <CardHeader>
          <div className="flex items-center gap-2">
            {isTrialExpired ? (
              <Clock className="w-5 h-5 text-amber-600" />
            ) : (
              <AlertCircle className="w-5 h-5 text-red-600" />
            )}
            <CardTitle className={isTrialExpired ? "text-amber-900" : "text-red-900"}>
              {isTrialExpired ? "Free Trial Ended" : "Subscription Expired"}
            </CardTitle>
          </div>
          <CardDescription>
            {isTrialExpired
              ? "Upgrade to continue receiving match notifications"
              : "Renew your subscription to reactivate your agent profile"}
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Reason Display */}
          <div
            className={`border-2 rounded-lg p-4 ${
              isTrialExpired
                ? "bg-amber-50 border-amber-200"
                : "bg-red-50 border-red-200"
            }`}
          >
            <div className="flex items-start gap-3">
              <div className="flex-1">
                <p className={`font-semibold ${isTrialExpired ? "text-amber-900" : "text-red-900"}`}>
                  {isTrialExpired ? "Your 30-day free trial has ended" : "Your paid subscription has expired"}
                </p>
                {trialEndDate && (
                  <p className={`text-sm mt-1 ${isTrialExpired ? "text-amber-700" : "text-red-700"}`}>
                    Ended on {formatDate(trialEndDate)}
                  </p>
                )}
                <p className={`text-sm mt-2 ${isTrialExpired ? "text-amber-800" : "text-red-800"}`}>
                  {isTrialExpired
                    ? "To continue accessing your agent profile and receiving tenant matches, please upgrade to a paid plan."
                    : "Your agent profile has been deactivated. Renew your subscription to continue receiving matches."}
                </p>
              </div>
            </div>
          </div>

          {/* Subscription Benefits */}
          <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-3">
              <CreditCard className="w-5 h-5 text-blue-600" />
              <p className="font-semibold text-blue-900">Agent Membership - $99/month</p>
            </div>
            <ul className="space-y-2 text-sm text-blue-800">
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                Receive unlimited match notifications
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                Active profile visible to tenants
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                Access to all platform features
              </li>
              <li className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-blue-600" />
                Cancel anytime - no long-term commitment
              </li>
            </ul>
          </div>

          {/* Billing Information */}
          <div className="bg-slate-50 rounded-lg p-3 text-xs text-slate-600">
            <p className="font-medium mb-1">Billing Details:</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>$99/month recurring billing</li>
              <li>Secure payment via Stripe</li>
              <li>Immediate activation upon payment</li>
              <li>Cancel anytime from your profile settings</li>
            </ul>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 pt-2">
          <Button
              variant="outline"
              onClick={() => {
                console.log('Maybe Later button clicked')
                onClose()
              }}
              disabled={isLoading}
              className="flex-1"
            >
              Maybe Later
             </Button>
            <Button
              onClick={onRenew}
              disabled={isLoading}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
            >
              <CreditCard className="w-4 h-4 mr-2" />
              {isLoading ? "Processing..." : isTrialExpired ? "Upgrade Now ($99/month)" : "Renew Subscription"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
