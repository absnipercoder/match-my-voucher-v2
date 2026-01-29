"use server"

import { getSupabaseServerClient } from "@/lib/supabase/server"
import type { HousingProfile, HousingProfileInput, TenantDirectoryItem } from "@/lib/types/database"
import { getUser } from "./auth"

export async function getHousingProfile(): Promise<HousingProfile | null> {
  const user = await getUser()
  if (!user) return null

  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("housing_profiles").select("*").eq("user_id", user.id).single()

  if (error && error.code !== "PGRST116") {
    throw new Error(error.message)
  }

  return data
}

export async function getHousingProfileMoveReasons(housingProfileId: string): Promise<string[]> {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from("housing_profile_move_reasons")
    .select("move_reason_id")
    .eq("housing_profile_id", housingProfileId)

  if (error) throw new Error(error.message)
  return data?.map((item) => item.move_reason_id) || []
}

export async function createHousingProfile(input: HousingProfileInput): Promise<HousingProfile> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const { move_reason_ids, ...profileData } = input

  const { data, error } = await supabase
    .from("housing_profiles")
    .insert({
      ...profileData,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)

  // Add move reasons if provided
  if (move_reason_ids && move_reason_ids.length > 0) {
    const moveReasonRows = move_reason_ids.map((reasonId) => ({
      housing_profile_id: data.id,
      move_reason_id: reasonId,
    }))

    await supabase.from("housing_profile_move_reasons").insert(moveReasonRows)
  }

  return data
}

export async function updateHousingProfile(input: Partial<HousingProfileInput>): Promise<HousingProfile> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const { move_reason_ids, ...profileData } = input

  const { data, error } = await supabase
    .from("housing_profiles")
    .update(profileData)
    .eq("user_id", user.id)
    .select()
    .single()

  if (error) throw new Error(error.message)

  // Update move reasons if provided
  if (move_reason_ids !== undefined) {
    // Delete existing
    await supabase.from("housing_profile_move_reasons").delete().eq("housing_profile_id", data.id)

    // Insert new ones
    if (move_reason_ids.length > 0) {
      const moveReasonRows = move_reason_ids.map((reasonId) => ({
        housing_profile_id: data.id,
        move_reason_id: reasonId,
      }))
      await supabase.from("housing_profile_move_reasons").insert(moveReasonRows)
    }
  }

  return data
}

export async function toggleHousingVisibility(): Promise<boolean> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  // Get current visibility
  const { data: current } = await supabase.from("housing_profiles").select("is_visible").eq("user_id", user.id).single()

  const newVisibility = !current?.is_visible

  const { error } = await supabase.from("housing_profiles").update({ is_visible: newVisibility }).eq("user_id", user.id)

  if (error) throw new Error(error.message)

  return newVisibility
}

export async function getTenantDirectory(filters?: {
  borough?: string
  bedrooms?: number
  voucher_type?: string
  readiness?: string
  has_pets?: boolean
}): Promise<TenantDirectoryItem[]> {
  const supabase = await getSupabaseServerClient()

  let query = supabase.from("tenant_directory").select("*")

  if (filters?.borough) {
    query = query.eq("borough", filters.borough)
  }
  if (filters?.bedrooms !== undefined) {
    query = query.eq("bedrooms", filters.bedrooms)
  }
  if (filters?.voucher_type) {
    query = query.eq("voucher_type", filters.voucher_type)
  }
  if (filters?.readiness) {
    query = query.eq("readiness", filters.readiness)
  }
  if (filters?.has_pets !== undefined) {
    query = query.eq("has_pets", filters.has_pets)
  }

  const { data, error } = await query.order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return data || []
}
