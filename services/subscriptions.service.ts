import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { Subscription, SubscriptionPlan } from '@/lib/types'
import { stripe, STRIPE_PRICE_IDS } from '@/lib/stripe'

import { SupabaseClient } from '@supabase/supabase-js'

export async function getUserSubscription(userId: string, adminSupabase?: SupabaseClient): Promise<Subscription | null> {
  const supabase = adminSupabase ?? (await createClient())
  const { data, error } = await supabase
    .from('subscriptions')
    .select('*')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(1)
    .single()

  if (error) return null
  return data as Subscription
}

export async function createCheckoutSession(
  userId: string,
  email: string,
  plan: SubscriptionPlan,
  baseUrl: string
): Promise<string> {
  const priceId = STRIPE_PRICE_IDS[plan]

  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    customer_email: email,
    line_items: [{ price: priceId, quantity: 1 }],
    success_url: `${baseUrl}/subscription/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${baseUrl}/subscription/cancel`,
    metadata: { userId, plan },
  })

  return session.url!
}

export async function activateSubscription(
  userId: string,
  stripeSubscriptionId: string,
  stripeCustomerId: string,
  plan: SubscriptionPlan,
  renewalDate: Date
): Promise<void> {
  const supabase = await createAdminClient()

  // 1. Ensure user profile exists to prevent foreign key errors
  const { data: profile } = await supabase.from('user_profiles').select('id').eq('id', userId).single()
  
  if (!profile) {
    const { data: authData } = await supabase.auth.admin.getUserById(userId)
    if (authData.user) {
      await supabase.from('user_profiles').insert({
        id: userId,
        email: authData.user.email ?? 'unknown@example.com',
        role: 'user',
        subscription_status: 'active',
      })
    }
  } else {
    const { error: profileErr } = await supabase
      .from('user_profiles')
      .update({ subscription_status: 'active' })
      .eq('id', userId)
    if (profileErr) throw new Error(profileErr.message)
  }

  // 2. Insert or update the subscription
  const existing = await getUserSubscription(userId, supabase)
  const subData = {
    user_id: userId,
    plan,
    status: 'active',
    stripe_subscription_id: stripeSubscriptionId,
    stripe_customer_id: stripeCustomerId,
    renewal_date: renewalDate.toISOString(),
  }

  if (existing) {
    const { error } = await supabase.from('subscriptions').update(subData).eq('id', existing.id)
    if (error) throw new Error(error.message)
  } else {
    const { error } = await supabase.from('subscriptions').insert(subData)
    if (error) throw new Error(error.message)
  }
}

export async function cancelSubscription(userId: string): Promise<void> {
  const supabase = await createAdminClient()

  const sub = await getUserSubscription(userId)
  if (sub?.stripe_subscription_id) {
    await stripe.subscriptions.cancel(sub.stripe_subscription_id)
  }

  await supabase
    .from('subscriptions')
    .update({ status: 'cancelled' })
    .eq('user_id', userId)

  await supabase
    .from('user_profiles')
    .update({ subscription_status: 'cancelled' })
    .eq('id', userId)
}

export async function handleSubscriptionUpdated(
  stripeSubscriptionId: string,
  status: string
): Promise<void> {
  const supabase = await createAdminClient()

  const subStatus = status === 'active' ? 'active' : status === 'past_due' ? 'past_due' : 'cancelled'

  const { data: sub } = await supabase
    .from('subscriptions')
    .update({ status: subStatus })
    .eq('stripe_subscription_id', stripeSubscriptionId)
    .select('user_id')
    .single()

  if (sub) {
    await supabase
      .from('user_profiles')
      .update({ subscription_status: subStatus })
      .eq('id', sub.user_id)
  }
}
