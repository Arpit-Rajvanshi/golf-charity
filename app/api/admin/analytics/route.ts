import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { SUBSCRIPTION_PRICES } from '@/lib/utils'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('user_profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const admin = await createAdminClient()

    const [usersRes, activeSubs, charityUsersRes, drawsRes] = await Promise.all([
      admin.from('user_profiles').select('id', { count: 'exact', head: true }),
      admin.from('subscriptions').select('plan').eq('status', 'active'),
      admin.from('user_profiles').select('charity_percentage').not('charity_id', 'is', null),
      admin.from('draws').select('*').order('created_at', { ascending: false }).limit(5),
    ])

    // Total prize pool from active subscriptions
    const totalPool = ((activeSubs.data ?? []) as { plan: 'monthly' | 'yearly' }[]).reduce(
      (sum, sub) =>
        sum + (sub.plan === 'monthly' ? SUBSCRIPTION_PRICES.monthly : SUBSCRIPTION_PRICES.yearly / 12),
      0
    )

    // Charity contributions estimate
    const totalCharity = ((charityUsersRes.data ?? []) as { charity_percentage: number }[]).reduce(
      (sum, u) => sum + totalPool * (u.charity_percentage / 100),
      0
    )

    return NextResponse.json({
      data: {
        total_users: usersRes.count ?? 0,
        active_subscribers: activeSubs.data?.length ?? 0,
        total_prize_pool: totalPool,
        total_charity_contributions: totalCharity,
        recent_draws: drawsRes.data ?? [],
      },
      error: null,
    })
  } catch (err: unknown) {
    return NextResponse.json({ data: null, error: (err as Error).message }, { status: 500 })
  }
}
