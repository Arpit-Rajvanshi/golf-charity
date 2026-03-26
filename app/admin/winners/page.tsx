'use client'

import { useState, useEffect } from 'react'
import { Trophy, CheckCircle, Clock, XCircle, Loader2, AlertCircle, Eye } from 'lucide-react'
import { ProofUpload } from '@/lib/types'
import { formatCurrency, formatDate } from '@/lib/utils'

export default function AdminWinnersPage() {
  const [proofs, setProofs] = useState<(ProofUpload & { user_profiles: { email: string }, winnings: { match_type: number, amount: number } })[]>([])
  const [loading, setLoading] = useState(true)
  const [actionLoading, setActionLoading] = useState<string | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchProofs()
  }, [])

  const fetchProofs = async () => {
    try {
      const res = await fetch('/api/proofs')
      const data = await res.json()
      setProofs(data.data ?? [])
    } catch {
      setError('Failed to fetch proofs')
    } finally {
      setLoading(false)
    }
  }

  const handleUpdate = async (id: string, status: 'approved' | 'rejected') => {
    let note = ''
    if (status === 'rejected') {
      note = prompt('Reason for rejection:') || 'Rejected by admin'
    }

    setActionLoading(id)
    try {
      const res = await fetch(`/api/proofs/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, admin_note: note }),
      })
      if (!res.ok) throw new Error()
      fetchProofs()
    } catch {
      setError('Failed to update proof')
    } finally {
      setActionLoading(null)
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-400" /> Winners & Verification
        </h1>
        <p className="text-gray-400 text-sm mt-1">Review uploaded proof of identity and approve payouts.</p>
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 text-red-400 rounded-xl p-4 text-sm">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-yellow-400" />
        </div>
      ) : proofs.length === 0 ? (
        <div className="text-center py-12 text-gray-500 bg-white/5 rounded-2xl border border-white/5">
          No proofs uploaded yet.
        </div>
      ) : (
        <div className="grid gap-4">
          {proofs.map((proof) => (
            <div key={proof.id} className="glass rounded-2xl p-6 flex flex-col lg:flex-row gap-6 justify-between">
              
              <div className="flex-1 space-y-3">
                <div className="flex items-center gap-3">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${
                    proof.status === 'approved' ? 'bg-emerald-500/20 text-emerald-400' :
                    proof.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                    'bg-amber-500/20 text-amber-400'
                  }`}>
                    {proof.status.toUpperCase()}
                  </span>
                  <span className="text-gray-400 text-sm">
                    Submitted {formatDate(proof.created_at)}
                  </span>
                </div>

                <div>
                  <div className="font-semibold">{proof.user_profiles.email}</div>
                  <div className="text-emerald-400 font-black text-xl">
                    {formatCurrency(proof.winnings.amount)}
                    <span className="text-sm text-gray-400 font-normal ml-2">
                      (Match {proof.winnings.match_type})
                    </span>
                  </div>
                </div>

                {proof.admin_note && (
                  <div className="text-sm bg-black/20 text-red-300 p-3 rounded-xl border border-red-500/20">
                    <span className="font-semibold">Note:</span> {proof.admin_note}
                  </div>
                )}
              </div>

              <div className="shrink-0 flex flex-col gap-3 min-w-[200px]">
                <a
                  href={proof.image_url}
                  target="_blank"
                  rel="noreferrer"
                  className="bg-blue-500/10 hover:bg-blue-500/20 text-blue-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-2"
                >
                  <Eye className="w-4 h-4" /> View Image ID
                </a>

                {proof.status === 'pending' && (
                  <div className="flex gap-2">
                    <button
                      onClick={() => handleUpdate(proof.id, 'approved')}
                      disabled={!!actionLoading}
                      className="flex-1 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex justify-center items-center gap-1.5"
                    >
                      {actionLoading === proof.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                      Approve
                    </button>
                    <button
                      onClick={() => handleUpdate(proof.id, 'rejected')}
                      disabled={!!actionLoading}
                      className="flex-1 bg-red-500/20 hover:bg-red-500/30 text-red-400 px-4 py-2 rounded-xl text-sm font-semibold transition-all flex justify-center items-center gap-1.5"
                    >
                      {actionLoading === proof.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <XCircle className="w-4 h-4" />}
                      Reject
                    </button>
                  </div>
                )}
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  )
}
