"use server"

import { getSupabaseServerClient } from "@/lib/supabase/server"
import type { State, City, Borough, VoucherType, MoveReason, Language } from "@/lib/types/database"

export async function getStates(): Promise<State[]> {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("states").select("*").order("name")

  if (error) throw new Error(error.message)
  return data || []
}

export async function getCities(stateId?: string): Promise<City[]> {
  const supabase = await getSupabaseServerClient()
  let query = supabase.from("cities").select("*").order("name")

  if (stateId) {
    query = query.eq("state_id", stateId)
  }

  const { data, error } = await query

  if (error) throw new Error(error.message)
  return data || []
}

export async function getBoroughs(cityId?: string): Promise<Borough[]> {
  const supabase = await getSupabaseServerClient()
  let query = supabase.from("boroughs").select("*").order("name")

  if (cityId) {
    query = query.eq("city_id", cityId)
  }

  const { data, error } = await query

  if (error) throw new Error(error.message)
  return data || []
}

export async function getVoucherTypes(): Promise<VoucherType[]> {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("voucher_types").select("*").order("name")

  if (error) throw new Error(error.message)
  return data || []
}

export async function getMoveReasons(): Promise<MoveReason[]> {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("move_reasons").select("*").order("title")

  if (error) throw new Error(error.message)
  return data || []
}

export async function getLanguages(): Promise<Language[]> {
  const supabase = await getSupabaseServerClient()
  const { data, error } = await supabase.from("languages").select("*").order("name")

  if (error) throw new Error(error.message)
  return data || []
}
