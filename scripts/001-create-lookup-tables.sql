-- MatchMyVoucher Database Schema
-- Script 1: Lookup/Reference Tables
-- Run this first to create the foundational tables

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- States table
CREATE TABLE IF NOT EXISTS states (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  abbreviation VARCHAR(10) NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Cities table
CREATE TABLE IF NOT EXISTS cities (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL,
  state_id UUID NOT NULL REFERENCES states(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(name, state_id)
);

-- Voucher types table
CREATE TABLE IF NOT EXISTS voucher_types (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Reasons to move table
CREATE TABLE IF NOT EXISTS move_reasons (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  title VARCHAR(200) NOT NULL UNIQUE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Boroughs table (for NYC specific)
CREATE TABLE IF NOT EXISTS boroughs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  city_id UUID REFERENCES cities(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Languages table
CREATE TABLE IF NOT EXISTS languages (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name VARCHAR(100) NOT NULL UNIQUE,
  code VARCHAR(10),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default states
INSERT INTO states (name, abbreviation) VALUES 
  ('New York', 'NY'),
  ('New Jersey', 'NJ'),
  ('Connecticut', 'CT'),
  ('Pennsylvania', 'PA')
ON CONFLICT (abbreviation) DO NOTHING;

-- Insert NYC as a city
INSERT INTO cities (name, state_id)
SELECT 'New York City', id FROM states WHERE abbreviation = 'NY'
ON CONFLICT (name, state_id) DO NOTHING;

-- Insert NYC boroughs
INSERT INTO boroughs (name, city_id)
SELECT b.name, c.id 
FROM (VALUES 
  ('Bronx'),
  ('Brooklyn'),
  ('Manhattan'),
  ('Queens'),
  ('Staten Island')
) AS b(name)
CROSS JOIN cities c
WHERE c.name = 'New York City'
ON CONFLICT (name) DO NOTHING;

-- Insert default voucher types
INSERT INTO voucher_types (name, description) VALUES 
  ('Section 8', 'Housing Choice Voucher Program'),
  ('CityFHEPS', 'City Family Homelessness & Eviction Prevention Supplement'),
  ('HASA', 'HIV/AIDS Services Administration'),
  ('FHEPS', 'Family Homelessness & Eviction Prevention Supplement'),
  ('SOTA', 'Special One-Time Assistance'),
  ('Other', 'Other voucher types')
ON CONFLICT (name) DO NOTHING;

-- Insert default move reasons
INSERT INTO move_reasons (title) VALUES 
  ('More space'),
  ('Safer neighborhood'),
  ('Closer to work'),
  ('Better schools'),
  ('Closer to transit'),
  ('Shorter commute'),
  ('First apartment'),
  ('Closer to school'),
  ('Accessibility needs'),
  ('Quieter area'),
  ('Closer to family'),
  ('New job'),
  ('Shared place'),
  ('Closer to services'),
  ('Current lease ending'),
  ('Building conditions'),
  ('Rent too high'),
  ('Other')
ON CONFLICT (title) DO NOTHING;

-- Insert default languages
INSERT INTO languages (name, code) VALUES 
  ('English', 'en'),
  ('Spanish', 'es'),
  ('Mandarin', 'zh'),
  ('Cantonese', 'yue'),
  ('Russian', 'ru'),
  ('Korean', 'ko'),
  ('French', 'fr'),
  ('Arabic', 'ar'),
  ('Haitian Creole', 'ht'),
  ('Bengali', 'bn'),
  ('Polish', 'pl'),
  ('Urdu', 'ur')
ON CONFLICT (name) DO NOTHING;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_cities_state_id ON cities(state_id);
CREATE INDEX IF NOT EXISTS idx_boroughs_city_id ON boroughs(city_id);
