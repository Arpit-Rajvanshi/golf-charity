import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { getUserScores } from '@/services/scores.service'
import { getUserSubscription } from '@/services/subscriptions.service'
import { getCharities } from '@/services/charities.service'
import { getUserWinnings } from '@/services/winnings.service'
import ScorePanel from '@/components/dashboard/ScorePanel'
import SubscriptionPanel from '@/components/dashboard/SubscriptionPanel'
import CharityPanel from '@/components/dashboard/CharityPanel'
import WinningsPanel from '@/components/dashboard/WinningsPanel'
import { formatDate } from '@/lib/utils'
import { CheckCircle, AlertTriangle, Trophy } from 'lucide-react'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('user_profiles')
    .select('*, charities(name)')
    .eq('id', user.id)
    .single()

  const [scores, subscription, charities, winnings] = await Promise.all([
    getUserScores(user.id).catch(() => []),
    getUserSubscription(user.id).catch(() => null),
    getCharities().catch(() => []),
    getUserWinnings(user.id).catch(() => []),
  ])

  const isActive = profile?.subscription_status === 'active'

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black">My Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">
            Welcome back, {user.email?.split('@')[0]}
          </p>
        </div>

        {isActive ? (
          <div className="inline-flex items-center gap-2 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 px-4 py-2 rounded-xl text-sm font-semibold">
            <CheckCircle className="w-4 h-4" />
            Subscription Active
          </div>
        ) : (
          <div className="inline-flex items-center gap-2 bg-amber-500/10 border border-amber-500/30 text-amber-400 px-4 py-2 rounded-xl text-sm font-semibold">
            <AlertTriangle className="w-4 h-4" />
            No Active Subscription
          </div>
        )}
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[
          { label: 'Scores Stored', value: scores.length, max: '/5' },
          { label: 'Total Wins', value: winnings.length, max: '' },
          {
            label: 'Pending Payouts',
            value: winnings.filter((w) => w.status === 'pending').length,
            max: '',
          },
          {
            label: 'Plan',
            value: subscription?.plan ?? 'None',
            max: '',
          },
        ].map((stat) => (
          <div key={stat.label} className="glass rounded-xl p-4">
            <div className="text-2xl font-black text-emerald-400">
              {stat.value}
              <span className="text-base text-gray-500">{stat.max}</span>
            </div>
            <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
          </div>
        ))}
      </div>

      {!isActive && (
        <div className="glass rounded-2xl p-6 border border-amber-500/20 bg-amber-500/5">
          <div className="flex items-start gap-4">
            <AlertTriangle className="w-6 h-6 text-amber-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-amber-300 mb-1">Subscribe to participate</h3>
              <p className="text-gray-400 text-sm mb-4">
                You need an active subscription to add scores and participate in monthly draws.
              </p>
              <SubscriptionPanel subscription={subscription} />
            </div>
          </div>
        </div>
      )}

      {/* Main grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Scores */}
        <ScorePanel scores={scores} isActive={isActive} />

        {/* Charity */}
        <CharityPanel
          profile={profile}
          charities={charities}
          userId={user.id}
        />
      </div>

      {isActive && (
        <div className="glass rounded-2xl p-6">
          <h2 className="font-bold text-lg mb-1 flex items-center gap-2">
            <Trophy className="w-5 h-5 text-yellow-400" /> Subscription
          </h2>
          <SubscriptionPanel subscription={subscription} />
        </div>
      )}

      {/* Winnings */}
      <WinningsPanel winnings={winnings} userId={user.id} />
    </div>
  )
}
