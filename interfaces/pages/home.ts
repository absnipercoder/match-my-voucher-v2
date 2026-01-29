/**
 * Home page specific interfaces
 */

import type { Pet } from "../common"

/**
 * Housing profile data structure for tenants
 */
export interface HousingProfile {
  hasProfile: boolean
  firstName: string
  lastName: string
  borough: string
  bedrooms: number
  voucherType: string
  voucherAmount: string
  householdSize: number
  desiredMoveInDate: string
  readiness: string
  pets: Pet
  moveReasons: string
  messageToLandlord: string
  bio: string
  isVisible: boolean
  preferredAgentId: string
  preferredAgentName: string
}

/**
 * Agent profile data structure
 */
export interface AgentProfile {
  hasProfile: boolean
  isActive: boolean
  agentId: string
  firstName: string
  lastName: string
  email: string
  phone: string
  company: string
  licenseNumber: string
  specializations: string[]
  bio: string
  serviceAreas: string[]
  isSubscribed: boolean
  trialEndsAt: string | null
  subscriptionStartedAt: string | null
  matchesThisPeriod: number
}

/**
 * Property unit information
 */
export interface Unit {
  id: string
  nickname: string
  address: string
  borough: string
  bedrooms: number
  rent: number
  availableDate: string
  voucherFriendly: boolean
  petsAllowed: boolean
  description: string
  createdAt: string
  amenities: string[]
  unit_title?: string
  unitTitle?: string
}

/**
 * Directory search and filter state
 */
export interface DirectoryFilters {
  borough: string
  voucherType: string
  bedrooms: string
  readiness: string
}

/**
 * Overall home page state management
 */
export interface HomePageState {
  activeTab: string
  dashboardTab: string
  isDashboardOpen: boolean
  isSidebarCollapsed: boolean
  showSignInModal: boolean
  howItWorksOpen: boolean
  howItWorksRole: string
  inboxViewRole: string
  showProfileDropdown: boolean
  showChangePasswordModal: boolean
}

/**
 * Tenant directory item for display
 */
export interface TenantDirectoryItem {
  id: string
  firstName: string
  lastName: string
  borough: string
  bedrooms: number
  voucherType: string
  readiness: string
  bio: string
  first_name: string
  last_initial: string
  voucher_type: string
  has_pets: boolean
  pet_is_service_animal: boolean
  pet_description: string
  message_to_landlord: string
  move_reasons: string[]
  preferred_agent_name: string
}
