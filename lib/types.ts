// ============================================================
// Database types matching the Supabase schema exactly
// ============================================================

export type UserRole = 'user' | 'admin'
export type SubscriptionStatus = 'inactive' | 'active' | 'cancelled' | 'past_due'
export type DrawStatus = 'draft' | 'running' | 'published'
export type MatchType = 3 | 4 | 5
export type WinningStatus = 'pending' | 'paid'
export type ProofStatus = 'pending' | 'approved' | 'rejected'
export type SubscriptionPlan = 'monthly' | 'yearly'

export interface UserProfile {
  id: string
  email: string
  role: UserRole
  subscription_status: SubscriptionStatus
  charity_id: string | null
  charity_percentage: number
  created_at: string
}

export interface Score {
  id: string
  user_id: string
  score: number
  date: string
  created_at: string
}

export interface Subscription {
  id: string
  user_id: string
  plan: SubscriptionPlan
  status: SubscriptionStatus
  stripe_subscription_id: string | null
  stripe_customer_id: string | null
  renewal_date: string | null
  created_at: string
}

export interface Charity {
  id: string
  name: string
  description: string
  image_url: string | null
  created_at: string
}

export interface Draw {
  id: string
  month: string // YYYY-MM
  numbers: number[]
  status: DrawStatus
  created_at: string
}

export interface Winning {
  id: string
  user_id: string
  draw_id: string
  match_type: MatchType
  amount: number
  status: WinningStatus
  created_at: string
}

export interface ProofUpload {
  id: string
  user_id: string
  winning_id: string | null
  image_url: string
  status: ProofStatus
  admin_note: string | null
  created_at: string
}

// ============================================================
// DTOs / API response types
// ============================================================

export interface ApiResponse<T = unknown> {
  data: T | null
  error: string | null
}

export interface AddScoreRequest {
  score: number
  date: string
}

export interface CreateDrawRequest {
  month: string
}

export interface CreateCharityRequest {
  name: string
  description: string
  image_url?: string
}

export interface UpdateCharityRequest extends Partial<CreateCharityRequest> {}

export interface UpdateProofRequest {
  status: 'approved' | 'rejected'
  admin_note?: string
}

export interface AnalyticsData {
  total_users: number
  active_subscribers: number
  total_prize_pool: number
  total_charity_contributions: number
  recent_draws: Draw[]
}

export interface DashboardData {
  user: UserProfile
  scores: Score[]
  subscription: Subscription | null
  charities: Charity[]
  winnings: Winning[]
}
