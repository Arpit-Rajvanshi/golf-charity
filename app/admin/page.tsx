import { createAdminClient } from '@/lib/supabase/server'
import { SUBSCRIPTION_PRICES, formatCurrency } from '@/lib/utils'
import { Users, CreditCard, Trophy, Heart, TrendingUp } from 'lucide-react'

export default async function AdminOverviewPage() {
  const supabase = await createAdminClient()

  const [usersRes, activeSubs, drawsRes, winnersRes] = await Promise.all([
    supabase.from('user_profiles').select('id', { count: 'exact', head: true }),
    supabase.from('subscriptions').select('plan').eq('status', 'active'),
    supabase.from('draws').select('*').order('created_at', { ascending: false }).limit(5),
    supabase.from('winnings').select('amount, status'),
  ])

  const totalPool = ((activeSubs.data ?? []) as { plan: string }[]).reduce(
    (s, sub) => s + (sub.plan === 'monthly' ? SUBSCRIPTION_PRICES.monthly : SUBSCRIPTION_PRICES.yearly / 12),
    0
  )

  const totalPaid = ((winnersRes.data ?? []) as { amount: number; status: string }[])
    .filter((w) => w.status === 'paid')
    .reduce((s, w) => s + w.amount, 0)

  const stats = [
    { label: 'Total Users', value: usersRes.count ?? 0, icon: Users, color: 'emerald' },
    { label: 'Active Subscribers', value: activeSubs.data?.length ?? 0, icon: CreditCard, color: 'blue' },
    { label: 'Monthly Prize Pool', value: formatCurrency(totalPool), icon: Trophy, color: 'yellow' },
    { label: 'Total Paid Out', value: formatCurrency(totalPaid), icon: Heart, color: 'rose' },
  ]

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-black">Admin Overview</h1>
        <p className="text-gray-400 text-sm mt-1">Platform analytics at a glance</p>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.label} className="glass rounded-2xl p-6">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-4 ${
              stat.color === 'emerald' ? 'bg-emerald-500/10' :
              stat.color === 'blue' ? 'bg-blue-500/10' :
              stat.color === 'yellow' ? 'bg-yellow-500/10' : 'bg-rose-500/10'
            }`}>
              <stat.icon className={`w-5 h-5 ${
                stat.color === 'emerald' ? 'text-emerald-400' :
                stat.color === 'blue' ? 'text-blue-400' :
                stat.color === 'yellow' ? 'text-yellow-400' : 'text-rose-400'
              }`} />
            </div>
            <div className="text-2xl font-black">{stat.value}</div>
            <div className="text-sm text-gray-400 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Draws */}
      <div className="glass rounded-2xl p-6">
        <h2 className="font-bold text-lg mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          Recent Draws
        </h2>
        {(drawsRes.data ?? []).length === 0 ? (
          <p className="text-gray-500 text-sm">No draws yet.</p>
        ) : (
          <div className="space-y-3">
            {(drawsRes.data as any[]).map((draw) => (
              <div key={draw.id} className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3">
                <div>
                  <div className="font-semibold text-sm">{draw.month}</div>
                  <div className="text-xs text-gray-400">
                    Numbers: {draw.numbers.join(' · ')}
                  </div>
                </div>
                <span className={`text-xs font-semibold px-3 py-1 rounded-full ${
                  draw.status === 'published' ? 'bg-emerald-500/20 text-emerald-400' :
                  draw.status === 'running' ? 'bg-blue-500/20 text-blue-400' :
                  'bg-gray-500/20 text-gray-400'
                }`}>
                  {draw.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
