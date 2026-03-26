import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })

export const metadata: Metadata = {
  title: 'GolfGives — Play Golf. Support Charity. Win Big.',
  description:
    'Join the monthly golf charity draw. Subscribe, enter your Stableford scores, and win prizes while supporting great causes across Ireland.',
  keywords: ['golf', 'charity', 'draw', 'subscription', 'Ireland', 'stableford'],
  openGraph: {
    title: 'GolfGives — Play Golf. Support Charity.',
    description: 'Monthly golf charity draw platform',
    type: 'website',
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="bg-gray-950 text-white antialiased">{children}</body>
    </html>
  )
}
