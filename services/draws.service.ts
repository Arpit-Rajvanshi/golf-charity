import { createAdminClient } from '@/lib/supabase/server'
import { Draw, Winning, MatchType } from '@/lib/types'
import { generateRandomNumbers, countMatches, calculatePrizes, SUBSCRIPTION_PRICES } from '@/lib/utils'
import { getAllUsersScoresForDraw } from './scores.service'

/**
 * Create a new draw for a given month (YYYY-MM)
 */
export async function createDraw(month: string): Promise<Draw> {
  const supabase = await createAdminClient()

  const numbers = generateRandomNumbers(5, 1, 45)

  const { data, error } = await supabase
    .from('draws')
    .insert({ month, numbers, status: 'draft' })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Draw
}

/**
 * Run a draw: compare each user's scores against draw numbers,
 * compute matches, calculate prizes, write winnings records.
 * Requires draw to be in 'draft' status.
 */
export async function runDraw(drawId: string): Promise<{ winnersCount: number }> {
  const supabase = await createAdminClient()

  // Fetch the draw
  const { data: draw, error: drawErr } = await supabase
    .from('draws')
    .select('*')
    .eq('id', drawId)
    .single()

  if (drawErr || !draw) throw new Error('Draw not found')
  if (draw.status === 'published') throw new Error('Draw is already published')

  const drawNumbers: number[] = draw.numbers

  // Get all users' scores
  const userScores = await getAllUsersScoresForDraw()

  // Get total prize pool from active subscriptions
  const { data: activeSubs, error: subErr } = await supabase
    .from('subscriptions')
    .select('plan')
    .eq('status', 'active')

  if (subErr) throw new Error(subErr.message)

  const totalPool = (activeSubs as { plan: 'monthly' | 'yearly' }[]).reduce((sum, sub) => {
    return sum + (sub.plan === 'monthly' ? SUBSCRIPTION_PRICES.monthly : SUBSCRIPTION_PRICES.yearly / 12)
  }, 0)

  // Categorize winners
  const tiers: { five: string[]; four: string[]; three: string[] } = {
    five: [],
    four: [],
    three: [],
  }

  for (const { user_id, scores } of userScores) {
    const matches = countMatches(scores, drawNumbers)
    if (matches === 5) tiers.five.push(user_id)
    else if (matches === 4) tiers.four.push(user_id)
    else if (matches === 3) tiers.three.push(user_id)
  }

  const prizes = calculatePrizes(totalPool, {
    five: tiers.five.length,
    four: tiers.four.length,
    three: tiers.three.length,
  })

  // Delete existing winnings for this draw (allow re-runs)
  await supabase.from('winnings').delete().eq('draw_id', drawId)

  // Insert winnings
  const winningsToInsert: Omit<Winning, 'id' | 'created_at'>[] = [
    ...tiers.five.map((uid) => ({
      user_id: uid,
      draw_id: drawId,
      match_type: 5 as MatchType,
      amount: prizes.five,
      status: 'pending' as const,
    })),
    ...tiers.four.map((uid) => ({
      user_id: uid,
      draw_id: drawId,
      match_type: 4 as MatchType,
      amount: prizes.four,
      status: 'pending' as const,
    })),
    ...tiers.three.map((uid) => ({
      user_id: uid,
      draw_id: drawId,
      match_type: 3 as MatchType,
      amount: prizes.three,
      status: 'pending' as const,
    })),
  ]

  if (winningsToInsert.length > 0) {
    const { error: winErr } = await supabase.from('winnings').insert(winningsToInsert)
    if (winErr) throw new Error(winErr.message)
  }

  // Mark draw as running
  await supabase.from('draws').update({ status: 'running' }).eq('id', drawId)

  return { winnersCount: winningsToInsert.length }
}

/**
 * Publish a draw — marks it as published so users can see results
 */
export async function publishDraw(drawId: string): Promise<Draw> {
  const supabase = await createAdminClient()

  const { data, error } = await supabase
    .from('draws')
    .update({ status: 'published' })
    .eq('id', drawId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Draw
}

/**
 * Get all draws (admin view)
 */
export async function getAllDraws(): Promise<Draw[]> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('draws')
    .select('*')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data as Draw[]
}

/**
 * Get published draws (public)
 */
export async function getPublishedDraws(): Promise<Draw[]> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('draws')
    .select('*')
    .eq('status', 'published')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data as Draw[]
}
