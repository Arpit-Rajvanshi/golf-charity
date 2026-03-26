import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { Score } from '@/lib/types'

const MAX_SCORES = 5

/**
 * Fetch the last 5 scores for a user, ordered descending by date
 */
export async function getUserScores(userId: string): Promise<Score[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('scores')
    .select('*')
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(MAX_SCORES)

  if (error) throw new Error(error.message)
  return data as Score[]
}

/**
 * Add a score for a user.
 * If the user already has 5 scores, the oldest one is deleted first.
 * Score must be between 1 and 45.
 */
export async function addScore(
  userId: string,
  score: number,
  date: string
): Promise<Score> {
  if (score < 1 || score > 45) {
    throw new Error('Score must be between 1 and 45')
  }

  const supabase = await createAdminClient()

  // Check current score count
  const { data: existing, error: fetchErr } = await supabase
    .from('scores')
    .select('id, created_at')
    .eq('user_id', userId)
    .order('created_at', { ascending: true }) // oldest first

  if (fetchErr) throw new Error(fetchErr.message)

  // If at limit, delete the oldest score
  if (existing && existing.length >= MAX_SCORES) {
    const oldest = existing[0]
    const { error: deleteErr } = await supabase
      .from('scores')
      .delete()
      .eq('id', oldest.id)

    if (deleteErr) throw new Error(deleteErr.message)
  }

  // Insert the new score
  const { data, error } = await supabase
    .from('scores')
    .insert({ user_id: userId, score, date })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Score
}

/**
 * Get ALL user scores for draw computation (bypasses RLS via admin client)
 * Returns { userId -> scores[] } map
 */
export async function getAllUsersScoresForDraw(): Promise<
  { user_id: string; scores: number[] }[]
> {
  const supabase = await createAdminClient()

  const { data, error } = await supabase
    .from('scores')
    .select('user_id, score')
    .order('created_at', { ascending: true })

  if (error) throw new Error(error.message)

  // Group by user_id, take last 5
  const map: Record<string, number[]> = {}
  for (const row of data as { user_id: string; score: number }[]) {
    if (!map[row.user_id]) map[row.user_id] = []
    map[row.user_id].push(row.score)
  }

  return Object.entries(map).map(([user_id, scores]) => ({
    user_id,
    scores: scores.slice(-MAX_SCORES),
  }))
}
