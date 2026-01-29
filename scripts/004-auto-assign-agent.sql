-- MatchMyVoucher Database Schema
-- Script 4: Auto-Assign Agent Function (Updated with 3-Factor Logic)
-- Run this after 003-create-agent-profiles.sql

-- Function to match an agent for a housing profile
-- Requirements:
-- 1. Zip Code Match - housing profile zip codes must intersect with agent's service area zip codes
-- 2. Voucher Program Match - housing profile voucher type must exist in agent's voucher experience
-- 3. Unit Preference Match - bedroom size required must be supported by agent's unit preferences
-- 3. Unit Preference Match - bedroom size required must be supported by agent's unit preferences
DROP FUNCTION IF EXISTS match_agent_for_profile(uuid);

CREATE OR REPLACE FUNCTION match_agent_for_profile(target_profile_id UUID)
RETURNS UUID AS $$
DECLARE
  v_zip_codes text[];
  v_voucher_type_id UUID;
  v_bedrooms int;
  v_agent_id UUID;
  v_bedroom_str text;
BEGIN
  -- Get housing profile details
  SELECT zip_codes, voucher_type_id, bedrooms
  INTO v_zip_codes, v_voucher_type_id, v_bedrooms
  FROM housing_profiles
  WHERE id = target_profile_id;

  -- Convert bedrooms to string format for agent preference matching
  -- Matches logic in frontend code (0 -> Studio, N -> N BR)
  IF v_bedrooms = 0 THEN
    v_bedroom_str := 'Studio';
  ELSE
    v_bedroom_str := v_bedrooms || ' BR';
  END IF;

  -- Find eligible agent
  SELECT id INTO v_agent_id
  FROM agent_profiles
  WHERE is_active = TRUE
    -- 1. ZIP Code Match: Check for overlap (&&) between arrays
    -- If no zips provided, we assume strict match fails (or we could use borough fallback, but reqs imply zip)
    AND (v_zip_codes IS NOT NULL AND service_zip_codes && v_zip_codes)
    
    -- 2. Voucher Program Match: Check if agent experience contains the tenant's voucher type
    -- Cast UUID to text for array comparison if needed (assuming text array)
    AND (v_voucher_type_id IS NOT NULL AND voucher_program_experience @> ARRAY[v_voucher_type_id::text])
    
    -- 3. Bedroom Size Match: Check if agent supports the required size
    AND (unit_sizes_supported @> ARRAY[v_bedroom_str])
    
  ORDER BY RANDOM()
  LIMIT 1;

  -- If strict 3-factor match fails, return NULL (caller handles error or fallback)
  -- Or enable fallback logic here if desired. For now, strict as per requirements.

  -- Update the profile if match successful
  IF v_agent_id IS NOT NULL THEN
    UPDATE housing_profiles
    SET preferred_agent_id = v_agent_id,
        has_agent_in_house = TRUE
    WHERE id = target_profile_id;
  END IF;

  RETURN v_agent_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
