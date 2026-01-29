"use client"

import useSWR from "swr"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { State, Borough, VoucherType, MoveReason, Language } from "@/lib/types/database"

// Fetcher functions for client-side
async function fetchStates(): Promise<State[]> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase.from("states").select("*").order("name")
  if (error) throw error
  return data || []
}

async function fetchBoroughs(): Promise<Borough[]> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase.from("boroughs").select("*").order("name")
  if (error) throw error
  return data || []
}

async function fetchVoucherTypes(): Promise<VoucherType[]> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase.from("voucher_types").select("*").order("name")
  if (error) throw error
  return data || []
}

async function fetchMoveReasons(): Promise<MoveReason[]> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase.from("move_reasons").select("*").order("title")
  if (error) throw error
  return data || []
}

async function fetchLanguages(): Promise<Language[]> {
  const supabase = getSupabaseBrowserClient()
  const { data, error } = await supabase.from("languages").select("*").order("name")
  if (error) throw error
  return data || []
}

export function useStates() {
  return useSWR<State[]>("states", fetchStates)
}

export function useBoroughs() {
  return useSWR<Borough[]>("boroughs", fetchBoroughs)
}

export function useVoucherTypes() {
  return useSWR<VoucherType[]>("voucher-types", fetchVoucherTypes)
}

export function useMoveReasons() {
  return useSWR<MoveReason[]>("move-reasons", fetchMoveReasons)
}

export function useLanguages() {
  return useSWR<Language[]>("languages", fetchLanguages)
}

// Combined hook for all lookup data
export function useLookupData() {
  const states = useStates()
  const boroughs = useBoroughs()
  const voucherTypes = useVoucherTypes()
  const moveReasons = useMoveReasons()
  const languages = useLanguages()

  return {
    states: states.data || [],
    boroughs: boroughs.data || [],
    voucherTypes: voucherTypes.data || [],
    moveReasons: moveReasons.data || [],
    languages: languages.data || [],
    isLoading:
      states.isLoading || boroughs.isLoading || voucherTypes.isLoading || moveReasons.isLoading || languages.isLoading,
    error: states.error || boroughs.error || voucherTypes.error || moveReasons.error || languages.error,
  }
}
