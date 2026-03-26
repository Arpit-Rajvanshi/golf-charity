import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserScores, addScore } from '@/services/scores.service'
import { AddScoreRequest } from '@/lib/types'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const scores = await getUserScores(user.id)
    return NextResponse.json({ data: scores, error: null })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ data: null, error: message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user }, error: authErr } = await supabase.auth.getUser()
    if (authErr || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    // Check subscription status
    const { data: profile } = await supabase
      .from('user_profiles')
      .select('subscription_status')
      .eq('id', user.id)
      .single()

    if (!profile || profile.subscription_status !== 'active') {
      return NextResponse.json(
        { data: null, error: 'Active subscription required to add scores' },
        { status: 403 }
      )
    }

    const body: AddScoreRequest = await req.json()
    const { score, date } = body

    if (!score || !date) {
      return NextResponse.json(
        { data: null, error: 'score and date are required' },
        { status: 400 }
      )
    }

    const newScore = await addScore(user.id, score, date)
    return NextResponse.json({ data: newScore, error: null }, { status: 201 })
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Unknown error'
    return NextResponse.json({ data: null, error: message }, { status: 400 })
  }
}
