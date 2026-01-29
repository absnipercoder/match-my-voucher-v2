-- UPDATE ONLY THE TRIGGER FUNCTION
-- Run this to fix the inactivation_reason issue without re-running full migration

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
