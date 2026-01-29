-- MatchMyVoucher Database Schema
-- Script 12: Add Subscription Period Tracking
-- Run this after 011-create-subscription-transactions.sql

-- Add subscription period and Stripe tracking columns to agent_profiles
ALTER TABLE agent_profiles
  ADD COLUMN IF NOT EXISTS subscription_current_period_end TIMESTAMP WITH TIME ZONE,
  ADD COLUMN IF NOT EXISTS stripe_customer_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS stripe_subscription_id VARCHAR(255),
  ADD COLUMN IF NOT EXISTS stripe_subscription_status VARCHAR(50);

-- Create indexes for Stripe lookups
CREATE INDEX IF NOT EXISTS idx_agent_profiles_stripe_customer_id 
  ON agent_profiles(stripe_customer_id) 
  WHERE stripe_customer_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_agent_profiles_stripe_subscription_id 
  ON agent_profiles(stripe_subscription_id) 
  WHERE stripe_subscription_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_agent_profiles_subscription_period_end 
  ON agent_profiles(subscription_current_period_end) 
  WHERE subscription_current_period_end IS NOT NULL;

-- Add comments for documentation
COMMENT ON COLUMN agent_profiles.subscription_current_period_end IS 'End date of current subscription billing period (used for both trial and paid subscriptions)';
COMMENT ON COLUMN agent_profiles.stripe_customer_id IS 'Stripe customer ID for this agent';
COMMENT ON COLUMN agent_profiles.stripe_subscription_id IS 'Active Stripe subscription ID';
COMMENT ON COLUMN agent_profiles.stripe_subscription_status IS 'Stripe subscription status (active, past_due, canceled, etc.)';

-- Update existing trial subscriptions to use subscription_current_period_end
UPDATE agent_profiles
SET subscription_current_period_end = trial_ends_date
WHERE trial_ends_date IS NOT NULL
  AND subscription_current_period_end IS NULL;

-- Create function to check if subscription is currently active
CREATE OR REPLACE FUNCTION is_subscription_active(agent agent_profiles)
RETURNS BOOLEAN AS $$
BEGIN
  -- Check if subscription exists and period hasn't ended
  IF agent.subscription_current_period_end IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Subscription is active if period end is in the future
  RETURN agent.subscription_current_period_end >= NOW();
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Create function to automatically check and update agent status based on subscription expiry
CREATE OR REPLACE FUNCTION check_agent_subscription_expiry()
RETURNS TRIGGER AS $$
BEGIN
  -- Check if subscription has expired
  IF NEW.subscription_current_period_end IS NOT NULL 
     AND NEW.subscription_current_period_end < NOW() THEN
    -- Subscription expired - force agent to inactive if trying to activate
    IF NEW.is_active = TRUE AND (OLD.is_active IS NULL OR OLD.is_active = FALSE) THEN
      NEW.is_active := FALSE;
      NEW.inactivation_reason := 'Subscription expired';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to check subscription expiry on update
DROP TRIGGER IF EXISTS trigger_check_subscription_expiry ON agent_profiles;
CREATE TRIGGER trigger_check_subscription_expiry
  BEFORE UPDATE ON agent_profiles
  FOR EACH ROW
  EXECUTE FUNCTION check_agent_subscription_expiry();

-- One-time update: Mark expired subscriptions as inactive
UPDATE agent_profiles
SET 
  is_active = FALSE,
  inactivation_reason = COALESCE(
    inactivation_reason,
    CASE 
      WHEN subscription_current_period_end < NOW() THEN 'Subscription expired'
      ELSE inactivation_reason
    END
  )
WHERE 
  is_active = TRUE 
  AND subscription_current_period_end IS NOT NULL
  AND subscription_current_period_end < NOW();
