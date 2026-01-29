-- MatchMyVoucher Database Schema
-- Script 4: Properties/Units (Landlord listings)
-- Run this after 003-create-agent-profiles.sql

-- Properties table (landlord listings)
CREATE TABLE IF NOT EXISTS properties (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Property details
  unit_title VARCHAR(200) NOT NULL,
  owner_name VARCHAR(200),
  contact_phone VARCHAR(20),
  contact_email VARCHAR(255),
  
  -- Location
  borough_id UUID REFERENCES boroughs(id),
  address TEXT,
  zipcode VARCHAR(10),
  
  -- Unit details
  bedrooms INTEGER DEFAULT 1 CHECK (bedrooms >= 0 AND bedrooms <= 10),
  approximate_rent DECIMAL(10, 2),
  available_date DATE,
  minimum_lease_term VARCHAR(20) CHECK (minimum_lease_term IN ('1 year', '2 year', 'Flexible')),
  utilities_description TEXT,
  
  -- Agent assignment
  has_agent_assigned BOOLEAN DEFAULT FALSE,
  assigned_agent_id UUID REFERENCES agent_profiles(id),
  is_self_representative BOOLEAN DEFAULT FALSE,
  
  -- Status
  is_active BOOLEAN DEFAULT TRUE,
  is_matched BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Property images table
CREATE TABLE IF NOT EXISTS property_images (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  is_primary BOOLEAN DEFAULT FALSE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_properties_user_id ON properties(user_id);
CREATE INDEX IF NOT EXISTS idx_properties_borough_id ON properties(borough_id);
CREATE INDEX IF NOT EXISTS idx_properties_bedrooms ON properties(bedrooms);
CREATE INDEX IF NOT EXISTS idx_properties_is_active ON properties(is_active);
CREATE INDEX IF NOT EXISTS idx_properties_assigned_agent ON properties(assigned_agent_id);
CREATE INDEX IF NOT EXISTS idx_property_images_property ON property_images(property_id);

-- Enable Row Level Security
ALTER TABLE properties ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_images ENABLE ROW LEVEL SECURITY;

-- RLS Policies for properties
CREATE POLICY "Users can view their own properties" ON properties
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Anyone can view active properties" ON properties
  FOR SELECT USING (is_active = TRUE);

CREATE POLICY "Assigned agents can view their properties" ON properties
  FOR SELECT USING (
    assigned_agent_id IN (
      SELECT id FROM agent_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can update their own properties" ON properties
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own properties" ON properties
  FOR INSERT WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete their own properties" ON properties
  FOR DELETE USING (auth.uid() = user_id);

-- RLS Policies for property_images
CREATE POLICY "Users can manage their property images" ON property_images
  FOR ALL USING (
    property_id IN (
      SELECT id FROM properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Anyone can view images of active properties" ON property_images
  FOR SELECT USING (
    property_id IN (
      SELECT id FROM properties WHERE is_active = TRUE
    )
  );

-- Trigger for updated_at
CREATE TRIGGER update_properties_updated_at
  BEFORE UPDATE ON properties
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
