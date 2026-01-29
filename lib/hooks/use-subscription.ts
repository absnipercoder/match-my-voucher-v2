"use client"

import { useState } from "react"
import { createCheckoutSession, cancelSubscription } from "@/lib/api/subscriptions"

export function useSubscription() {
  const [isLoading, setIsLoading] = useState(false)

  const startCheckout = async () => {
    setIsLoading(true)
    try {
      const { url, error } = await createCheckoutSession()
      
      if (error) {
        throw new Error(error)
      }
      
      if (url) {
        // Redirect to Stripe Checkout
        window.location.href = url
      }
    } catch (error: any) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const cancel = async () => {
    setIsLoading(true)
    try {
      const { success, error } = await cancelSubscription()
      
      if (!success) {
        throw new Error(error || "Failed to cancel subscription")
      }
      
      return true
    } catch (error: any) {
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  return {
    startCheckout,
    cancel,
    isLoading,
  }
}
