import Link from 'next/link'
import { CheckCircle } from 'lucide-react'

export default function SubscriptionSuccessPage() {
  return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="text-center max-w-md">
        <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle className="w-10 h-10 text-emerald-400" />
        </div>
        <h1 className="text-3xl font-black mb-4">You&apos;re all set!</h1>
        <p className="text-gray-400 mb-8">
          Your subscription is now active. You can start adding your Stableford scores and participate
          in the monthly draw.
        </p>
        <Link
          href="/dashboard"
          className="inline-block bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-3 rounded-xl font-bold transition-all hover:shadow-lg hover:shadow-emerald-500/25"
        >
          Go to Dashboard →
        </Link>
      </div>
    </div>
  )
}
