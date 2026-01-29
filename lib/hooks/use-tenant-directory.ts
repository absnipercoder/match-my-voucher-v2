"use client"

import useSWR from "swr"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { TenantDirectoryItem } from "@/lib/types/database"

interface TenantFilters {
  borough?: string
  bedrooms?: number
  voucher_type?: string
  readiness?: string
  has_pets?: boolean
}

async function fetchTenantDirectory(filters: TenantFilters): Promise<TenantDirectoryItem[]> {
  const supabase = getSupabaseBrowserClient()

  let query = supabase.from("tenant_directory").select("*")

  if (filters.borough) {
    query = query.eq("borough", filters.borough)
  }
  if (filters.bedrooms !== undefined) {
    query = query.eq("bedrooms", filters.bedrooms)
  }
  if (filters.voucher_type) {
    query = query.eq("voucher_type", filters.voucher_type)
  }
  if (filters.readiness) {
    query = query.eq("readiness", filters.readiness)
  }
  if (filters.has_pets !== undefined) {
    query = query.eq("has_pets", filters.has_pets)
  }

  const { data, error } = await query.order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export function useTenantDirectory(filters: TenantFilters = {}) {
  const filterKey = JSON.stringify(filters)

  const {
    data: tenants,
    error,
    isLoading,
    mutate,
  } = useSWR(`tenant-directory-${filterKey}`, () => fetchTenantDirectory(filters))

  return {
    tenants: tenants || [],
    isLoading,
    error,
    refresh: mutate,
  }
}
