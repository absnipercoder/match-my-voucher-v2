// Database types for MatchMyVoucher

export interface State {
  id: string
  name: string
  abbreviation: string
  created_at: string
}

export interface City {
  id: string
  name: string
  state_id: string
  created_at: string
}

export interface Borough {
  id: string
  name: string
  city_id: string | null
  created_at: string
}

export interface VoucherType {
  id: string
  name: string
  description: string | null
  created_at: string
}

export interface MoveReason {
  id: string
  title: string
  created_at: string
}

export interface Language {
  id: string
  name: string
  code: string | null
  created_at: string
}

export interface Profile {
  id: string
  email: string | null
  created_at: string
  updated_at: string
}

export interface HousingProfile {
  id: string
  user_id: string
  first_name: string
  last_name: string
  borough_id: string | null
  bedrooms: number
  household_size: number
  voucher_type_id: string | null
  monthly_voucher_amount: number | null
  desired_move_in_date: string | null
  readiness: "Ready now" | "30 days" | "60+ days" | null
  timing_flexibility: "Flexible start date" | "Fixed move-in date" | "Needs coordination assistance" | null
  has_pets: boolean
  pet_is_service_animal: boolean
  pet_has_documentation: boolean
  pet_description: string | null
  has_agent_in_house: boolean
  external_agent_id: string | null
  preferred_agent_id: string | null
  message_to_landlord: string | null
  bio: string | null
  phone: string | null
  email: string | null
  voucher_status: string | null
  zip_codes: string[] | null
  boroughs: string[] | null
  accommodation: string | null
  certify_accuracy: boolean
  certify_not_application: boolean
  consent: boolean
  is_visible: boolean
  created_at: string
  updated_at: string
}

export interface HousingProfileMoveReason {
  id: string
  housing_profile_id: string
  move_reason_id: string
  created_at: string
}

export interface AgentProfile {
  id: string
  user_id: string
  agent_id: string
  
  // Identity & Verification
  legal_first_name: string
  legal_last_name: string
  display_first_name: string
  display_last_initial: string
  license_type: "salesperson" | "broker" | null
  license_number: string | null
  license_expiration_date: string | null
  brokerage_name: string | null
  
  // Legacy name fields (for backward compatibility)
  first_name: string
  last_name: string
  broker_company: string | null
  
  // Contact Methods
  business_email: string | null
  business_phone: string | null
  preferred_contact_method: "email" | "phone" | null
  contact_hours: string | null
  
  // Legacy contact fields (for backward compatibility)
  phone: string | null
  email: string | null
  
  // Coverage Area
  home_base_zip: string | null
  service_zip_codes: string[] | null
  max_distance_miles: number | null
  coverage_priority: "closest" | "specific" | "balanced" | null
  
  // Legacy service area fields
  service_area_city_id: string | null
  service_area_state_id: string | null
  service_area_zipcode: string | null
  service_area_borough_id: string | null
  
  // Languages
  primary_language_id: string | null
  interpretation_supported: boolean
  
  // Voucher Experience
  voucher_program_experience: string[] | null
  lease_up_support: string[] | null
  
  // Unit Preferences
  unit_sizes_supported: string[] | null
  comfortable_with_large_households: "yes" | "no" | "case-by-case" | null
  
  // Compliance Attestations
  attest_no_landlord_fee: boolean
  attest_no_conditioning: boolean
  attest_no_discrimination: boolean
  attest_no_discriminatory_ads: boolean
  
  // Profile info
  bio: string | null
  
  // Status
  is_active: boolean
  is_subscribed: boolean
  is_trial: boolean
  subscription_start_date: string | null
  trial_ends_date: string | null
  payment_method: string
  inactivation_reason: string | null
  
  created_at: string
  updated_at: string
}

export interface AgentLanguage {
  id: string
  agent_profile_id: string
  language_id: string
  created_at: string
}

export interface Property {
  id: string
  user_id: string
  unit_title: string
  owner_name: string | null
  contact_phone: string | null
  contact_email: string | null
  borough_id: string | null
  address: string | null
  zipcode: string | null
  bedrooms: number
  approximate_rent: number | null
  available_date: string | null
  minimum_lease_term: "1 year" | "2 year" | "Flexible" | null
  utilities_description: string | null
  has_agent_assigned: boolean
  assigned_agent_id: string | null
  is_self_representative: boolean
  is_active: boolean
  is_matched: boolean
  created_at: string
  updated_at: string
}

export interface PropertyImage {
  id: string
  property_id: string
  image_url: string
  is_primary: boolean
  display_order: number
  created_at: string
}

export interface Match {
  id: string
  property_id: string
  housing_profile_id: string
  initiated_by_user_id: string
  status: "pending" | "accepted" | "declined" | "expired"
  landlord_message: string | null
  tenant_response: string | null
  created_at: string
  updated_at: string
}

export interface Notification {
  id: string
  user_id: string
  title: string
  message: string
  type: "info" | "match" | "message" | "system" | "alert"
  related_match_id: string | null
  related_property_id: string | null
  related_housing_profile_id: string | null
  is_read: boolean
  created_at: string
}

// View types
export interface TenantDirectoryItem {
  id: string
  first_name: string
  last_initial: string
  display_name: string
  boroughs: string[] | null
  bedrooms: number
  voucher_type: string | null
  readiness: string | null
  has_pets: boolean
  pet_is_service_animal: boolean
  pet_description: string | null
  bio: string | null
  message_to_landlord: string | null
  desired_move_in_date: string | null
  preferred_agent_id: string | null
  preferred_agent_name: string
  created_at: string
  move_reasons: string[]
}

export interface AgentDirectoryItem {
  id: string
  agent_id: string
  name: string
  first_name: string
  last_name: string
  bio: string | null
  service_area_borough: string | null
  service_area_city: string | null
  service_area_state: string | null
  service_area_zipcode: string | null
  broker_company: string | null
  languages: string[]
  is_active: boolean
  created_at: string
}

export interface PropertyListingItem {
  id: string
  unit_title: string
  owner_name: string | null
  borough: string | null
  bedrooms: number
  approximate_rent: number | null
  available_date: string | null
  minimum_lease_term: string | null
  utilities_description: string | null
  has_agent_assigned: boolean
  assigned_agent_id: string | null
  assigned_agent_name: string | null
  is_self_representative: boolean
  user_id: string
  created_at: string
  primary_image_url: string | null
}

export interface UserMatchItem {
  id: string
  status: string
  landlord_message: string | null
  tenant_response: string | null
  created_at: string
  updated_at: string
  property_id: string
  property_title: string
  property_borough: string | null
  property_bedrooms: number
  approximate_rent: number | null
  landlord_user_id: string
  housing_profile_id: string
  tenant_user_id: string
  tenant_name: string
  tenant_borough: string | null
  tenant_bedrooms: number
  tenant_voucher_type: string | null
  preferred_agent_id: string | null
  preferred_agent_name: string | null
  agent_user_id: string | null
  initiated_by_user_id: string
}

// Form input types
export interface HousingProfileInput {
  phone: string | null
  email: string | null
  voucher_status: string | null
  zip_codes: string[] | null
  boroughs: string[] | null
  accommodation: string | null
  certify_accuracy: boolean
  certify_not_application: boolean
  consent: boolean
  
  first_name: string
  last_name: string
  borough_id?: string | null
  bedrooms?: number
  household_size?: number
  voucher_type_id?: string | null
  monthly_voucher_amount?: number
  desired_move_in_date?: string | null
  readiness?: "Ready now" | "30 days" | "60+ days" | null
  timing_flexibility?: "Flexible start date" | "Fixed move-in date" | "Needs coordination assistance" | null
  has_pets?: boolean
  pet_is_service_animal?: boolean
  pet_has_documentation?: boolean
  pet_description?: string | null
  has_agent_in_house?: boolean
  preferred_agent_id?: string | null
  message_to_landlord?: string | null
  bio?: string | null
  is_visible?: boolean
  move_reason_ids?: string[]
  language_ids?: string[]
}

export interface AgentProfileInput {
  // Identity & Verification
  legal_first_name: string
  legal_last_name: string
  display_first_name: string
  display_last_initial: string
  license_type?: "salesperson" | "broker"
  license_number?: string
  license_expiration_date?: string
  brokerage_name?: string
  
  // Legacy name fields (auto-populated from display name)
  first_name?: string
  last_name?: string
  broker_company?: string
  
  // Contact Methods
  business_email?: string
  business_phone?: string
  preferred_contact_method?: "email" | "phone"
  contact_hours?: string
  
  // Legacy contact fields (auto-populated from business contact)
  phone?: string
  email?: string
  
  // Coverage Area
  home_base_zip?: string
  service_zip_codes?: string[]
  max_distance_miles?: number
  coverage_priority?: "closest" | "specific" | "balanced"
  
  // Legacy service area (can still be used)
  service_area_city_id?: string
  service_area_state_id?: string
  service_area_zipcode?: string
  service_area_borough_id?: string
  
  // Languages
  primary_language_id?: string
  interpretation_supported?: boolean
  language_ids?: string[]
  
  // Voucher Experience
  voucher_program_experience?: string[]
  lease_up_support?: string[]
  
  // Unit Preferences
  unit_sizes_supported?: string[]
  comfortable_with_large_households?: "yes" | "no" | "case-by-case" | null
  
  // Compliance Attestations
  attest_no_landlord_fee?: boolean
  attest_no_conditioning?: boolean
  attest_no_discrimination?: boolean
  attest_no_discriminatory_ads?: boolean
  
  // Profile info
  bio?: string | null
  
  // Status
  is_active?: boolean
  is_subscribed?: boolean
  is_trial?: boolean
  subscription_start_date?: string
  trial_ends_date?: string
  payment_method?: string
  inactivation_reason?: string | null
}

export interface PropertyInput {
  unit_title: string
  owner_name?: string
  contact_phone?: string
  contact_email?: string
  borough_id?: string
  address?: string
  zipcode?: string
  bedrooms?: number
  approximate_rent?: number
  available_date?: string
  minimum_lease_term?: "1 year" | "2 year" | "Flexible"
  utilities_description?: string
  has_agent_assigned?: boolean
  assigned_agent_id?: string
  is_self_representative?: boolean
}

export interface MatchInput {
  property_id: string
  housing_profile_id: string
  landlord_message?: string
}
