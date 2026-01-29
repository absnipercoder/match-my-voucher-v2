"use client"

import useSWR from "swr"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { AgentProfile, AgentProfileInput } from "@/lib/types/database"
import { useAuth } from "./use-auth"

async function fetchAgentProfile(userId: string): Promise<AgentProfile | null> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase.from("agent_profiles").select("*").eq("user_id", userId).single()

  if (error && error.code !== "PGRST116") throw error
  return data
}

async function fetchLanguages(agentProfileId: string): Promise<string[]> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase
    .from("agent_languages")
    .select("language_id")
    .eq("agent_profile_id", agentProfileId)

  if (error) throw error
  return data?.map((item: { language_id: string }) => item.language_id) || []
}

export function useAgentProfile() {
  const { user, isAuthenticated } = useAuth()

  const {
    data: profile,
    error,
    isLoading,
    mutate,
  } = useSWR(isAuthenticated && user ? `agent-profile-${user.id}` : null, () => fetchAgentProfile(user!.id))

  const { data: languageIds, mutate: mutateLanguages } = useSWR(
    profile?.id ? `agent-profile-languages-${profile.id}` : null,
    () => fetchLanguages(profile!.id),
  )

  const createProfile = async (input: AgentProfileInput) => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const { language_ids, ...profileData } = input

    // Set trial dates
    const now = new Date()
    const trialEnds = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days

    const { data, error } = await supabase
      .from("agent_profiles")
      .upsert({
        ...profileData,
        user_id: user.id,
        is_subscribed: true,
        is_trial: true,
        subscription_start_date: now.toISOString(),
        trial_ends_date: trialEnds.toISOString(),
      }, { onConflict: 'user_id' })
      .select()
      .single()

    if (error) throw error

    // Add languages
    if (language_ids && language_ids.length > 0) {
      await supabase.from("agent_languages").insert(
        language_ids.map((langId) => ({
          agent_profile_id: data.id,
          language_id: langId,
        })),
      )
    }

    mutate(data, false)
    mutateLanguages(language_ids || [], false)
    return data
  }

  const updateProfile = async (input: Partial<AgentProfileInput>) => {
    if (!user || !profile) throw new Error("Not authenticated or no profile")
    const supabase = getSupabaseBrowserClient()

    const { language_ids, ...profileData } = input

    const { data, error } = await supabase
      .from("agent_profiles")
      .update(profileData)
      .eq("user_id", user.id)
      .select()
      .single()

    if (error) throw error

    // Update languages if provided
    if (language_ids !== undefined) {
      await supabase.from("agent_languages").delete().eq("agent_profile_id", data.id)

      if (language_ids.length > 0) {
        await supabase.from("agent_languages").insert(
          language_ids.map((langId) => ({
            agent_profile_id: data.id,
            language_id: langId,
          })),
        )
      }
      mutateLanguages(language_ids, false)
    }

    mutate(data, false)
    return data
  }

  const toggleActive = async (): Promise<{ success: boolean; isActive?: boolean; error?: string; errorCode?: string }> => {
    if (!user || !profile) throw new Error("Not authenticated or no profile")
    const supabase = getSupabaseBrowserClient()

    // Check license validity client-side first
    const today = new Date()
    today.setHours(0, 0, 0, 0)

    if (!profile.is_active) {
      // Trying to activate - validate all conditions
      
      // 1. Check license expiration
      if (!profile.license_expiration_date) {
        return {
          success: false,
          error: "Your license information is missing. Please update your license details to activate the agent.",
          errorCode: "LICENSE_MISSING",
        }
      }

      const licenseExpiry = new Date(profile.license_expiration_date)
      if (licenseExpiry < today) {
        return {
          success: false,
          error: "Your license has expired. Please update your license details to activate the agent.",
          errorCode: "LICENSE_EXPIRED",
        }
      }

      // 2. Check subscription status
      const subscriptionStatus = checkSubscriptionStatus()
      
      if (subscriptionStatus === "trial_expired") {
        return {
          success: false,
          error: "Your 30-day free trial has ended. Please upgrade to a paid subscription to activate your profile.",
          errorCode: "TRIAL_EXPIRED",
        }
      }

      if (subscriptionStatus === "subscribed_expired") {
        return {
          success: false,
          error: "Your subscription has expired. Please renew your subscription to activate your profile.",
          errorCode: "SUBSCRIPTION_EXPIRED",
        }
      }

      if (subscriptionStatus === "new") {
        return {
          success: false,
          error: "No active subscription found. Please purchase a subscription to activate your profile.",
          errorCode: "NO_SUBSCRIPTION",
        }
      }

      // All validations passed - allow activation
    }

    // Perform toggle
    const newActive = !profile.is_active

    const { error } = await supabase
      .from("agent_profiles")
      .update({
        is_active: newActive,
        ...(newActive ? { inactivation_reason: null } : {}),
      })
      .eq("user_id", user.id)

    if (error) {
      return { success: false, error: error.message }
    }

    mutate({ ...profile, is_active: newActive, inactivation_reason: newActive ? null : profile.inactivation_reason }, false)
    return { success: true, isActive: newActive }
  }

  const getDaysRemainingInTrial = () => {
    if (!profile?.trial_ends_date) return 0
    const trialEnds = new Date(profile.trial_ends_date)
    const now = new Date()
    const diff = trialEnds.getTime() - now.getTime()
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)))
  }

  const checkSubscriptionStatus = (): "new" | "trial_active" | "trial_expired" | "subscribed_active" | "subscribed_expired" => {
    if (!profile) return "new"

    const now = new Date()

    if (profile.is_trial) {
      if (!profile.trial_ends_date) return "trial_active" // Should not happen if is_trial is true, but safe fallback
      const trialEnd = new Date(profile.trial_ends_date)
      return trialEnd > now ? "trial_active" : "trial_expired"
    }

    if (profile.is_subscribed) {
      // Assuming monthly subscription for now. If we had a specific 'subscription_end_date' column we'd use that.
      // For now, let's use trial_ends_date as the next billing date if it exists, or calculate from start date
      // But typically stripe logic would handle this. 
      // Based on user request: "every day have to check for the expiration"
      // Let's assume trial_ends_date is reused as "current_period_end" for simplicity in this prototype
      if (!profile.trial_ends_date) return "subscribed_active"
      const subEnd = new Date(profile.trial_ends_date)
      return subEnd > now ? "subscribed_active" : "subscribed_expired"
    }

    return "new"
  }

  return {
    profile,
    languageIds: languageIds || [],
    isLoading,
    error,
    hasProfile: !!profile,
    isActive: profile?.is_active || false,
    isSubscribed: profile?.is_subscribed || false,
    isTrial: profile?.is_trial || false,
    agentId: profile?.agent_id || null,
    getDaysRemainingInTrial,
    checkSubscriptionStatus,
    createProfile,
    updateProfile,
    toggleActive,
    refresh: mutate,
  }
}
