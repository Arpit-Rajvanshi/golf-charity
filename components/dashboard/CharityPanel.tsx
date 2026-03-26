'use client'

import { useState } from 'react'
import { Heart, CheckCircle, AlertCircle, Loader2 } from 'lucide-react'
import { Charity, UserProfile } from '@/lib/types'

interface Props {
  profile?: (UserProfile & { charities?: { name: string } | null }) | null
  charities: Charity[]
  userId: string
}

export default function CharityPanel({ profile, charities, userId }: Props) {
  const [selectedCharity, setSelectedCharity] = useState(profile?.charity_id ?? '')
  const [percentage, setPercentage] = useState(profile?.charity_percentage ?? 10)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleSave = async () => {
    setLoading(true)
    setMessage(null)
    try {
      const { createClient } = await import('@/lib/supabase/client')
      const supabase = createClient()
      const { error } = await supabase
        .from('user_profiles')
        .update({ charity_id: selectedCharity || null, charity_percentage: percentage })
        .eq('id', userId)

      if (error) {
        setMessage({ type: 'error', text: error.message })
      } else {
        setMessage({ type: 'success', text: 'Charity preference saved!' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Failed to save. Try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass rounded-2xl p-6">
      <h2 className="font-bold text-lg flex items-center gap-2 mb-6">
        <Heart className="w-5 h-5 text-rose-400" />
        My Charity
      </h2>

      {message && (
        <div
          className={`flex items-center gap-2 rounded-xl p-3 text-sm mb-4 ${
            message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
          }`}
        >
          {message.type === 'success' ? <CheckCircle className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          {message.text}
        </div>
      )}

      <div className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-2">Select charity</label>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => setSelectedCharity('')}
              className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all ${
                !selectedCharity
                  ? 'border-white/20 bg-white/10 text-gray-300'
                  : 'border-white/10 bg-white/5 text-gray-500 hover:border-white/20'
              }`}
            >
              None
            </button>
            {charities.map((c) => (
              <button
                key={c.id}
                id={`charity-select-${c.id}`}
                type="button"
                onClick={() => setSelectedCharity(c.id)}
                className={`w-full text-left px-4 py-2.5 rounded-xl border text-sm transition-all ${
                  selectedCharity === c.id
                    ? 'border-rose-500 bg-rose-500/10 text-rose-300'
                    : 'border-white/10 bg-white/5 text-gray-300 hover:border-white/20'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>

        {selectedCharity && (
          <div>
            <label className="block text-sm text-gray-400 mb-2">
              Contribution:{' '}
              <span className="text-rose-400 font-bold">{percentage}%</span>
              {' '}of your subscription
            </label>
            <input
              type="range"
              min={10}
              max={100}
              step={5}
              value={percentage}
              onChange={(e) => setPercentage(parseInt(e.target.value))}
              className="w-full accent-rose-500"
            />
            <div className="flex justify-between text-xs text-gray-600 mt-1">
              <span>10% minimum</span>
              <span>100% max</span>
            </div>
          </div>
        )}

        <button
          id="save-charity-btn"
          onClick={handleSave}
          disabled={loading}
          className="w-full bg-rose-500/20 hover:bg-rose-500/30 border border-rose-500/30 text-rose-300 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Heart className="w-4 h-4" />}
          Save Charity Preference
        </button>
      </div>
    </div>
  )
}
