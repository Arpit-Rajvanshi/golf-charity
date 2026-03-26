import Link from 'next/link'
import { XCircle } from 'lucide-react'

export default function SubscriptionCancelPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <XCircle className="w-10 h-10 text-red-400" />
        </div>
        <h1 className="text-3xl font-black mb-4">Checkout cancelled</h1>
        <p className="text-gray-400 mb-8">
          No worries — you haven&apos;t been charged. You can subscribe any time from your dashboard.
        </p>
        <div className="flex gap-4 justify-center">
          <Link
            href="/dashboard"
            className="glass hover:bg-white/10 text-white px-6 py-3 rounded-xl font-bold transition-all"
          >
            Dashboard
          </Link>
          <Link
            href="/dashboard"
            className="bg-emerald-500 hover:bg-emerald-400 text-white px-6 py-3 rounded-xl font-bold transition-all"
          >
            Try Again
          </Link>
        </div>
      </div>
    </div>
  )
}
