"use server"

import { getSupabaseServerClient } from "@/lib/supabase/server"
import type { Notification } from "@/lib/types/database"
import { getUser } from "./auth"

export async function createNotification(
  userId: string,
  title: string,
  message: string,
  type: "info" | "match" | "message" | "system" | "alert",
  relatedIds?: {
    matchId?: string
    propertyId?: string
    housingProfileId?: string
  }
): Promise<void> {
  const supabase = await getSupabaseServerClient()
  
  await supabase.from("notifications").insert({
    user_id: userId,
    title,
    message,
    type,
    related_match_id: relatedIds?.matchId,
    related_property_id: relatedIds?.propertyId,
    related_housing_profile_id: relatedIds?.housingProfileId,
    is_read: false
  })
}

export async function getUserNotifications(): Promise<Notification[]> {
  const user = await getUser()
  if (!user) return []

  const supabase = await getSupabaseServerClient()

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return data || []
}

export async function getUnreadCount(): Promise<number> {
  const user = await getUser()
  if (!user) return 0

  const supabase = await getSupabaseServerClient()

  const { count, error } = await supabase
    .from("notifications")
    .select("*", { count: "exact", head: true })
    .eq("user_id", user.id)
    .eq("is_read", false)

  if (error) throw new Error(error.message)
  return count || 0
}

export async function markNotificationAsRead(id: string): Promise<void> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const { error } = await supabase.from("notifications").update({ is_read: true }).eq("id", id).eq("user_id", user.id)

  if (error) throw new Error(error.message)
}

export async function markAllNotificationsAsRead(): Promise<void> {
  const user = await getUser()
  if (!user) throw new Error("Not authenticated")

  const supabase = await getSupabaseServerClient()

  const { error } = await supabase
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false)

  if (error) throw new Error(error.message)
}
