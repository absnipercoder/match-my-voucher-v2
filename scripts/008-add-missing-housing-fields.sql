-- MatchMyVoucher Database Schema
-- Script 008: Add Missing Housing Profile Fields
-- Run this to add fields that are used in the application but missing from the database

-- Add missing columns to housing_profiles table
ALTER TABLE housing_profiles
  ADD COLUMN IF NOT EXISTS phone VARCHAR(20),
  ADD COLUMN IF NOT EXISTS email VARCHAR(255),
  ADD COLUMN IF NOT EXISTS voucher_status VARCHAR(100),
  ADD COLUMN IF NOT EXISTS zip_codes TEXT[],
  ADD COLUMN IF NOT EXISTS accommodation TEXT,
  ADD COLUMN IF NOT EXISTS certify_accuracy BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS certify_not_application BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS consent BOOLEAN DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS timing_flexibility TEXT,
  ADD COLUMN IF NOT EXISTS boroughs TEXT[];

-- Create index for zip_codes for better query performance
CREATE INDEX IF NOT EXISTS idx_housing_profiles_zip_codes 
  ON housing_profiles USING GIN (zip_codes);

-- Create index for voucher_status
CREATE INDEX IF NOT EXISTS idx_housing_profiles_voucher_status 
  ON housing_profiles(voucher_status);

-- Add comments for documentation
COMMENT ON COLUMN housing_profiles.phone IS 'Contact phone number for the tenant';
COMMENT ON COLUMN housing_profiles.email IS 'Contact email for the tenant (may differ from auth email)';
COMMENT ON COLUMN housing_profiles.voucher_status IS 'Current status of the voucher (Issued and ready, Issued transferring, Pending issuance)';
COMMENT ON COLUMN housing_profiles.zip_codes IS 'Array of preferred zip codes for housing search';
COMMENT ON COLUMN housing_profiles.accommodation IS 'Accessibility or accommodation needs description';
COMMENT ON COLUMN housing_profiles.certify_accuracy IS 'User certification that information is accurate';
COMMENT ON COLUMN housing_profiles.certify_not_application IS 'User acknowledgment that this is not a formal rental application';
COMMENT ON COLUMN housing_profiles.consent IS 'User consent to share profile with landlords and agents';
COMMENT ON COLUMN housing_profiles.timing_flexibility IS 'User flexibility regarding move-in date';
COMMENT ON COLUMN housing_profiles.boroughs IS 'Array of boroughs the tenant is interested in';

-- Update tenant_directory view to include boroughs array
CREATE OR REPLACE VIEW tenant_directory AS
SELECT 
  hp.id,
  hp.first_name,
  LEFT(hp.last_name, 1) || '.' as last_initial,
  CONCAT(hp.first_name, ' ', LEFT(hp.last_name, 1), '.') as display_name,
  ARRAY(
    SELECT b.name 
    FROM boroughs b
    WHERE b.id = ANY(hp.boroughs)
  ) as boroughs,
  hp.bedrooms,
  vt.name as voucher_type,
  hp.readiness,
  hp.has_pets,
  hp.pet_is_service_animal,
  hp.pet_description,
  hp.bio,
  hp.message_to_landlord,
  hp.desired_move_in_date,
  ap.agent_id as preferred_agent_id,
  COALESCE(
    CONCAT(ap.first_name, ' ', ap.last_name),
    'The House'
  ) as preferred_agent_name,
  hp.created_at,
  ARRAY(
    SELECT mr.title 
    FROM housing_profile_move_reasons hpmr
    JOIN move_reasons mr ON mr.id = hpmr.move_reason_id
    WHERE hpmr.housing_profile_id = hp.id
  ) as move_reasons
FROM housing_profiles hp
LEFT JOIN voucher_types vt ON vt.id = hp.voucher_type_id
LEFT JOIN agent_profiles ap ON ap.id = hp.preferred_agent_id
WHERE hp.is_visible = TRUE;

-- Add check constraint for timing_flexibility
DO $$ 
BEGIN 
    IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'housing_profiles_timing_flexibility_check') THEN 
        ALTER TABLE housing_profiles 
        ADD CONSTRAINT housing_profiles_timing_flexibility_check 
        CHECK (timing_flexibility IN ('Flexible start date', 'Fixed move-in date', 'Needs coordination assistance')); 
    END IF; 
END $$;
