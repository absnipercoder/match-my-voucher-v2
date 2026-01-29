-- MatchMyVoucher Database Schema
-- Script 5: Matches and Notifications
-- Run this after 004-create-properties.sql

-- Matches table (connecting tenants with properties)
CREATE TABLE IF NOT EXISTS matches (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  property_id UUID NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  housing_profile_id UUID NOT NULL REFERENCES housing_profiles(id) ON DELETE CASCADE,
  
  -- Who initiated the match
  initiated_by_user_id UUID NOT NULL REFERENCES profiles(id),
  
  -- Status
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'declined', 'expired')),
  
  -- Notes
  landlord_message TEXT,
  tenant_response TEXT,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  
  UNIQUE(property_id, housing_profile_id)
);

-- Notifications table
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  
  -- Notification content
  title VARCHAR(200) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) DEFAULT 'info' CHECK (type IN ('info', 'match', 'message', 'system', 'alert')),
  
  -- Related entities
  related_match_id UUID REFERENCES matches(id) ON DELETE SET NULL,
  related_property_id UUID REFERENCES properties(id) ON DELETE SET NULL,
  related_housing_profile_id UUID REFERENCES housing_profiles(id) ON DELETE SET NULL,
  
  -- Status
  is_read BOOLEAN DEFAULT FALSE,
  
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_matches_property ON matches(property_id);
CREATE INDEX IF NOT EXISTS idx_matches_housing_profile ON matches(housing_profile_id);
CREATE INDEX IF NOT EXISTS idx_matches_initiated_by ON matches(initiated_by_user_id);
CREATE INDEX IF NOT EXISTS idx_matches_status ON matches(status);
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_id);
CREATE INDEX IF NOT EXISTS idx_notifications_is_read ON notifications(is_read);
CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);

-- Enable Row Level Security
ALTER TABLE matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- RLS Policies for matches
CREATE POLICY "Users can view matches they initiated" ON matches
  FOR SELECT USING (auth.uid() = initiated_by_user_id);

CREATE POLICY "Users can view matches for their properties" ON matches
  FOR SELECT USING (
    property_id IN (
      SELECT id FROM properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can view matches for their housing profile" ON matches
  FOR SELECT USING (
    housing_profile_id IN (
      SELECT id FROM housing_profiles WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Users can create matches for their properties" ON matches
  FOR INSERT WITH CHECK (
    property_id IN (
      SELECT id FROM properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Property owners can update their matches" ON matches
  FOR UPDATE USING (
    property_id IN (
      SELECT id FROM properties WHERE user_id = auth.uid()
    )
  );

CREATE POLICY "Tenants can update matches for their profile" ON matches
  FOR UPDATE USING (
    housing_profile_id IN (
      SELECT id FROM housing_profiles WHERE user_id = auth.uid()
    )
  );

-- RLS Policies for notifications
CREATE POLICY "Users can view their own notifications" ON notifications
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own notifications" ON notifications
  FOR UPDATE USING (auth.uid() = user_id);

CREATE POLICY "System can insert notifications" ON notifications
  FOR INSERT WITH CHECK (TRUE);

-- Trigger for updated_at
CREATE TRIGGER update_matches_updated_at
  BEFORE UPDATE ON matches
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Function to create notifications when a match is created
CREATE OR REPLACE FUNCTION notify_on_match()
RETURNS TRIGGER AS $$
DECLARE
  tenant_user_id UUID;
  property_owner_id UUID;
  property_title TEXT;
  tenant_name TEXT;
  agent_user_id UUID;
BEGIN
  -- Get tenant user ID and name
  SELECT hp.user_id, CONCAT(hp.first_name, ' ', hp.last_name)
  INTO tenant_user_id, tenant_name
  FROM housing_profiles hp
  WHERE hp.id = NEW.housing_profile_id;
  
  -- Get property owner ID and title
  SELECT p.user_id, p.unit_title
  INTO property_owner_id, property_title
  FROM properties p
  WHERE p.id = NEW.property_id;
  
  -- Notify tenant
  INSERT INTO notifications (user_id, title, message, type, related_match_id, related_property_id)
  VALUES (
    tenant_user_id,
    'New Match Request!',
    'A landlord has matched you with property: ' || property_title,
    'match',
    NEW.id,
    NEW.property_id
  );
  
  -- Get preferred agent user ID if exists
  SELECT ap.user_id INTO agent_user_id
  FROM housing_profiles hp
  JOIN agent_profiles ap ON hp.preferred_agent_id = ap.id
  WHERE hp.id = NEW.housing_profile_id;
  
  -- Notify agent if exists
  IF agent_user_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, title, message, type, related_match_id)
    VALUES (
      agent_user_id,
      'Your Client Got Matched!',
      'Your client ' || tenant_name || ' has been matched with property: ' || property_title,
      'match',
      NEW.id
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger for match notifications
DROP TRIGGER IF EXISTS on_match_created ON matches;
CREATE TRIGGER on_match_created
  AFTER INSERT ON matches
  FOR EACH ROW
  EXECUTE FUNCTION notify_on_match();
