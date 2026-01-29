-- MatchMyVoucher Database Schema
-- Script 6: Helpful Views for API queries
-- Run this after 005-create-matches.sql

-- View for tenant directory (public visible housing profiles)
CREATE OR REPLACE VIEW tenant_directory AS
SELECT 
  hp.id,
  hp.first_name,
  LEFT(hp.last_name, 1) || '.' as last_initial,
  CONCAT(hp.first_name, ' ', LEFT(hp.last_name, 1), '.') as display_name,
  b.name as borough,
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
LEFT JOIN boroughs b ON b.id = hp.borough_id
LEFT JOIN voucher_types vt ON vt.id = hp.voucher_type_id
LEFT JOIN agent_profiles ap ON ap.id = hp.preferred_agent_id
WHERE hp.is_visible = TRUE;

-- View for agent directory (active agents)
CREATE OR REPLACE VIEW agent_directory AS
SELECT 
  ap.id,
  ap.agent_id,
  CONCAT(ap.first_name, ' ', ap.last_name) as name,
  ap.first_name,
  ap.last_name,
  ap.bio,
  b.name as service_area_borough,
  c.name as service_area_city,
  s.name as service_area_state,
  ap.service_area_zipcode,
  ap.broker_company,
  ARRAY(
    SELECT l.name 
    FROM agent_languages al
    JOIN languages l ON l.id = al.language_id
    WHERE al.agent_profile_id = ap.id
  ) as languages,
  ap.is_active,
  ap.created_at
FROM agent_profiles ap
LEFT JOIN boroughs b ON b.id = ap.service_area_borough_id
LEFT JOIN cities c ON c.id = ap.service_area_city_id
LEFT JOIN states s ON s.id = ap.service_area_state_id
WHERE ap.is_active = TRUE AND ap.is_subscribed = TRUE;

-- View for property listings (active properties)
CREATE OR REPLACE VIEW property_listings AS
SELECT 
  p.id,
  p.unit_title,
  p.owner_name,
  b.name as borough,
  p.bedrooms,
  p.approximate_rent,
  p.available_date,
  p.minimum_lease_term,
  p.utilities_description,
  p.has_agent_assigned,
  ap.agent_id as assigned_agent_id,
  CONCAT(ap.first_name, ' ', ap.last_name) as assigned_agent_name,
  p.is_self_representative,
  p.user_id,
  p.created_at,
  (
    SELECT pi.image_url 
    FROM property_images pi 
    WHERE pi.property_id = p.id AND pi.is_primary = TRUE 
    LIMIT 1
  ) as primary_image_url
FROM properties p
LEFT JOIN boroughs b ON b.id = p.borough_id
LEFT JOIN agent_profiles ap ON ap.id = p.assigned_agent_id
WHERE p.is_active = TRUE AND p.is_matched = FALSE;

-- View for user matches (all matches for a user)
CREATE OR REPLACE VIEW user_matches AS
SELECT 
  m.id,
  m.status,
  m.landlord_message,
  m.tenant_response,
  m.created_at,
  m.updated_at,
  
  -- Property info
  p.id as property_id,
  p.unit_title as property_title,
  pb.name as property_borough,
  p.bedrooms as property_bedrooms,
  p.approximate_rent,
  p.user_id as landlord_user_id,
  
  -- Tenant info
  hp.id as housing_profile_id,
  hp.user_id as tenant_user_id,
  CONCAT(hp.first_name, ' ', LEFT(hp.last_name, 1), '.') as tenant_name,
  hpb.name as tenant_borough,
  hp.bedrooms as tenant_bedrooms,
  vt.name as tenant_voucher_type,
  
  -- Agent info
  ap.agent_id as preferred_agent_id,
  CONCAT(ap.first_name, ' ', ap.last_name) as preferred_agent_name,
  ap.user_id as agent_user_id,
  
  -- Who initiated
  m.initiated_by_user_id
FROM matches m
JOIN properties p ON p.id = m.property_id
JOIN housing_profiles hp ON hp.id = m.housing_profile_id
LEFT JOIN boroughs pb ON pb.id = p.borough_id
LEFT JOIN boroughs hpb ON hpb.id = hp.borough_id
LEFT JOIN voucher_types vt ON vt.id = hp.voucher_type_id
LEFT JOIN agent_profiles ap ON ap.id = hp.preferred_agent_id;
