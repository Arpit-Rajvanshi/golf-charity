'use client'

import { useState } from 'react'
import { Subscription } from '@/lib/types'
import { formatDate, formatCurrency, SUBSCRIPTION_PRICES } from '@/lib/utils'
import { CreditCard, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react'

interface Props {
  subscription: Subscription | null
}

export default function SubscriptionPanel({ subscription }: Props) {
  const [loading, setLoading] = useState<'monthly' | 'yearly' | null>(null)
  const [error, setError] = useState('')

  const handleSubscribe = async (plan: 'monthly' | 'yearly') => {
    setError('')
    setLoading(plan)
    try {
      const res = await fetch('/api/subscriptions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      })
      const data = await res.json()
      if (data.error) { setError(data.error); return }
      window.location.href = data.data.url
    } catch {
      setError('Failed to start checkout. Try again.')
    } finally {
      setLoading(null)
    }
  }

  if (subscription?.status === 'active') {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-3 bg-emerald-500/10 rounded-xl p-4">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <div>
            <div className="font-semibold text-emerald-300 capitalize">{subscription.plan} Plan</div>
            <div className="text-sm text-gray-400">
              Renews {subscription.renewal_date ? formatDate(subscription.renewal_date) : 'N/A'}
            </div>
          </div>
        </div>
        <div className="text-xs text-gray-500">
          Monthly: {formatCurrency(SUBSCRIPTION_PRICES.monthly)} · Yearly: {formatCurrency(SUBSCRIPTION_PRICES.yearly)}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 text-red-400 rounded-xl p-3 text-sm">
          <AlertTriangle className="w-4 h-4" /> {error}
        </div>
      )}
      <div className="grid sm:grid-cols-2 gap-3">
        <button
          id="subscribe-monthly"
          onClick={() => handleSubscribe('monthly')}
          disabled={!!loading}
          className="glass hover:bg-white/10 border border-white/10 hover:border-emerald-500/50 rounded-xl p-4 text-left transition-all group"
        >
          <div className="text-emerald-400 font-black text-xl mb-1">
            {formatCurrency(SUBSCRIPTION_PRICES.monthly)}
            <span className="text-sm font-normal text-gray-400">/mo</span>
          </div>
          <div className="text-sm font-semibold mb-2">Monthly</div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <CreditCard className="w-3.5 h-3.5" />
            Stripe Secure Checkout
          </div>
          {loading === 'monthly' && <Loader2 className="w-4 h-4 animate-spin text-emerald-400 mt-2" />}
        </button>

        <button
          id="subscribe-yearly"
          onClick={() => handleSubscribe('yearly')}
          disabled={!!loading}
          className="relative glass hover:bg-white/10 border border-emerald-500/30 hover:border-emerald-500 rounded-xl p-4 text-left transition-all"
        >
          <div className="absolute -top-2 right-3 bg-emerald-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
            Save 17%
          </div>
          <div className="text-emerald-400 font-black text-xl mb-1">
            {formatCurrency(SUBSCRIPTION_PRICES.yearly)}
            <span className="text-sm font-normal text-gray-400">/yr</span>
          </div>
          <div className="text-sm font-semibold mb-2">Yearly</div>
          <div className="flex items-center gap-2 text-xs text-gray-400">
            <CreditCard className="w-3.5 h-3.5" />
            Stripe Secure Checkout
          </div>
          {loading === 'yearly' && <Loader2 className="w-4 h-4 animate-spin text-emerald-400 mt-2" />}
        </button>
      </div>
      <p className="text-xs text-gray-500">
        Test card: <code className="text-gray-400">4242 4242 4242 4242</code> · Any future date · Any CVC
      </p>
    </div>
  )
}
