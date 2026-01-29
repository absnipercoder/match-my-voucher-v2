/**
 * Type definitions for application constants
 */

/**
 * Borough type union
 */
export type Borough =
  | "Manhattan"
  | "Brooklyn"
  | "Queens"
  | "The Bronx"
  | "Staten Island"
  | "Long Island"
  | "Westchester"
  | "New Jersey"

/**
 * Voucher type union
 */
export type VoucherType =
  | "Section 8 (HCV)"
  | "CityFHEPS"
  | "FHEPS"
  | "SOTA"
  | "HASA"
  | "Emergency Housing Voucher (EHV)"
  | "VASH"
  | "Other"

/**
 * Readiness option union
 */
export type ReadinessOption =
  | "Immediately"
  | "Within 30 days"
  | "Within 60 days"
  | "Within 90 days"
  | "Flexible"

/**
 * Move reason union
 */
export type MoveReason =
  | "Current lease ending"
  | "Need more space"
  | "Relocating for work"
  | "Safety concerns"
  | "Better schools"
  | "Closer to family"
  | "Accessibility needs"
  | "Other"

/**
 * Agent specialization union
 */
export type AgentSpecialization =
  | "Section 8"
  | "CityFHEPS"
  | "FHEPS"
  | "Luxury Voucher"
  | "Family Housing"
  | "Senior Housing"
  | "Accessible Units"
  | "Pet-Friendly"

/**
 * Language union
 */
export type Language =
  | "English"
  | "Spanish"
  | "Mandarin"
  | "Cantonese"
  | "Russian"
  | "Arabic"
  | "Haitian Creole"
  | "Korean"

/**
 * Match status union
 */
export type MatchStatus = "pending" | "accepted" | "declined" | "expired"

/**
 * Notification type union
 */
export type NotificationType = "info" | "match" | "message" | "system" | "alert"

/**
 * Minimum lease term union
 */
export type MinimumLeaseTerm = "1 year" | "2 year" | "Flexible"

/**
 * Readiness database type union
 */
export type ReadinessDB = "Ready now" | "30 days" | "60+ days"
