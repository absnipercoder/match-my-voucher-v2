"use server"

import { getSupabaseServerClient } from "@/lib/supabase/server"
import type { AgentProfile, AgentProfileInput, AgentDirectoryItem } from "@/lib/types/database"
import { getUser } from "./auth"

export async function getAgentProfile(): Promise<AgentProfile | null> {
  const user = await getUser()
  if (!user) return null

  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("agent_profiles").select("*").eq("user_id", user.id).single()

  if (error && error.code !== "PGRST116") {
    throw new Error(error.message)
  }

  return data
}

export async function getAgentProfileById(agentId: string): Promise<AgentDirectoryItem | null> {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("agent_directory").select("*").eq("agent_id", agentId).single()

  if (error && error.code !== "PGRST116") {
    throw new Error(error.message)
  }

  return data
}

export async function getAgentLanguages(agentProfileId: string): Promise<string[]> {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from("agent_languages")
    .select("language_id")
    .eq("agent_profile_id", agentProfileId)

  if (error) throw new Error(error.message)
  return data?.map((item) => item.language_id) || []
}

export async function createAgentProfile(input: AgentProfileInput): Promise<AgentProfile> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const { language_ids, ...profileData } = input

  // Set trial dates
  const now = new Date()
  const trialEnds = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000) // 30 days

  const { data, error } = await supabase
    .from("agent_profiles")
    .insert({
      ...profileData,
      user_id: user.id,
      is_subscribed: true,
      is_trial: true,
      subscription_start_date: now.toISOString(),
      trial_ends_date: trialEnds.toISOString(),
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  // Add languages if provided
  if (language_ids && language_ids.length > 0) {
    const languageRows = language_ids.map((langId) => ({
      agent_profile_id: data.id,
      language_id: langId,
    }))

    await supabase.from("agent_languages").insert(languageRows)
  }

  return data
}

export async function updateAgentProfile(input: Partial<AgentProfileInput>): Promise<AgentProfile> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const { language_ids, ...profileData } = input

  const { data, error } = await supabase
    .from("agent_profiles")
    .update(profileData)
    .eq("user_id", user.id)
    .select()
    .single()

  if (error) throw new Error(error.message)

  // Update languages if provided
  if (language_ids !== undefined) {
    // Delete existing
    await supabase.from("agent_languages").delete().eq("agent_profile_id", data.id)

    // Insert new ones
    if (language_ids.length > 0) {
      const languageRows = language_ids.map((langId) => ({
        agent_profile_id: data.id,
        language_id: langId,
      }))
      await supabase.from("agent_languages").insert(languageRows)
    }
  }

  return data
}

export async function toggleAgentActive(): Promise<{ success: boolean; isActive?: boolean; error?: string }> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  // Get current agent profile with license info
  const { data: current, error: fetchError } = await supabase
    .from("agent_profiles")
    .select("is_active, license_expiration_date, inactivation_reason")
    .eq("user_id", user.id)
    .single()

  if (fetchError) throw new Error(fetchError.message)
  if (!current) throw new Error("Agent profile not found")

  const newActive = !current.is_active

  // If trying to activate, validate license first
  if (newActive) {
    // Check if license exists and is valid
    if (!current.license_expiration_date) {
      return {
        success: false,
        error: "Your license information is missing. Please update your license details to activate the agent.",
      }
    }

    const licenseExpiry = new Date(current.license_expiration_date)
    const today = new Date()
    today.setHours(0, 0, 0, 0) // Start of today

    // License is expired if expiry date is before today
    if (licenseExpiry < today) {
      return {
        success: false,
        error: "Your license has expired. Please update your license details to activate the agent.",
      }
    }
  }

  // Update status
  const { error } = await supabase
    .from("agent_profiles")
    .update({
      is_active: newActive,
      // Clear inactivation reason if activating
      ...(newActive ? { inactivation_reason: null } : {}),
    })
    .eq("user_id", user.id)

  if (error) throw new Error(error.message)

  return { success: true, isActive: newActive }
}

export async function getAgentDirectory(): Promise<AgentDirectoryItem[]> {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("agent_directory").select("*").order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return data || []
}
