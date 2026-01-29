"use client"

import useSWR from "swr"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { HousingProfile, HousingProfileInput } from "@/lib/types/database"
import { useAuth } from "./use-auth"

const EMPTY_ARRAY: any[] = []

async function fetchHousingProfile(userId: string): Promise<HousingProfile | null> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase.from("housing_profiles").select("*").eq("user_id", userId).single()

  if (error && error.code !== "PGRST116") throw error
  return data
}

async function fetchMoveReasons(housingProfileId: string): Promise<string[]> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase
    .from("housing_profile_move_reasons")
    .select("move_reason_id")
    .eq("housing_profile_id", housingProfileId)

  if (error) throw error
  return data?.map((item: { move_reason_id: string }) => item.move_reason_id) || EMPTY_ARRAY
}

async function fetchLanguages(housingProfileId: string): Promise<string[]> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase
    .from("housing_profile_languages")
    .select("language_id")
    .eq("housing_profile_id", housingProfileId)

  if (error) throw error
  return data?.map((item: { language_id: string }) => item.language_id) || EMPTY_ARRAY
}

export function useHousingProfile() {
  const { user, isAuthenticated } = useAuth()

  const {
    data: profile,
    error,
    isLoading,
    mutate,
  } = useSWR(isAuthenticated && user ? `housing-profile-${user.id}` : null, () => fetchHousingProfile(user!.id))

  const { data: moveReasonIds, mutate: mutateMoveReasons } = useSWR(
    profile?.id ? `housing-profile-move-reasons-${profile.id}` : null,
    () => fetchMoveReasons(profile!.id),
  )

  const { data: languageIds, mutate: mutateLanguages } = useSWR(
    profile?.id ? `housing-profile-languages-${profile.id}` : null,
    () => fetchLanguages(profile!.id),
  )

  const createProfile = async (input: HousingProfileInput) => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const { move_reason_ids, language_ids, ...profileData } = input

    const { data, error } = await supabase
      .from("housing_profiles")
      .insert({ ...profileData, user_id: user.id })
      .select()
      .single()

    if (error) throw error

    // Add move reasons
    if (move_reason_ids && move_reason_ids.length > 0) {
      await supabase.from("housing_profile_move_reasons").insert(
        move_reason_ids.map((reasonId) => ({
          housing_profile_id: data.id,
          move_reason_id: reasonId,
        })),
      )
    }

    // Add languages
    if (language_ids && language_ids.length > 0) {
      await supabase.from("housing_profile_languages").insert(
        language_ids.map((langId) => ({
          housing_profile_id: data.id,
          language_id: langId,
        })),
      )
    }

    // Auto-assign agent if requested (The House)
    if (profileData.has_agent_in_house) {
       // Call RPC function to match agent
       await supabase.rpc('match_agent_for_profile', { profile_id: data.id })
    }

    mutate(data, false)
    mutateMoveReasons(move_reason_ids || [], false)
    mutateLanguages(language_ids || [], false)
    return data
  }

  const updateProfile = async (input: Partial<HousingProfileInput>) => {
    if (!user || !profile) throw new Error("Not authenticated or no profile")
    const supabase = getSupabaseBrowserClient()

    const { move_reason_ids, language_ids, ...profileData } = input

    const { data, error } = await supabase
      .from("housing_profiles")
      .update(profileData)
      .eq("user_id", user.id)
      .select()
      .single()

    if (error) throw error

    // Update move reasons if provided
    if (move_reason_ids !== undefined) {
      await supabase.from("housing_profile_move_reasons").delete().eq("housing_profile_id", data.id)

      if (move_reason_ids.length > 0) {
        await supabase.from("housing_profile_move_reasons").insert(
          move_reason_ids.map((reasonId) => ({
            housing_profile_id: data.id,
            move_reason_id: reasonId,
          })),
        )
      }
      mutateMoveReasons(move_reason_ids, false)
    }

    // Update languages if provided
    if (language_ids !== undefined) {
      await supabase.from("housing_profile_languages").delete().eq("housing_profile_id", data.id)

      if (language_ids.length > 0) {
        await supabase.from("housing_profile_languages").insert(
          language_ids.map((langId) => ({
            housing_profile_id: data.id,
            language_id: langId,
          })),
        )
      }
      mutateLanguages(language_ids, false)
    }

    // Auto-assign agent if falling back to 'The House' (has_agent_in_house set to true during update)
    if (input.has_agent_in_house === true) {
         await supabase.rpc('match_agent_for_profile', { profile_id: data.id })
    }

    mutate(data, false)
    return data
  }

  const toggleVisibility = async () => {
    if (!user || !profile) throw new Error("Not authenticated or no profile")
    const supabase = getSupabaseBrowserClient()

    const newVisibility = !profile.is_visible

    const { error } = await supabase
      .from("housing_profiles")
      .update({ is_visible: newVisibility })
      .eq("user_id", user.id)

    if (error) throw error

    mutate({ ...profile, is_visible: newVisibility }, false)
    return newVisibility
  }

  return {
    profile,
    moveReasonIds: moveReasonIds || EMPTY_ARRAY,
    languageIds: languageIds || EMPTY_ARRAY,
    isLoading,
    error,
    hasProfile: !!profile,
    isVisible: profile?.is_visible || false,
    createProfile,
    updateProfile,
    toggleVisibility,
    refresh: mutate,
  }
}
