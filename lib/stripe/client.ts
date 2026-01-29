import Stripe from "stripe"

// Initialize Stripe with secret key
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2025-12-15.clover",
  typescript: true,
})

// Stripe price ID for agent subscription ($99/month)
export const AGENT_SUBSCRIPTION_PRICE_ID = process.env.STRIPE_AGENT_SUBSCRIPTION_PRICE_ID!

// Helper to get or create a Stripe customer
export async function getOrCreateStripeCustomer(userId: string, email: string): Promise<string> {
  // Check if customer already exists with this userId in metadata
  const customers = await stripe.customers.list({
    email,
    limit: 1,
  })

  if (customers.data.length > 0) {
    return customers.data[0].id
  }

  // Create new customer
  const customer = await stripe.customers.create({
    email,
    metadata: {
      user_id: userId,
    },
  })

  return customer.id
}
