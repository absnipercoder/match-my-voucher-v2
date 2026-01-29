-- MatchMyVoucher Database Schema
-- Script 10: Add License Expiry Management
-- Run this after 009-extend-agent-profiles.sql

-- Add inactivation_reason column to track why an agent was deactivated
ALTER TABLE agent_profiles
  ADD COLUMN IF NOT EXISTS inactivation_reason TEXT;

-- Create function to check if license is currently valid
-- Returns TRUE if license is valid (expiry date is today or in the future)
-- Returns FALSE if license is expired (expiry date is in the past) or NULL
CREATE OR REPLACE FUNCTION is_license_valid(license_expiry DATE)
RETURNS BOOLEAN AS $$
BEGIN
  -- If no license expiry date, consider invalid (require license)
  IF license_expiry IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- License is valid if expiry date is today or in the future
  -- Note: expiry date OF today means license expires at end of today, so still valid
  RETURN license_expiry >= CURRENT_DATE;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create function to automatically check and update agent status based on license expiry
-- This will be called by trigger on every agent profile update
CREATE OR REPLACE FUNCTION check_agent_license_expiry()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if license is expired or missing
  IF NOT is_license_valid(NEW.license_expiration_date) THEN
    -- License is expired or missing - force agent to inactive
    NEW.is_active := FALSE;
    NEW.inactivation_reason := 'License expired';
  ELSE
    -- License is valid - allow activation
    -- If activating (going from false to true or explicitly set to true), 
    -- and the old reason was 'License expired', clear it
    IF NEW.is_active = TRUE THEN
      IF OLD.inactivation_reason = 'License expired' THEN
        NEW.inactivation_reason := NULL;
      END IF;
      -- If user explicitly set inactivation_reason in their update, preserve it
      -- (The NEW.inactivation_reason will already have the user's value)
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically check license expiry on every update
DROP TRIGGER IF EXISTS trigger_check_license_expiry ON agent_profiles;
CREATE TRIGGER trigger_check_license_expiry
  BEFORE UPDATE ON agent_profiles
  FOR EACH ROW
  EXECUTE FUNCTION check_agent_license_expiry();

-- Create trigger to check license expiry on insert as well
DROP TRIGGER IF EXISTS trigger_check_license_expiry_insert ON agent_profiles;
CREATE TRIGGER trigger_check_license_expiry_insert
  BEFORE INSERT ON agent_profiles
  FOR EACH ROW
  EXECUTE FUNCTION check_agent_license_expiry();

-- Add index on inactivation_reason for quick filtering
CREATE INDEX IF NOT EXISTS idx_agent_profiles_inactivation_reason 
  ON agent_profiles(inactivation_reason) 
  WHERE inactivation_reason IS NOT NULL;

-- Add index on license_expiration_date for efficient expiry checks
CREATE INDEX IF NOT EXISTS idx_agent_profiles_license_expiry 
  ON agent_profiles(license_expiration_date);

-- Add comment for documentation
COMMENT ON COLUMN agent_profiles.inactivation_reason IS 'Reason why agent was deactivated (e.g., "License expired", "Voluntary suspension")';

-- One-time update: Check all existing agents and set inactivation for expired licenses
UPDATE agent_profiles
SET 
  is_active = FALSE,
  inactivation_reason = 'License expired'
WHERE 
  is_active = TRUE 
  AND NOT is_license_valid(license_expiration_date);
