"use client"

import useSWR from "swr"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { AgentDirectoryItem } from "@/lib/types/database"

async function fetchAgentDirectory(): Promise<AgentDirectoryItem[]> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase.from("agent_directory").select("*").order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

async function fetchAgentById(agentId: string): Promise<AgentDirectoryItem | null> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase.from("agent_directory").select("*").eq("agent_id", agentId).single()

  if (error && error.code !== "PGRST116") throw error
  return data
}

async function fetchAgentByUUID(id: string): Promise<AgentDirectoryItem | null> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase.from("agent_directory").select("*").eq("id", id).single()

  if (error && error.code !== "PGRST116") throw error
  return data
}

async function fetchAgentProfileById(id: string) {
    const supabase = getSupabaseBrowserClient()
    const { data, error } = await supabase.from("agent_profiles").select("*").eq("id", id).single()
    if (error && error.code !== "PGRST116") throw error
    return data
}

export function useAgentDirectory(enabled: boolean = true) {
  const { data: agents, error, isLoading, mutate } = useSWR(
    enabled ? "agent-directory" : null, 
    fetchAgentDirectory,
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    }
  )

  const searchAgent = async (agentId: string) => {
    return fetchAgentById(agentId)
  }

  const getAgent = async (id: string) => {
    return fetchAgentByUUID(id)
  }

  const getAgentProfile = async (id: string) => {
    return fetchAgentProfileById(id)
  }

  return {
    agents: agents || [],
    isLoading,
    error,
    searchAgent,
    getAgent,
    getAgentProfile,
    refresh: mutate,
  }
}
