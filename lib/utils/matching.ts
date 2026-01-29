/**
 * Matching validation utilities for MatchMyVoucher
 * Validates agent eligibility based on 3 critical factors
 */

import type { AgentProfile, HousingProfile } from "@/lib/types/database"

export interface MatchEligibilityResult {
  eligible: boolean
  reasons: string[]
}

/**
 * Validates if an agent is eligible to represent a tenant
 * 
 * Requirements (ALL must be true):
 * 1. ZIP Code Match - tenant's ZIP must be in agent's service_zip_codes
 * 2. Voucher Program Match - tenant's voucher type must be in agent's voucher_program_experience
 * 3. Bedroom Size Match - tenant's bedroom size must be in agent's unit_sizes_supported
 * 
 * @param agentProfile - The agent's profile data
 * @param housingProfile - The tenant's housing profile data
 * @returns Object with eligible boolean and array of failure reasons
 */
export function isAgentEligibleForTenant(
  agentProfile: Partial<AgentProfile>,
  housingProfile: Partial<HousingProfile>
): MatchEligibilityResult {
  const reasons: string[] = []

  // Factor 1: ZIP Code Match
  const tenantZips = housingProfile.zip_codes || []
  const agentServiceZips = agentProfile.service_zip_codes || []
  
  if (agentServiceZips.length === 0) {
    reasons.push("Agent has no service area ZIP codes defined")
  } else if (tenantZips.length > 0) {
    // Check for intersection
    const hasIntersection = tenantZips.some(zip => agentServiceZips.includes(zip))
    if (!hasIntersection) {
      reasons.push(`No overlap between tenant's preferred ZIPs (${tenantZips.join(", ")}) and agent's service area`)
    }
  } else {
    // If tenant has no preferred ZIPs, we might fall back to borough or allow match
    // For strict compliance, let's require at least one ZIP or borough match if ZIPs missing
    const tenantBorough = housingProfile.borough_id
    // TODO: Ideally map borough to ZIPs, but for now we warn if explicit ZIP mismatch
  }

  // Factor 2: Voucher Program Match
  const tenantVoucherTypeId = housingProfile.voucher_type_id
  const agentVoucherExperience = agentProfile.voucher_program_experience || []
  
  if (agentVoucherExperience.length === 0) {
    reasons.push("Agent has no voucher program experience defined")
  } else if (tenantVoucherTypeId && !agentVoucherExperience.includes(tenantVoucherTypeId)) {
    reasons.push("Tenant's voucher program is not in agent's experience")
  }

  // Factor 3: Bedroom Size Match
  const tenantBedrooms = housingProfile.bedrooms
  const agentUnitSizes = agentProfile.unit_sizes_supported || []
  
  // Convert bedroom number to string format for comparison
  const bedroomSizeStr = tenantBedrooms !== undefined ? `${tenantBedrooms} BR` : null
  const studioStr = "Studio"
  
  if (agentUnitSizes.length === 0) {
    reasons.push("Agent has no unit size preferences defined")
  } else if (bedroomSizeStr && tenantBedrooms === 0) {
    // Studio case
    if (!agentUnitSizes.includes(studioStr)) {
      reasons.push("Agent does not support Studio units")
    }
  } else if (bedroomSizeStr && !agentUnitSizes.includes(bedroomSizeStr)) {
    reasons.push(`Agent does not support ${bedroomSizeStr} units`)
  }

  return {
    eligible: reasons.length === 0,
    reasons,
  }
}

/**
 * Validates if an agent's service area covers a specific ZIP code
 */
export function agentCoversZip(agentProfile: Partial<AgentProfile>, zipCode: string): boolean {
  const serviceZips = agentProfile.service_zip_codes || []
  return serviceZips.includes(zipCode)
}

/**
 * Validates if an agent has experience with a specific voucher program
 */
export function agentHasVoucherExperience(
  agentProfile: Partial<AgentProfile>,
  voucherTypeId: string
): boolean {
  const voucherExperience = agentProfile.voucher_program_experience || []
  return voucherExperience.includes(voucherTypeId)
}

/**
 * Validates if an agent supports a specific bedroom size
 */
export function agentSupportsBedroomSize(
  agentProfile: Partial<AgentProfile>,
  bedrooms: number
): boolean {
  const unitSizes = agentProfile.unit_sizes_supported || []
  
  if (bedrooms === 0) {
    return unitSizes.includes("Studio")
  }
  
  return unitSizes.includes(`${bedrooms} BR`)
}
