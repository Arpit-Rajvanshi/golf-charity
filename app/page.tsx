import Link from 'next/link'
import { Trophy, Heart, TrendingUp, Shield, Users, Gift } from 'lucide-react'

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 glass border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between h-16">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-500 rounded-lg flex items-center justify-center">
              <Trophy className="w-4 h-4 text-white" />
            </div>
            <span className="text-xl font-bold gradient-text">GolfGives</span>
          </div>
          <div className="flex items-center gap-4">
            <Link href="/login" className="text-gray-300 hover:text-white transition-colors text-sm">
              Sign In
            </Link>
            <Link
              href="/signup"
              className="bg-emerald-500 hover:bg-emerald-400 text-white px-4 py-2 rounded-lg text-sm font-semibold transition-all hover:shadow-lg hover:shadow-emerald-500/25"
            >
              Get Started
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-24 px-4">
        {/* Background Glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-emerald-500/10 blur-3xl rounded-full" />
        </div>

        <div className="relative max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 glass rounded-full px-4 py-2 text-sm text-emerald-400 mb-8">
            <span className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
            Monthly Draw Now Open
          </div>

          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight mb-6 leading-tight">
            Play Golf.{' '}
            <span className="gradient-text">Support Charity.</span>
            <br />
            Win Big.
          </h1>

          <p className="text-xl text-gray-300 max-w-2xl mx-auto mb-10">
            Join Ireland&apos;s most exciting golf charity platform. Subscribe, enter your Stableford
            scores each month, and compete in our prize draw — all while supporting the causes you care about.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/signup"
              className="bg-emerald-500 hover:bg-emerald-400 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all hover:shadow-xl hover:shadow-emerald-500/30 glow-green"
            >
              Subscribe &amp; Support Charity →
            </Link>
            <Link
              href="#how-it-works"
              className="glass hover:bg-white/10 text-white px-8 py-4 rounded-xl font-bold text-lg transition-all"
            >
              How It Works
            </Link>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-6 mt-16 max-w-lg mx-auto">
            {[
              { value: '€10K+', label: 'Prize Pool' },
              { value: '4', label: 'Charities' },
              { value: '100%', label: 'Transparent' },
            ].map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl font-black text-emerald-400">{stat.value}</div>
                <div className="text-xs text-gray-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">How It Works</h2>
            <p className="text-gray-400 text-lg">Three simple steps to make a difference</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: '01',
                icon: Shield,
                title: 'Subscribe',
                desc: 'Choose a monthly (€20) or yearly (€200) plan. Stripe-secured checkout.',
                color: 'emerald',
              },
              {
                step: '02',
                icon: TrendingUp,
                title: 'Enter Scores',
                desc: 'Log your Stableford scores (1–45). We keep your best 5 for each draw.',
                color: 'blue',
              },
              {
                step: '03',
                icon: Gift,
                title: 'Win & Give',
                desc: 'Match 3, 4, or 5 numbers in the monthly draw. Prizes auto-calculated.',
                color: 'purple',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="glass rounded-2xl p-8 hover:bg-white/10 transition-all group"
              >
                <div className="text-5xl font-black text-white/10 mb-4 group-hover:text-white/20 transition-colors">
                  {item.step}
                </div>
                <div
                  className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 ${
                    item.color === 'emerald'
                      ? 'bg-emerald-500/20'
                      : item.color === 'blue'
                      ? 'bg-blue-500/20'
                      : 'bg-purple-500/20'
                  }`}
                >
                  <item.icon
                    className={`w-6 h-6 ${
                      item.color === 'emerald'
                        ? 'text-emerald-400'
                        : item.color === 'blue'
                        ? 'text-blue-400'
                        : 'text-purple-400'
                    }`}
                  />
                </div>
                <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                <p className="text-gray-400">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Prize Tiers */}
      <section className="py-24 px-4 bg-white/[0.02]">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-black mb-4">Prize Tiers</h2>
            <p className="text-gray-400 text-lg">Every subscription builds the prize pool</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6">
            {[
              { matches: 5, label: 'Jackpot', pct: '40%', color: 'from-yellow-500 to-amber-500', desc: 'Match all 5 numbers' },
              { matches: 4, label: 'Tier 2', pct: '35%', color: 'from-gray-400 to-gray-300', desc: 'Match 4 numbers' },
              { matches: 3, label: 'Tier 3', pct: '25%', color: 'from-amber-700 to-amber-600', desc: 'Match 3 numbers' },
            ].map((tier) => (
              <div
                key={tier.matches}
                className="glass rounded-2xl p-8 text-center hover:scale-105 transition-transform"
              >
                <div
                  className={`text-4xl font-black bg-gradient-to-r ${tier.color} bg-clip-text text-transparent mb-2`}
                >
                  {tier.pct}
                </div>
                <div className="text-lg font-bold mb-1">{tier.label}</div>
                <div className="text-gray-400 text-sm">{tier.desc}</div>
                <div className="mt-4 flex justify-center gap-1">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold ${
                        i < tier.matches ? 'bg-emerald-500 text-white' : 'bg-white/10 text-gray-500'
                      }`}
                    >
                      ✓
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Charity Section */}
      <section className="py-24 px-4">
        <div className="max-w-6xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 text-rose-400 text-sm font-semibold mb-4">
                <Heart className="w-4 h-4" />
                Charity First
              </div>
              <h2 className="text-3xl sm:text-4xl font-black mb-6">
                You choose where your contribution goes
              </h2>
              <p className="text-gray-300 text-lg mb-6">
                A portion of every subscription goes directly to your chosen charity.
                You set the percentage — minimum 10%. Every euro is tracked and reported.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 px-6 py-3 rounded-xl font-semibold transition-all"
              >
                <Heart className="w-4 h-4" />
                Choose Your Charity
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-4">
              {[
                'Irish Cancer Society',
                'RNLI Ireland',
                'Trócaire',
                'St. Vincent de Paul',
              ].map((name) => (
                <div key={name} className="glass rounded-xl p-4 flex items-center gap-3">
                  <Heart className="w-5 h-5 text-rose-400 flex-shrink-0" />
                  <span className="text-sm font-medium">{name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass rounded-3xl p-12 relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/10 to-transparent pointer-events-none" />
            <Users className="w-12 h-12 text-emerald-400 mx-auto mb-6" />
            <h2 className="text-3xl sm:text-4xl font-black mb-4">
              Ready to make a difference?
            </h2>
            <p className="text-gray-300 mb-8">
              Join hundreds of golfers who play, give, and win — every month.
            </p>
            <Link
              href="/signup"
              className="inline-block bg-emerald-500 hover:bg-emerald-400 text-white px-10 py-4 rounded-xl font-bold text-lg transition-all hover:shadow-xl hover:shadow-emerald-500/30 glow-green"
            >
              Subscribe &amp; Support Charity
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 py-8 px-4">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 bg-emerald-500 rounded flex items-center justify-center">
              <Trophy className="w-3 h-3 text-white" />
            </div>
            <span className="font-bold gradient-text">GolfGives</span>
          </div>
          <p className="text-gray-500 text-sm">
            © {new Date().getFullYear()} GolfGives. All rights reserved.
          </p>
          <div className="flex gap-6 text-sm text-gray-500">
            <Link href="/login" className="hover:text-white transition-colors">Sign In</Link>
            <Link href="/signup" className="hover:text-white transition-colors">Sign Up</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
