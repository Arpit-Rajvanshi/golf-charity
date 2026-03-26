import { createAdminClient } from '@/lib/supabase/server'
import { Users as UsersIcon, Shield, CreditCard } from 'lucide-react'
import { formatDate } from '@/lib/utils'

export default async function AdminUsersPage() {
  const supabase = await createAdminClient()

  // Fetch users with their profiles and charity selection
  const { data: users, error } = await supabase
    .from('user_profiles')
    .select(`
      id,
      email,
      role,
      subscription_status,
      charity_percentage,
      created_at,
      charities (name)
    `)
    .order('created_at', { ascending: false })

  if (error) {
    return (
      <div className="p-4 bg-red-500/10 text-red-400 rounded-xl">
        Failed to load users: {error.message}
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black flex items-center gap-2">
          <UsersIcon className="w-6 h-6 text-blue-400" /> User Directory
        </h1>
        <p className="text-gray-400 text-sm mt-1">View all registered users and their subscription status.</p>
      </div>

      <div className="glass rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm whitespace-nowrap">
            <thead className="bg-white/5 border-b border-white/10 uppercase text-xs font-semibold text-gray-400 tracking-wider">
              <tr>
                <th className="px-6 py-4">User</th>
                <th className="px-6 py-4">Role</th>
                <th className="px-6 py-4">Subscription</th>
                <th className="px-6 py-4">Charity</th>
                <th className="px-6 py-4">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-white/[0.02] transition-colors">
                  <td className="px-6 py-4">
                    <div className="font-semibold text-white">{u.email}</div>
                    <div className="text-xs text-gray-500 font-mono mt-0.5" title={u.id}>
                      {u.id.substring(0, 8)}...
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    {u.role === 'admin' ? (
                      <span className="inline-flex items-center gap-1.5 bg-purple-500/20 text-purple-400 px-2.5 py-1 rounded-md text-xs font-bold">
                        <Shield className="w-3.5 h-3.5" /> Admin
                      </span>
                    ) : (
                      <span className="text-gray-400 text-xs font-medium">User</span>
                    )}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-bold ${
                      u.subscription_status === 'active' ? 'bg-emerald-500/20 text-emerald-400' :
                      u.subscription_status === 'past_due' ? 'bg-amber-500/20 text-amber-400' :
                      'bg-gray-500/20 text-gray-400'
                    }`}>
                      <CreditCard className="w-3.5 h-3.5" />
                      {u.subscription_status.charAt(0).toUpperCase() + u.subscription_status.slice(1)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    {u.charities ? (
                      <div>
                        <div className="text-rose-300 font-medium">{Array.isArray(u.charities) ? u.charities[0]?.name : (u.charities as any).name}</div>
                        <div className="text-xs text-rose-500/70">{u.charity_percentage}%</div>
                      </div>
                    ) : (
                      <span className="text-gray-500 italic">None selected</span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-gray-400">
                    {formatDate(u.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {users.length === 0 && (
            <div className="text-center py-12 text-gray-500">
              No users found.
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
