-- MatchMyVoucher Database Schema
-- Script 3: Agent Profiles
-- Run this after 002-create-user-profiles.sql

-- Function to generate unique agent ID
CREATE OR REPLACE FUNCTION generate_agent_id()
RETURNS VARCHAR(12) AS $$
DECLARE
  new_id VARCHAR(12);
  done BOOLEAN;
BEGIN
  done := FALSE;
  WHILE NOT done LOOP
    new_id := 'AG-' || LPAD(FLOOR(RANDOM() * 1000)::TEXT, 3, '0') || '-' || LPAD(FLOOR(RANDOM() * 10000)::TEXT, 4, '0');
    BEGIN
      -- Check if ID exists
      PERFORM 1 FROM agent_profiles WHERE agent_id = new_id;
      IF NOT FOUND THEN
        done := TRUE;
      END IF;
    END;
  END LOOP;
  RETURN new_id;
END;
$$ LANGUAGE plpgsql;

-- Agent profiles table
CREATE TABLE IF NOT EXISTS agent_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  agent_id VARCHAR(12) UNIQUE NOT NULL DEFAULT generate_agent_id(),
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  phone VARCHAR(20),
  email VARCHAR(255),
  license_number VARCHAR(50),
  broker_company VARCHAR(200),
  
  -- Service area
  service_area_city_id UUID REFERENCES cities(id),
  service_area_state_id UUID REFERENCES states(id),
  service_area_zipcode VARCHAR(10),
  service_area_borough_id UUID REFERENCES boroughs(id),
  
  -- Profile info
  bio TEXT,
  
  -- Status
  is_active BOOLEAN DEFAULT FALSE,
  is_subscribed BOOLEAN DEFAULT FALSE,
  is_trial BOOLEAN DEFAULT FALSE,
  subscription_start_date TIMESTAMP WITH TIME ZONE,
  trial_ends_date TIMESTAMP WITH TIME ZONE,
  payment_method VARCHAR(20) DEFAULT 'card',
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(user_id)
);

-- Agent languages (many-to-many)
CREATE TABLE IF NOT EXISTS agent_languages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  agent_profile_id UUID NOT NULL REFERENCES agent_profiles(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(agent_profile_id, language_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_agent_profiles_user_id ON agent_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_agent_profiles_agent_id ON agent_profiles(agent_id);
CREATE INDEX IF NOT EXISTS idx_agent_profiles_is_active ON agent_profiles(is_active);
CREATE INDEX IF NOT EXISTS idx_agent_profiles_service_area_state ON agent_profiles(service_area_state_id);
CREATE INDEX IF NOT EXISTS idx_agent_profiles_service_area_city ON agent_profiles(service_area_city_id);
CREATE INDEX IF NOT EXISTS idx_agent_languages_profile ON agent_languages(agent_profile_id);

-- Enable Row Level Security
ALTER TABLE agent_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_languages ENABLE ROW LEVEL SECURITY;

-- RLS Policies for agent_profiles
CREATE POLICY "Users can view their own agent profile" ON agent_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view active agent profiles" ON agent_profiles
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Users can update their own agent profile" ON agent_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own agent profile" ON agent_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own agent profile" ON agent_profiles
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for agent_languages
CREATE POLICY "Users can manage their own agent languages" ON agent_languages
  FOR ALL USING (
    agent_profile_id IN (
      SELECT id FROM agent_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view languages for active agents" ON agent_languages
  FOR SELECT USING (
    agent_profile_id IN (
      SELECT id FROM agent_profiles WHERE is_active = TRUE
    )
  );

-- Trigger for updated_at
CREATE TRIGGER update_agent_profiles_updated_at
  BEFORE UPDATE ON agent_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Update housing_profiles to reference agent_profiles
ALTER TABLE housing_profiles 
  ADD COLUMN IF NOT EXISTS preferred_agent_id UUID REFERENCES agent_profiles(id);

CREATE INDEX IF NOT EXISTS idx_housing_profiles_preferred_agent ON housing_profiles(preferred_agent_id);
