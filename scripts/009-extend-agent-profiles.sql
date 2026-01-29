-- MatchMyVoucher Database Schema
-- Script 9: Extend Agent Profiles for Multi-Step Wizard
-- Run this after 003-create-agent-profiles.sql

-- Add new fields to agent_profiles table
ALTER TABLE agent_profiles
  -- Identity & Verification
  ADD COLUMN IF NOT EXISTS legal_first_name VARCHAR(100),
  ADD COLUMN IF NOT EXISTS legal_last_name VARCHAR(100),
  ADD COLUMN IF NOT EXISTS display_first_name VARCHAR(100),
  ADD COLUMN IF NOT EXISTS display_last_initial VARCHAR(1),
  ADD COLUMN IF NOT EXISTS license_type VARCHAR(20) CHECK (license_type IN ('salesperson', 'broker')),
  ADD COLUMN IF NOT EXISTS license_expiration_date DATE,
  ADD COLUMN IF NOT EXISTS brokerage_name VARCHAR(200),
  
  -- Contact Methods
  ADD COLUMN IF NOT EXISTS business_email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS business_phone VARCHAR(20),
  ADD COLUMN IF NOT EXISTS preferred_contact_method VARCHAR(20) CHECK (preferred_contact_method IN ('email', 'phone')),
  ADD COLUMN IF NOT EXISTS contact_hours VARCHAR(100),
  
  -- Coverage Area
  ADD COLUMN IF NOT EXISTS home_base_zip VARCHAR(10),
  ADD COLUMN IF NOT EXISTS service_zip_codes TEXT[], -- Array of zip codes
  ADD COLUMN IF NOT EXISTS max_distance_miles INTEGER,
  ADD COLUMN IF NOT EXISTS coverage_priority VARCHAR(20) CHECK (coverage_priority IN ('closest', 'specific', 'balanced')),
  
  -- Languages
  ADD COLUMN IF NOT EXISTS primary_language_id UUID REFERENCES languages(id),
  ADD COLUMN IF NOT EXISTS interpretation_supported BOOLEAN DEFAULT FALSE,
  
  -- Voucher Experience
  ADD COLUMN IF NOT EXISTS voucher_program_experience TEXT[], -- Array of programs
  ADD COLUMN IF NOT EXISTS lease_up_support TEXT[], -- Array of support services
  
  -- Unit Preferences
  ADD COLUMN IF NOT EXISTS unit_sizes_supported TEXT[], -- Array of unit sizes
  ADD COLUMN IF NOT EXISTS comfortable_with_large_households VARCHAR(20) CHECK (comfortable_with_large_households IN ('yes', 'no', 'case-by-case')),
  
  -- Compliance Attestations (FARE Act)
  ADD COLUMN IF NOT EXISTS attest_no_landlord_fee BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS attest_no_conditioning BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS attest_no_discrimination BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS attest_no_discriminatory_ads BOOLEAN DEFAULT FALSE;

-- Migrate existing data to new fields (for backward compatibility)
UPDATE agent_profiles
SET 
  display_first_name = COALESCE(display_first_name, first_name),
  display_last_initial = COALESCE(display_last_initial, LEFT(last_name, 1)),
  legal_first_name = COALESCE(legal_first_name, first_name),
  legal_last_name = COALESCE(legal_last_name, last_name),
  brokerage_name = COALESCE(brokerage_name, broker_company),
  business_email = COALESCE(business_email, email),
  business_phone = COALESCE(business_phone, phone),
  home_base_zip = COALESCE(home_base_zip, service_area_zipcode)
WHERE 
  display_first_name IS NULL 
  OR legal_first_name IS NULL;

-- Create indexes for new fields
CREATE INDEX IF NOT EXISTS idx_agent_profiles_license_type ON agent_profiles(license_type);
CREATE INDEX IF NOT EXISTS idx_agent_profiles_home_base_zip ON agent_profiles(home_base_zip);
CREATE INDEX IF NOT EXISTS idx_agent_profiles_primary_language ON agent_profiles(primary_language_id);

-- Add comments for documentation
COMMENT ON COLUMN agent_profiles.legal_first_name IS 'Legal first name for verification purposes only';
COMMENT ON COLUMN agent_profiles.legal_last_name IS 'Legal last name for verification purposes only';
COMMENT ON COLUMN agent_profiles.display_first_name IS 'First name shown to tenants';
COMMENT ON COLUMN agent_profiles.display_last_initial IS 'Last initial shown to tenants (privacy)';
COMMENT ON COLUMN agent_profiles.service_zip_codes IS 'Array of zip codes the agent services';
COMMENT ON COLUMN agent_profiles.voucher_program_experience IS 'Array of voucher programs the agent has experience with';
COMMENT ON COLUMN agent_profiles.lease_up_support IS 'Array of lease-up support services offered';
COMMENT ON COLUMN agent_profiles.unit_sizes_supported IS 'Array of unit sizes the agent works with';
COMMENT ON COLUMN agent_profiles.attest_no_landlord_fee IS 'FARE Act compliance: Will not charge tenant for landlord agent commission';
COMMENT ON COLUMN agent_profiles.attest_no_conditioning IS 'FARE Act compliance: Will not condition acceptance on additional fees';
COMMENT ON COLUMN agent_profiles.attest_no_discrimination IS 'FARE Act compliance: Will not discriminate based on lawful source of income';
COMMENT ON COLUMN agent_profiles.attest_no_discriminatory_ads IS 'FARE Act compliance: Will not use discriminatory language';
