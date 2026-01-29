/**
 * Dashboard page specific interfaces
 */

import type { User } from "@supabase/supabase-js"

/**
 * Dashboard tab types
 */
export type DashboardTab = "housing" | "agent" | "units"

/**
 * Dashboard state management
 */
export interface DashboardState {
  activeTab: DashboardTab
  isLoading: boolean
  error: string | null
}

/**
 * Dashboard content component props
 */
export interface DashboardContentProps {
  user: User
}

/**
 * Dashboard navigation item
 */
export interface DashboardNavItem {
  id: string
  label: string
  icon: React.ReactNode
  href?: string
  children?: DashboardNavItem[]
}
