'use client'

import { useState } from 'react'
import { Trophy, Upload, CheckCircle, Clock, AlertCircle, Loader2 } from 'lucide-react'
import { Winning } from '@/lib/types'
import { formatCurrency, formatDate } from '@/lib/utils'

interface Props {
  winnings: (Winning & { draws?: { month: string } })[]
  userId: string
}

const MATCH_LABELS: Record<number, { label: string; color: string }> = {
  5: { label: '🏆 Jackpot (5 match)', color: 'text-yellow-400' },
  4: { label: '🥈 Tier 2 (4 match)', color: 'text-gray-300' },
  3: { label: '🥉 Tier 3 (3 match)', color: 'text-amber-600' },
}

export default function WinningsPanel({ winnings, userId }: Props) {
  const [proofData, setProofData] = useState<{
    winningId: string
    imageUrl: string
  }>({ winningId: '', imageUrl: '' })
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const res = await fetch('/api/proofs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(proofData),
      })
      const data = await res.json()

      if (!res.ok || data.error) {
        setMessage({ type: 'error', text: data.error || 'Failed to submit proof' })
      } else {
        setMessage({ type: 'success', text: 'Proof submitted! Admin will review shortly.' })
        setProofData({ winningId: '', imageUrl: '' })
      }
    } catch {
      setMessage({ type: 'error', text: 'Network error. Try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass rounded-2xl p-6">
      <h2 className="font-bold text-lg flex items-center gap-2 mb-6">
        <Trophy className="w-5 h-5 text-yellow-400" />
        My Winnings
      </h2>

      {winnings.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-sm">
          No winnings yet. Participate in the monthly draw to win!
        </div>
      ) : (
        <div className="space-y-3 mb-6">
          {winnings.map((w) => {
            const matchInfo = MATCH_LABELS[w.match_type] ?? { label: '', color: '' }
            return (
              <div key={w.id} className="bg-white/5 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div>
                  <div className={`font-semibold text-sm ${matchInfo.color}`}>{matchInfo.label}</div>
                  <div className="text-emerald-400 font-black text-xl">{formatCurrency(w.amount)}</div>
                  {(w as any).draws?.month && (
                    <div className="text-xs text-gray-500 mt-0.5">Draw: {(w as any).draws.month}</div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {w.status === 'paid' ? (
                    <span className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold">
                      <CheckCircle className="w-3.5 h-3.5" /> Paid
                    </span>
                  ) : (
                    <span className="flex items-center gap-1.5 text-amber-400 text-xs font-semibold">
                      <Clock className="w-3.5 h-3.5" /> Pending
                    </span>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Proof Upload Section */}
      {winnings.some((w) => w.status === 'pending') && (
        <div className="border-t border-white/10 pt-6">
          <h3 className="font-semibold text-sm mb-4 flex items-center gap-2 text-gray-300">
            <Upload className="w-4 h-4" /> Submit Proof of Identity
          </h3>

          {message && (
            <div
              className={`flex items-center gap-2 rounded-xl p-3 text-sm mb-4 ${
                message.type === 'success' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'
              }`}
            >
              {message.type === 'success' ? (
                <CheckCircle className="w-4 h-4 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 flex-shrink-0" />
              )}
              {message.text}
            </div>
          )}

          <form onSubmit={handleProofSubmit} className="space-y-3">
            <select
              id="proof-winning-select"
              value={proofData.winningId}
              onChange={(e) => setProofData((d) => ({ ...d, winningId: e.target.value }))}
              required
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="">Select a winning to claim</option>
              {winnings
                .filter((w) => w.status === 'pending')
                .map((w) => (
                  <option key={w.id} value={w.id}>
                    {MATCH_LABELS[w.match_type]?.label} — {formatCurrency(w.amount)}
                  </option>
                ))}
            </select>

            <input
              id="proof-image-url"
              type="url"
              value={proofData.imageUrl}
              onChange={(e) => setProofData((d) => ({ ...d, imageUrl: e.target.value }))}
              required
              placeholder="Image URL (upload to imgur.com or similar)"
              className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />

            <button
              type="submit"
              id="submit-proof-btn"
              disabled={loading}
              className="w-full bg-yellow-500/20 hover:bg-yellow-500/30 border border-yellow-500/30 text-yellow-300 py-2.5 rounded-xl font-semibold text-sm transition-all flex items-center justify-center gap-2"
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              Submit Proof
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
