"use server"

import { getSupabaseServerClient } from "@/lib/supabase/server"
import type { Property, PropertyInput, PropertyListingItem } from "@/lib/types/database"
import { getUser } from "./auth"

export async function getUserProperties(): Promise<Property[]> {
  const user = await getUser()
  if (!user) return []

  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return data || []
}

export async function getPropertyById(id: string): Promise<Property | null> {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("properties").select("*").eq("id", id).single()

  if (error && error.code !== "PGRST116") {
    throw new Error(error.message)
  }

  return data
}

export async function createProperty(input: PropertyInput): Promise<Property> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("properties")
    .insert({
      ...input,
      user_id: user.id,
    })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function updateProperty(id: string, input: Partial<PropertyInput>): Promise<Property> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("properties")
    .update(input)
    .eq("id", id)
    .eq("user_id", user.id) // Ensure user owns the property
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data
}

export async function deleteProperty(id: string): Promise<void> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const { error } = await supabase.from("properties").delete().eq("id", id).eq("user_id", user.id) // Ensure user owns the property

  if (error) throw new Error(error.message)
}

export async function getPropertyListings(filters?: {
  borough?: string
  bedrooms?: number
  min_rent?: number
  max_rent?: number
}): Promise<PropertyListingItem[]> {
  const supabase = await getSupabaseServerClient()

  let query = supabase.from("property_listings").select("*")

  if (filters?.borough) {
    query = query.eq("borough", filters.borough)
  }
  if (filters?.bedrooms !== undefined) {
    query = query.eq("bedrooms", filters.bedrooms)
  }
  if (filters?.min_rent !== undefined) {
    query = query.gte("approximate_rent", filters.min_rent)
  }
  if (filters?.max_rent !== undefined) {
    query = query.lte("approximate_rent", filters.max_rent)
  }

  const { data, error } = await query.order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return data || []
}
