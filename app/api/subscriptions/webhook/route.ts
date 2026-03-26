import { NextRequest, NextResponse } from 'next/server'
import { stripe, STRIPE_WEBHOOK_SECRET } from '@/lib/stripe'
import { activateSubscription, handleSubscriptionUpdated } from '@/services/subscriptions.service'
import Stripe from 'stripe'
import { SubscriptionPlan } from '@/lib/types'

export async function POST(req: NextRequest) {
  const body = await req.text()
  const sig = req.headers.get('stripe-signature')!

  let event: Stripe.Event

  try {
    event = stripe.webhooks.constructEvent(body, sig, STRIPE_WEBHOOK_SECRET)
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Webhook error'
    console.error('Webhook signature verification failed:', message)
    return NextResponse.json({ error: `Webhook Error: ${message}` }, { status: 400 })
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session
        const userId = session.metadata?.userId
        const plan = session.metadata?.plan as SubscriptionPlan

        if (!userId || !plan) break

        // Retrieve the subscription from Stripe
        const stripeSub = (await stripe.subscriptions.retrieve(
          session.subscription as string
        )) as any

        // Stripe API '2026-03-25.dahlia' moves current_period_end to the items
        const rawPeriodEnd = stripeSub.current_period_end || stripeSub.items?.data?.[0]?.current_period_end;
        
        if (!rawPeriodEnd) {
           throw new Error('Could not find period end in subscription object!');
        }

        const renewalDate = new Date(rawPeriodEnd * 1000)

        await activateSubscription(
          userId,
          stripeSub.id,
          session.customer as string,
          plan,
          renewalDate
        )
        break
      }

      case 'customer.subscription.updated': {
        const stripeSub = event.data.object as Stripe.Subscription
        await handleSubscriptionUpdated(stripeSub.id, stripeSub.status)
        break
      }

      case 'customer.subscription.deleted': {
        const stripeSub = event.data.object as Stripe.Subscription
        await handleSubscriptionUpdated(stripeSub.id, 'cancelled')
        break
      }

      default:
        // Unhandled event type — ignore
        break
    }

    return NextResponse.json({ received: true })
  } catch (err: any) {
    const message = err?.stack || err?.message || 'Handler error'
    console.error('Webhook handler error:', message)
    
    // Attempting to see what stripeSub actually evaluated to since it caused RangeError
    let stripeSubDump = 'not accessible'
    try {
      // we can't easily access local vars from catch, so just log them globally if possible
    } catch {}

    return NextResponse.json({ error: message, trace: err?.stack }, { status: 500 })
  }
}
