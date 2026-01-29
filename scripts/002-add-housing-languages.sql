-- MatchMyVoucher Database Schema
-- Script 2: Housing Profile Languages
-- Run this after 002-create-user-profiles.sql

-- Housing profile languages (many-to-many)
CREATE TABLE IF NOT EXISTS housing_profile_languages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  housing_profile_id UUID NOT NULL REFERENCES housing_profiles(id) ON DELETE CASCADE,
  language_id UUID NOT NULL REFERENCES languages(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(housing_profile_id, language_id)
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_housing_profile_languages_profile ON housing_profile_languages(housing_profile_id);

-- Enable Row Level Security
ALTER TABLE housing_profile_languages ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can manage their own languages" ON housing_profile_languages
  FOR ALL USING (
    housing_profile_id IN (
      SELECT id FROM housing_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view languages for visible profiles" ON housing_profile_languages
  FOR SELECT USING (
    housing_profile_id IN (
      SELECT id FROM housing_profiles WHERE is_visible = TRUE
    )
  );
