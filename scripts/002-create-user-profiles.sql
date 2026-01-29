-- MatchMyVoucher Database Schema
-- Script 2: User Profiles (Housing/Tenant Profiles)
-- Run this after 001-create-lookup-tables.sql

-- User profiles table (extends Supabase auth.users)
CREATE TABLE IF NOT EXISTS profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Housing profiles (tenant profiles)
CREATE TABLE IF NOT EXISTS housing_profiles (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  first_name VARCHAR(100) NOT NULL,
  last_name VARCHAR(100) NOT NULL,
  borough_id UUID REFERENCES boroughs(id),
  bedrooms INTEGER DEFAULT 1 CHECK (bedrooms >= 0 AND bedrooms <= 10),
  household_size INTEGER DEFAULT 1 CHECK (household_size >= 1),
  voucher_type_id UUID REFERENCES voucher_types(id),
  monthly_voucher_amount DECIMAL(10, 2),
  desired_move_in_date DATE,
  readiness VARCHAR(50) CHECK (readiness IN ('Ready now', '30 days', '60+ days')),
  
  -- Pet information
  has_pets BOOLEAN DEFAULT FALSE,
  pet_is_service_animal BOOLEAN DEFAULT FALSE,
  pet_has_documentation BOOLEAN DEFAULT FALSE,
  pet_description TEXT,
  
  -- Agent information
  has_agent_in_house BOOLEAN DEFAULT TRUE,
  external_agent_id UUID,
  
  -- Additional info
  message_to_landlord TEXT,
  bio TEXT,
  
  -- Visibility
  is_visible BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(user_id)
);

-- Housing profile move reasons (many-to-many)
CREATE TABLE IF NOT EXISTS housing_profile_move_reasons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  housing_profile_id UUID NOT NULL REFERENCES housing_profiles(id) ON DELETE CASCADE,
  move_reason_id UUID NOT NULL REFERENCES move_reasons(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(housing_profile_id, move_reason_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_housing_profiles_user_id ON housing_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_housing_profiles_borough_id ON housing_profiles(borough_id);
CREATE INDEX IF NOT EXISTS idx_housing_profiles_voucher_type_id ON housing_profiles(voucher_type_id);
CREATE INDEX IF NOT EXISTS idx_housing_profiles_is_visible ON housing_profiles(is_visible);
CREATE INDEX IF NOT EXISTS idx_housing_profiles_bedrooms ON housing_profiles(bedrooms);
CREATE INDEX IF NOT EXISTS idx_housing_profile_move_reasons_profile ON housing_profile_move_reasons(housing_profile_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE housing_profile_move_reasons ENABLE ROW LEVEL SECURITY;

-- RLS Policies for profiles
CREATE POLICY "Users can view their own profile" ON profiles
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update their own profile" ON profiles
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can insert their own profile" ON profiles
  FOR INSERT WITH CHECK (auth.uid() = id);

-- RLS Policies for housing_profiles
CREATE POLICY "Users can view their own housing profile" ON housing_profiles
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can view visible housing profiles" ON housing_profiles
  FOR SELECT USING (is_visible = TRUE);

CREATE POLICY "Users can update their own housing profile" ON housing_profiles
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own housing profile" ON housing_profiles
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own housing profile" ON housing_profiles
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for housing_profile_move_reasons
CREATE POLICY "Users can manage their own move reasons" ON housing_profile_move_reasons
  FOR ALL USING (
    housing_profile_id IN (
      SELECT id FROM housing_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view move reasons for visible profiles" ON housing_profile_move_reasons
  FOR SELECT USING (
    housing_profile_id IN (
      SELECT id FROM housing_profiles WHERE is_visible = TRUE
    )
  );

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_housing_profiles_updated_at
  BEFORE UPDATE ON housing_profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create profile on user signup
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO profiles (id, email)
  VALUES (NEW.id, NEW.email);
  RETURN NEW;
END;
$$ language 'plpgsql' SECURITY DEFINER;

-- Trigger to auto-create profile on signup
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION handle_new_user();
