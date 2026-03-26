'use client'

import { useState, useEffect } from 'react'
import { Heart, Plus, Edit2, Trash2, Loader2, AlertCircle } from 'lucide-react'
import { Charity } from '@/lib/types'

export default function AdminCharitiesPage() {
  const [charities, setCharities] = useState<Charity[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingId, setEditingId] = useState<string | null>(null)
  
  const [formData, setFormData] = useState({ name: '', description: '', image_url: '' })
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    fetchCharities()
  }, [])

  const fetchCharities = async () => {
    try {
      const res = await fetch('/api/charities')
      const data = await res.json()
      setCharities(data.data ?? [])
    } catch {
      setError('Failed to fetch charities')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const method = editingId ? 'PUT' : 'POST'
      const url = editingId ? `/api/charities/${editingId}` : '/api/charities'
      
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      })
      
      if (!res.ok) throw new Error()
      
      await fetchCharities()
      setIsFormOpen(false)
      setFormData({ name: '', description: '', image_url: '' })
      setEditingId(null)
    } catch {
      setError('Failed to save charity')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this charity?')) return
    try {
      const res = await fetch(`/api/charities/${id}`, { method: 'DELETE' })
      if (!res.ok) throw new Error()
      fetchCharities()
    } catch {
      setError('Failed to delete charity')
    }
  }

  const openEdit = (c: Charity) => {
    setFormData({ name: c.name, description: c.description, image_url: c.image_url ?? '' })
    setEditingId(c.id)
    setIsFormOpen(true)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-black flex items-center gap-2">
            <Heart className="w-6 h-6 text-rose-400" /> Charities
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage supported charities</p>
        </div>
        {!isFormOpen && (
          <button
            onClick={() => { setEditingId(null); setFormData({ name: '', description: '', image_url: '' }); setIsFormOpen(true) }}
            className="bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 px-4 py-2 rounded-xl font-semibold transition-all flex items-center gap-2 text-sm"
          >
            <Plus className="w-4 h-4" /> Add Charity
          </button>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 bg-red-500/10 text-red-400 rounded-xl p-4 text-sm">
          <AlertCircle className="w-4 h-4" /> {error}
        </div>
      )}

      {isFormOpen && (
        <div className="glass rounded-2xl p-6 border border-white/10">
          <h2 className="font-bold mb-4">{editingId ? 'Edit Charity' : 'New Charity'}</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm text-gray-400 mb-1">Name</label>
              <input
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Description</label>
              <textarea
                required
                rows={3}
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2 text-white"
              />
            </div>
            <div className="flex gap-3 justify-end">
              <button
                type="button"
                onClick={() => setIsFormOpen(false)}
                className="px-4 py-2 rounded-xl glass hover:bg-white/10 text-sm font-semibold"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2 rounded-xl text-sm font-semibold disabled:opacity-50 flex items-center gap-2"
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                Save Charity
              </button>
            </div>
          </form>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-rose-400" />
        </div>
      ) : (
        <div className="grid gap-4">
          {charities.map((c) => (
            <div key={c.id} className="glass rounded-2xl p-6 flex flex-col sm:flex-row justify-between gap-4">
              <div>
                <h3 className="font-bold text-lg text-white mb-1">{c.name}</h3>
                <p className="text-gray-400 text-sm">{c.description}</p>
              </div>
              <div className="flex gap-2 items-start shrink-0">
                <button
                  onClick={() => openEdit(c)}
                  className="p-2 bg-white/5 hover:bg-white/10 rounded-lg text-gray-300 transition-colors"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-400 rounded-lg transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
