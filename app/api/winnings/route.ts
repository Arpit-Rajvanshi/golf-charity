import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { getUserWinnings, getAllWinnings } from '@/services/winnings.service'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('user_profiles').select('role').eq('id', user.id).single()

    const winnings = profile?.role === 'admin'
      ? await getAllWinnings()
      : await getUserWinnings(user.id)

    return NextResponse.json({ data: winnings, error: null })
  } catch (err: unknown) {
    return NextResponse.json({ data: null, error: (err as Error).message }, { status: 500 })
  }
}
