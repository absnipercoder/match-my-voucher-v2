"use client"

import useSWR from "swr"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Property, PropertyInput } from "@/lib/types/database"
import { useAuth } from "./use-auth"

async function fetchUserProperties(userId: string): Promise<Property[]> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase
    .from("properties")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export function useProperties() {
  const { user, isAuthenticated } = useAuth()

  const {
    data: properties,
    error,
    isLoading,
    mutate,
  } = useSWR(isAuthenticated && user ? `properties-${user.id}` : null, () => fetchUserProperties(user!.id))

  const createProperty = async (input: PropertyInput) => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const { data, error } = await supabase
      .from("properties")
      .insert({ ...input, user_id: user.id })
      .select()
      .single()

    if (error) throw error

    mutate([data, ...(properties || [])], false)
    return data
  }

  const updateProperty = async (id: string, input: Partial<PropertyInput>) => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const { data, error } = await supabase
      .from("properties")
      .update(input)
      .eq("id", id)
      .eq("user_id", user.id)
      .select()
      .single()

    if (error) throw error

    mutate(properties?.map((p) => (p.id === id ? data : p)) || [], false)
    return data
  }

  const deleteProperty = async (id: string) => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const { error } = await supabase.from("properties").delete().eq("id", id).eq("user_id", user.id)

    if (error) throw error

    mutate(properties?.filter((p) => p.id !== id) || [], false)
  }

  return {
    properties: properties || [],
    isLoading,
    error,
    createProperty,
    updateProperty,
    deleteProperty,
    refresh: mutate,
  }
}
