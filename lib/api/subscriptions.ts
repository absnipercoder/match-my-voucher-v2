"use server"

import { getUser } from "@/lib/api/auth"
import { getSupabaseServerClient } from "@/lib/supabase/server"
import { stripe, AGENT_SUBSCRIPTION_PRICE_ID, getOrCreateStripeCustomer } from "@/lib/stripe/client"
import type Stripe from "stripe"

/**
 * Create a Stripe Checkout session for agent subscription
 * Returns the checkout URL to redirect the user
 */
export async function createCheckoutSession(): Promise<{ url: string | null; error?: string }> {
  try {
    const user = await getUser()
    if (!user || !user.email) {
      return { url: null, error: "User not authenticated" }
    }

    const supabase = await getSupabaseServerClient()

    // Get agent profile to verify user is an agent
    const { data: agentProfile, error: profileError } = await supabase
      .from("agent_profiles")
      .select("id, is_subscribed, is_trial")
      .eq("user_id", user.id)
      .single()

    if (profileError || !agentProfile) {
      return { url: null, error: "Agent profile not found" }
    }

    // Check if already subscribed
    if (agentProfile.is_subscribed && !agentProfile.is_trial) {
      return { url: null, error: "Already subscribed" }
    }

    // Get or create Stripe customer
    const customerId = await getOrCreateStripeCustomer(user.id, user.email)

    // Create checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      mode: "subscription",
      payment_method_types: ["card"],
      line_items: [
        {
          price: AGENT_SUBSCRIPTION_PRICE_ID,
          quantity: 1,
        },
      ],
      success_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/agent-profile?success=true`,
      cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/dashboard/agent-profile?canceled=true`,
      metadata: {
        user_id: user.id,
        agent_profile_id: agentProfile.id,
      },
    })

    return { url: session.url }
  } catch (error: any) {
    console.error("Error creating checkout session:", error)
    return { url: null, error: error.message || "Failed to create checkout session" }
  }
}

/**
 * Cancel the agent's subscription
 */
export async function cancelSubscription(): Promise<{ success: boolean; error?: string }> {
  try {
    const user = await getUser()
    if (!user || !user.email) {
      return { success: false, error: "User not authenticated" }
    }

    // Get customer from Stripe
    const customers = await stripe.customers.list({
      email: user.email,
      limit: 1,
    })

    if (customers.data.length === 0) {
      return { success: false, error: "No subscription found" }
    }

    const customer = customers.data[0]

    // Get active subscriptions
    const subscriptions = await stripe.subscriptions.list({
      customer: customer.id,
      status: "active",
      limit: 1,
    })

    if (subscriptions.data.length === 0) {
      return { success: false, error: "No active subscription found" }
    }

    // Cancel subscription at period end
    await stripe.subscriptions.update(subscriptions.data[0].id, {
      cancel_at_period_end: true,
    })

    return { success: true }
  } catch (error: any) {
    console.error("Error canceling subscription:", error)
    return { success: false, error: error.message || "Failed to cancel subscription" }
  }
}

/**
 * Handle Stripe webhook events
 * This function should be called from the webhook API route
 */
export async function handleStripeWebhook(event: Stripe.Event): Promise<void> {
  const supabase = await getSupabaseServerClient()

  switch (event.type) {
    case "checkout.session.completed": {
      const session = event.data.object as Stripe.Checkout.Session
      const userId = session.metadata?.user_id
      const agentProfileId = session.metadata?.agent_profile_id
      const subscriptionId = session.subscription as string

      if (userId && agentProfileId) {
        // Calculate subscription period (30 days from now)
        const periodStart = new Date()
        const periodEnd = new Date(periodStart.getTime() + 30 * 24 * 60 * 60 * 1000)

        // Update agent profile: end trial, activate subscription
        await supabase
          .from("agent_profiles")
          .update({
            is_subscribed: true,
            is_trial: false,
            subscription_start_date: periodStart.toISOString(),
            subscription_current_period_end: periodEnd.toISOString(),
            payment_method: "stripe",
            stripe_customer_id: session.customer as string,
            stripe_subscription_id: subscriptionId,
            stripe_subscription_status: "active",
            is_active: true,
            inactivation_reason: null,
          })
          .eq("id", agentProfileId)

        // Store transaction record
        await supabase.from("subscription_transactions").insert({
          user_id: userId,
          agent_profile_id: agentProfileId,
          transaction_type: "subscription_start",
          amount_cents: session.amount_total || 9900,
          currency: session.currency?.toUpperCase() || "USD",
          stripe_payment_intent_id: session.payment_intent as string,
          stripe_subscription_id: subscriptionId,
          stripe_customer_id: session.customer as string,
          status: "success",
          period_start: periodStart.toISOString(),
          period_end: periodEnd.toISOString(),
          metadata: {
            session_id: session.id,
            payment_status: session.payment_status,
          },
        })

        console.log(`✅ Subscription activated for agent ${agentProfileId}`)
      }
      break
    }

    case "invoice.payment_succeeded": {
      const invoice = event.data.object as Stripe.Invoice
      // Stripe webhooks include these fields but they're not in the strict type
      const subscriptionId = (invoice as any).subscription as string | undefined
      const customerId = (invoice as any).customer as string | undefined

      if (subscriptionId) {
        // Find agent profile by subscription ID
        const { data: agentProfile } = await supabase
          .from("agent_profiles")
          .select("id, user_id")
          .eq("stripe_subscription_id", subscriptionId)
          .single()

        if (agentProfile) {
          // Get subscription details to update period
          const subscription = await stripe.subscriptions.retrieve(subscriptionId)
          const periodEnd = new Date((subscription as any).current_period_end * 1000)

          // Update subscription period
          await supabase
            .from("agent_profiles")
            .update({
              subscription_current_period_end: periodEnd.toISOString(),
              stripe_subscription_status: subscription.status,
            })
            .eq("id", agentProfile.id)

          // Store transaction record
          await supabase.from("subscription_transactions").insert({
            user_id: agentProfile.user_id,
            agent_profile_id: agentProfile.id,
            transaction_type: "subscription_renew",
            amount_cents: invoice.amount_paid,
            currency: invoice.currency?.toUpperCase() || "USD",
            stripe_payment_intent_id: (invoice as any).payment_intent as string | undefined,
            stripe_subscription_id: subscriptionId,
            stripe_invoice_id: invoice.id,
            stripe_customer_id: customerId,
            status: "success",
            period_start: new Date((subscription as any).current_period_start * 1000).toISOString(),
            period_end: periodEnd.toISOString(),
            metadata: {
              invoice_id: invoice.id,
              billing_reason: invoice.billing_reason,
            },
          })

          console.log(`✅ Subscription renewed for agent ${agentProfile.id}`)
        }
      }
      break
    }

    case "customer.subscription.deleted": {
      const subscription = event.data.object as Stripe.Subscription
      const customerId = subscription.customer as string
      const subscriptionId = subscription.id

      // Find agent by subscription ID
      const { data: agentProfile } = await supabase
        .from("agent_profiles")
        .select("id, user_id")
        .eq("stripe_subscription_id", subscriptionId)
        .single()

      if (agentProfile) {
        // Deactivate agent profile
        await supabase
          .from("agent_profiles")
          .update({
            is_subscribed: false,
            is_active: false,
            inactivation_reason: "Subscription canceled",
            stripe_subscription_status: "canceled",
          })
          .eq("id", agentProfile.id)

        // Store transaction record
        await supabase.from("subscription_transactions").insert({
          user_id: agentProfile.user_id,
          agent_profile_id: agentProfile.id,
          transaction_type: "subscription_cancel",
          amount_cents: 0,
          currency: "USD",
          stripe_subscription_id: subscriptionId,
          stripe_customer_id: customerId,
          status: "success",
          metadata: {
            cancel_reason: subscription.cancellation_details?.reason,
            canceled_at: subscription.canceled_at ? new Date(subscription.canceled_at * 1000).toISOString() : null,
          },
        })

        console.log(`❌ Subscription canceled for agent ${agentProfile.id}`)
      }
      break
    }

    case "invoice.payment_failed": {
      const invoice = event.data.object as Stripe.Invoice
      // Stripe webhooks include these fields but they're not in the strict type
      const subscriptionId = (invoice as any).subscription as string | undefined
      const customerId = (invoice as any).customer as string | undefined

      if (subscriptionId) {
        // Find agent profile by subscription ID
        const { data: agentProfile } = await supabase
          .from("agent_profiles")
          .select("id, user_id")
          .eq("stripe_subscription_id", subscriptionId)
          .single()

        if (agentProfile) {
          // Update subscription status
          await supabase
            .from("agent_profiles")
            .update({
              stripe_subscription_status: "past_due",
            })
            .eq("id", agentProfile.id)

          // Store failed transaction record
          await supabase.from("subscription_transactions").insert({
            user_id: agentProfile.user_id,
            agent_profile_id: agentProfile.id,
            transaction_type: "payment_failed",
            amount_cents: invoice.amount_due,
            currency: invoice.currency?.toUpperCase() || "USD",
            stripe_subscription_id: subscriptionId,
            stripe_invoice_id: invoice.id,
            stripe_customer_id: customerId,
            status: "failed",
            metadata: {
              invoice_id: invoice.id,
              attempt_count: invoice.attempt_count,
              next_payment_attempt: invoice.next_payment_attempt,
            },
          })

          console.log(`⚠️ Payment failed for agent ${agentProfile.id}`)
        }
      }
      break
    }

    default:
      console.log(`Unhandled event type: ${event.type}`)
  }
}

