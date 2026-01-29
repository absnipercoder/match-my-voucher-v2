"use server"

import { getSupabaseServerClient } from "@/lib/supabase/server"
import type { Match, MatchInput, UserMatchItem } from "@/lib/types/database"
import { getUser } from "./auth"

export async function createMatch(input: MatchInput): Promise<Match> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  // 1. Check if housing profile has an agent assigned
  const { data: housingProfile, error: profileError } = await supabase
    .from("housing_profiles")
    .select("preferred_agent_id, has_agent_in_house")
    .eq("id", input.housing_profile_id)
    .single()

  if (profileError) throw new Error(`Housing profile error: ${profileError.message}`)

  // 2. If no agent assigned, try to auto-assign using our 3-factor logic
  if (!housingProfile.preferred_agent_id) {
    // Attempt auto-assign
    const { data: assignedAgentId, error: assignError } = await supabase
      .rpc("match_agent_for_profile", { target_profile_id: input.housing_profile_id })

    if (assignError) {
      console.error("Auto-assign error:", assignError)
      throw new Error(`Failed to assign agent: ${assignError.message}`)
    }

    if (!assignedAgentId) {
       // Strict requirement: Tenant MUST have an agent to match
       throw new Error(
        "No eligible agent found matches your criteria (ZIP, Voucher, Unit Size). Please update your profile or Contact Support."
      )
    }
  }

  // 3. Create the match
  const { data: match, error } = await supabase
    .from("matches")
    .insert({
      ...input,
      initiated_by_user_id: user.id,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  // 4. Send Privacy-Compliant Notifications
  // We need to fetch details to construct messages 
  // (In a real app, might want to offload to a background worker)
  
  try {
    const { createNotification } = await import("./notifications")
    
    // Fetch Property/Landlord Details
    const { data: property } = await supabase
      .from("properties")
      .select("id, unit_title, user_id, owner_name, contact_email, contact_phone")
      .eq("id", input.property_id)
      .single()
      
    // Fetch Housing Profile/Tenant Details
    const { data: tenantProfile } = await supabase
      .from("housing_profiles") 
      .select("id, first_name, last_name, user_id, preferred_agent_id, email, phone")
      .eq("id", input.housing_profile_id)
      .single()

    // Fetch Agent Details
    let agentProfile = null
    if (tenantProfile?.preferred_agent_id) {
       const { data } = await supabase
        .from("agent_profiles")
        .select("display_first_name, display_last_initial, user_id, business_email, business_phone")
        .eq("id", tenantProfile.preferred_agent_id)
        .single()
       agentProfile = data
    }

    if (match && property && tenantProfile) {
       // A. NOTIFY TENANT (Privacy: NO Landlord Contact)
       await createNotification(
         tenantProfile.user_id,
         "New Match!", 
         `You matched with ${property.unit_title}. Your agent has been notified. Check your Inbox for details.`,
         "match",
         { matchId: match.id, propertyId: property.id }
       )

       // B. NOTIFY LANDLORD (Privacy: NO Tenant Contact, YES Agent Contact)
       const agentInfo = agentProfile 
         ? `${agentProfile.display_first_name} ${agentProfile.display_last_initial}. (${agentProfile.business_email || "No email"})`
         : "The House (Assigned Agent)"
         
       await createNotification(
         property.user_id,
         "New Match!",
         `Your unit ${property.unit_title} matched with tenant ${tenantProfile.first_name}. Contact Agent: ${agentInfo}.`,
         "match", 
         { matchId: match.id, housingProfileId: tenantProfile.id }
       )

       // C. NOTIFY AGENT (Privacy: FULL Access)
       if (agentProfile) {
         await createNotification(
           agentProfile.user_id,
           "New Client Match!",
           `Your client ${tenantProfile.first_name} matched with ${property.unit_title}. Landlord: ${property.owner_name} (${property.contact_email}, ${property.contact_phone}). Tenant: ${tenantProfile.first_name} (${tenantProfile.email}, ${tenantProfile.phone}).`,
           "match",
           { matchId: match.id, housingProfileId: tenantProfile.id, propertyId: property.id }
         )
       }
    }
  } catch (notifyError) {
    console.error("Failed to send match notifications:", notifyError)
    // Don't fail the match creation if notification fails, just log it
  }

  return match
}

export async function updateMatchStatus(
  matchId: string,
  status: "accepted" | "declined",
  response?: string,
): Promise<Match> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const updateData: { status: string; tenant_response?: string } = { status }
  if (response) {
    updateData.tenant_response = response
  }

  const { data, error } = await supabase.from("matches").update(updateData).eq("id", matchId).select().single()

  if (error) throw new Error(error.message)
  return data
}

export async function getUserMatches(): Promise<UserMatchItem[]> {
  const user = await getUser()
  if (!user) return []

  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("user_matches")
    .select("*")
    .or(`landlord_user_id.eq.${user.id},tenant_user_id.eq.${user.id},agent_user_id.eq.${user.id}`)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return data || []
}

export async function getMatchById(id: string): Promise<UserMatchItem | null> {
  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase.from("user_matches").select("*").eq("id", id).single()

  if (error && error.code !== "PGRST116") {
    throw new Error(error.message)
  }

  return data
}
