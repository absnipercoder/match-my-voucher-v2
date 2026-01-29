"use client"

import useSWR from "swr"
import { getSupabaseBrowserClient } from "@/lib/supabase/client"
import type { Notification } from "@/lib/types/database"
import { useAuth } from "./use-auth"
import { useEffect } from "react"

async function fetchNotifications(userId: string): Promise<Notification[]> {
  const supabase = getSupabaseBrowserClient()

  const { data, error } = await supabase
    .from("notifications")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })

  if (error) throw error
  return data || []
}

export function useNotifications() {
  const { user, isAuthenticated } = useAuth()

  const {
    data: notifications,
    error,
    isLoading,
    mutate,
  } = useSWR(isAuthenticated && user ? `notifications-${user.id}` : null, () => fetchNotifications(user!.id))

  // Subscribe to realtime notifications
  useEffect(() => {
    if (!user) return

    const supabase = getSupabaseBrowserClient()

    const channel = supabase
      .channel("notifications")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "notifications",
          filter: `user_id=eq.${user.id}`,
        },
        () => {
          mutate()
        },
      )
      .subscribe()

    return () => {
      supabase.removeChannel(channel)
    }
  }, [user, mutate])

  const markAsRead = async (notificationId: string) => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("id", notificationId)
      .eq("user_id", user.id)

    if (error) throw error

    mutate(notifications?.map((n) => (n.id === notificationId ? { ...n, is_read: true } : n)) || [], false)
  }

  const markAllAsRead = async () => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const { error } = await supabase
      .from("notifications")
      .update({ is_read: true })
      .eq("user_id", user.id)
      .eq("is_read", false)

    if (error) throw error

    mutate(notifications?.map((n) => ({ ...n, is_read: true })) || [], false)
  }

  const deleteNotification = async (notificationId: string) => {
    if (!user) throw new Error("Not authenticated")
    const supabase = getSupabaseBrowserClient()

    const { error } = await supabase
      .from("notifications")
      .delete()
      .eq("id", notificationId)
      .eq("user_id", user.id)

    if (error) throw error

    mutate(notifications?.filter((n) => n.id !== notificationId) || [], false)
  }

  const unreadCount = notifications?.filter((n) => !n.is_read).length || 0

  return {
    notifications: notifications || [],
    unreadCount,
    isLoading,
    error,
    markAsRead,
    markAllAsRead,
    deleteNotification,
    refresh: mutate,
  }
}
