'use client'

import { useState, useEffect } from 'react'
import { Draw } from '@/lib/types'
import { Gift, Play, CheckCircle, Plus, Loader2, AlertCircle } from 'lucide-react'

export default function AdminDrawsPage() {
  const [draws, setDraws] = useState<Draw[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchDraws()
  }, [])

  const fetchDraws = async () => {
    try {
      const res = await fetch('/api/draws')
      const data = await res.json()
      setDraws(data.data ?? [])
    } catch {
      setError('Failed to fetch draws')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateDraw = async () => {
    setActionLoading('create')
    try {
      const res = await fetch('/api/draws', { method: 'POST' })
      if (!res.ok) throw new Error()
      fetchDraws()
    } catch {
      setError('Failed to create draw')
    } finally {
      setActionLoading(null)
    }
  }

  const handleRunDraw = async (id: string) => {
    setActionLoading(`run-${id}`)
    try {
      const res = await fetch(`/api/draws/${id}/run`, { method: 'POST' })
      if (!res.ok) throw new Error()
      fetchDraws()
    } catch {
      setError('Failed to run draw')
    } finally {
      setActionLoading(null)
    }
  }

  const handlePublishDraw = async (id: string) => {
    setActionLoading(`pub-${id}`)
    try {
      const res = await fetch(`/api/draws/${id}/publish`, { method: 'POST' })
      if (!res.ok) throw new Error()
      fetchDraws()
    } catch {
      setError('Failed to publish draw')
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Gift className="w-6 h-6 text-purple-400" /> Draws Management
          </h1>
          <p className="text-gray-400 text-sm mt-1">Generate, run, and publish monthly draws.</p>
        </div>
        <button
          onClick={handleCreateDraw}
          disabled={!!actionLoading}
          className="bg-purple-500 hover:bg-purple-400 text-white px-4 py-2 rounded-xl font-semibold transition-all flex items-center gap-2 text-sm"
        >
          {actionLoading === 'create' ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
          Generate New Draw
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 text-red-400 rounded-xl p-4 text-sm">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-purple-400" />
        </div>
      ) : draws.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white/5 rounded-2xl border border-white/5">
          No draws generated yet.
        </div>
      ) : (
        <div className="grid gap-4">
          {draws.map((draw) => (
            <div key={draw.id} className="glass rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="font-bold text-lg">{draw.month}</h3>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                    draw.status === 'published' ? 'bg-emerald-500/20 text-emerald-400' :
                    draw.status === 'running' ? 'bg-blue-500/20 text-blue-400' :
                    'bg-gray-500/20 text-gray-300'
                  }`}>
                    {draw.status.toUpperCase()}
                  </span>
                </div>
                <div className="font-mono text-xl tracking-widest text-emerald-400 bg-black/20 px-4 py-2 rounded-lg inline-block">
                  {draw.numbers.map(n => String(n).padStart(2, '0')).join(' · ')}
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                {draw.status === 'draft' && (
                  <button
                    onClick={() => handleRunDraw(draw.id)}
                    disabled={!!actionLoading}
                    className="bg-blue-500/20 hover:bg-blue-500/30 text-blue-300 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5"
                  >
                    {actionLoading === `run-${draw.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    Run Draw
                  </button>
                )}
                
                {draw.status === 'running' && (
                  <button
                    onClick={() => handlePublishDraw(draw.id)}
                    disabled={!!actionLoading}
                    className="bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5"
                  >
                    {actionLoading === `pub-${draw.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    Publish Results
                  </button>
                )}
                
                {draw.status === 'running' && (
                  <button
                    onClick={() => handleRunDraw(draw.id)}
                    disabled={!!actionLoading}
                    className="glass hover:bg-white/10 text-gray-300 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-1.5"
                  >
                    {actionLoading === `run-${draw.id}` ? <Loader2 className="w-4 h-4 animate-spin" /> : <Play className="w-4 h-4" />}
                    Re-run
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
