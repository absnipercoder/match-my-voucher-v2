"use client"

import useSWR from "swr"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { MatchInput, UserMatchItem } from "@/lib/types/database"
import { useAuth } from "./use-auth"

async function fetchUserMatches(userId: string): Promise<UserMatchItem[]> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase
    .from("user_matches")
    .select("*")
    .or(`landlord_user_id.eq.${userId},tenant_user_id.eq.${userId},agent_user_id.eq.${userId}`)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export function useMatches() {
  const { user, isAuthenticated } = useAuth()

  const {
    data: matches,
    error,
    isLoading,
    mutate,
  } = useSWR(isAuthenticated && user ? `matches-${user.id}` : null, () => fetchUserMatches(user!.id))

  const createMatch = async (input: MatchInput) => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const { data, error } = await supabase
      .from("matches")
      .insert({ ...input, initiated_by_user_id: user.id })
      .select()
      .single()

    if (error) throw error

    mutate()
    return data
  }

  const updateMatchStatus = async (matchId: string, status: "accepted" | "declined", response?: string) => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const updateData: { status: string; tenant_response?: string } = { status }
    if (response) {
      updateData.tenant_response = response
    }

    const { data, error } = await supabase.from("matches").update(updateData).eq("id", matchId).select().single()

    if (error) throw error

    mutate()
    return data
  }

  return {
    matches: matches || [],
    isLoading,
    error,
    createMatch,
    updateMatchStatus,
    refresh: mutate,
  }
}
