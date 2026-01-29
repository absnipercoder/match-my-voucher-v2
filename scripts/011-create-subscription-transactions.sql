-- MatchMyVoucher Database Schema
-- Script 11: Create Subscription Transactions Table
-- Run this after 010-add-license-expiry-management.sql

-- Create subscription_transactions table to store payment history
CREATE TABLE IF NOT EXISTS subscription_transactions (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES profiles(id) ON DELETE CASCADE,
  agent_profile_id UUID NOT NULL REFERENCES agent_profiles(id) ON DELETE CASCADE,
  
  -- Transaction details
  transaction_type VARCHAR(50) NOT NULL CHECK (transaction_type IN (
    'trial_start',
    'subscription_start', 
    'subscription_renew',
    'subscription_cancel',
    'payment_failed'
  )),
  
  -- Payment information
  amount_cents INTEGER, -- Amount in cents (e.g., 9900 = $99.00)
  currency VARCHAR(3) DEFAULT 'USD',
  
  -- Stripe integration
  stripe_payment_intent_id VARCHAR(255),
  stripe_subscription_id VARCHAR(255),
  stripe_invoice_id VARCHAR(255),
  stripe_customer_id VARCHAR(255),
  
  -- Status tracking
  status VARCHAR(50) NOT NULL DEFAULT 'pending' CHECK (status IN (
    'pending',
    'success',
    'failed',
    'canceled',
    'refunded'
  )),
  
  -- Additional metadata
  metadata JSONB,
  
  -- Period covered by this transaction
  period_start TIMESTAMP WITH TIME ZONE,
  period_end TIMESTAMP WITH TIME ZONE,
  
  -- Timestamps
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_subscription_transactions_user_id 
  ON subscription_transactions(user_id);

CREATE INDEX IF NOT EXISTS idx_subscription_transactions_agent_profile_id 
  ON subscription_transactions(agent_profile_id);

CREATE INDEX IF NOT EXISTS idx_subscription_transactions_stripe_subscription_id 
  ON subscription_transactions(stripe_subscription_id);

CREATE INDEX IF NOT EXISTS idx_subscription_transactions_status 
  ON subscription_transactions(status);

CREATE INDEX IF NOT EXISTS idx_subscription_transactions_created_at 
  ON subscription_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_subscription_transactions_type_status 
  ON subscription_transactions(transaction_type, status);

-- Enable Row Level Security
ALTER TABLE subscription_transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own transactions" ON subscription_transactions
  FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Service role can manage all transactions" ON subscription_transactions
  FOR ALL USING (auth.jwt() ->> 'role' = 'service_role');

-- Trigger for updated_at
CREATE TRIGGER update_subscription_transactions_updated_at
  BEFORE UPDATE ON subscription_transactions
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON TABLE subscription_transactions IS 'Stores transaction history for agent subscription payments';
COMMENT ON COLUMN subscription_transactions.transaction_type IS 'Type of transaction: trial_start, subscription_start, subscription_renew, subscription_cancel, payment_failed';
COMMENT ON COLUMN subscription_transactions.amount_cents IS 'Transaction amount in cents (e.g., 9900 = $99.00)';
COMMENT ON COLUMN subscription_transactions.status IS 'Transaction status: pending, success, failed, canceled, refunded';
COMMENT ON COLUMN subscription_transactions.metadata IS 'Additional transaction metadata in JSON format';
COMMENT ON COLUMN subscription_transactions.period_start IS 'Start of the subscription period covered by this transaction';
COMMENT ON COLUMN subscription_transactions.period_end IS 'End of the subscription period covered by this transaction';
