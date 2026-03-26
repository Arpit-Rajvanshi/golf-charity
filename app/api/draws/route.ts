import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createDraw, getAllDraws } from '@/services/draws.service'
import { getCurrentMonth } from '@/lib/utils'

async function requireAdmin(supabase: Awaited<ReturnType<typeof createClient>>) {
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return null
  const { data: profile } = await supabase
    .from('user_profiles').select('role').eq('id', user.id).single()
  return profile?.role === 'admin' ? user : null
}

export async function GET() {
  try {
    const draws = await getAllDraws()
    return NextResponse.json({ data: draws, error: null })
  } catch (err: unknown) {
    return NextResponse.json({ data: null, error: (err as Error).message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const admin = await requireAdmin(supabase)
    if (!admin) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })

    const body = await req.json().catch(() => ({}))
    const month = body.month || getCurrentMonth()

    const draw = await createDraw(month)
    return NextResponse.json({ data: draw, error: null }, { status: 201 })
  } catch (err: unknown) {
    return NextResponse.json({ data: null, error: (err as Error).message }, { status: 400 })
  }
}
