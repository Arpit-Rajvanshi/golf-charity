'use client'

import { useState } from 'react'
import { Score } from '@/lib/types'
import { formatDate } from '@/lib/utils'
import { TrendingUp, Plus, AlertCircle, CheckCircle } from 'lucide-react'

interface Props {
  scores: Score[]
  isActive: boolean
}

export default function ScorePanel({ scores: initialScores, isActive }: Props) {
  const [scores, setScores] = useState(initialScores)
  const [score, setScore] = useState('')
  const [date, setDate] = useState(new Date().toISOString().split('T')[0])
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  const handleAddScore = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage(null)

    try {
      const res = await fetch('/api/scores', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ score: parseInt(score), date }),
      })
      const data = await res.json()

      if (!res.ok || data.error) {
        setMessage({ type: 'error', text: data.error || 'Failed to add score' })
        return
      }

      // Refresh scores
      const scoresRes = await fetch('/api/scores')
      const scoresData = await scoresRes.json()
      setScores(scoresData.data ?? [])
      setScore('')
      setMessage({ type: 'success', text: 'Score added! Oldest removed if you had 5.' })
    } catch {
      setMessage({ type: 'error', text: 'Network error. Try again.' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="glass rounded-2xl p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="font-bold text-lg flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-emerald-400" />
          My Scores
        </h2>
        <span className="text-sm text-gray-400 glass px-3 py-1 rounded-lg">
          {scores.length}/5 stored
        </span>
      </div>

      {/* Add Score Form */}
      {isActive ? (
        <form onSubmit={handleAddScore} className="mb-6 space-y-3">
          <div className="flex gap-3">
            <div className="flex-1">
              <input
                id="score-input"
                type="number"
                min={1}
                max={45}
                value={score}
                onChange={(e) => setScore(e.target.value)}
                required
                placeholder="Score (1–45)"
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              />
            </div>
            <div className="flex-1">
              <input
                id="score-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent text-sm"
              />
            </div>
            <button
              type="submit"
              id="add-score-btn"
              disabled={loading}
              className="bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-white px-4 py-2.5 rounded-xl font-semibold transition-all flex items-center gap-1.5 text-sm"
            >
              <Plus className="w-4 h-4" />
              {loading ? '...' : 'Add'}
            </button>
          </div>

          {message && (
            <div
              className={`flex items-center gap-2 rounded-xl p-3 text-sm ${
                message.type === 'success'
                  ? 'bg-emerald-500/10 text-emerald-400'
                  : 'bg-red-500/10 text-red-400'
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
        </form>
      ) : (
        <div className="mb-6 bg-white/5 rounded-xl p-4 text-sm text-gray-400 flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          Subscribe to add scores
        </div>
      )}

      {/* Score History */}
      {scores.length === 0 ? (
        <div className="text-center py-8 text-gray-500 text-sm">
          No scores yet. Add your first Stableford score!
        </div>
      ) : (
        <div className="space-y-2">
          {scores.map((s, i) => (
            <div
              key={s.id}
              className="flex items-center justify-between bg-white/5 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center">
                  <span className="text-emerald-400 text-xs font-bold">#{i + 1}</span>
                </div>
                <span className="font-bold text-white text-xl">{s.score}</span>
                <span className="text-gray-500 text-xs">pts</span>
              </div>
              <span className="text-gray-400 text-sm">{formatDate(s.date)}</span>
            </div>
          ))}
        </div>
      )}

      <p className="text-xs text-gray-600 mt-4">
        Only last 5 scores kept. Adding a 6th removes the oldest automatically.
      </p>
    </div>
  )
}
