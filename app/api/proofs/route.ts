import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { uploadProof, getAllProofs } from '@/services/winnings.service'

export async function GET() {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { data: profile } = await supabase
      .from('user_profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const proofs = await getAllProofs()
    return NextResponse.json({ data: proofs, error: null })
  } catch (err: unknown) {
    return NextResponse.json({ data: null, error: (err as Error).message }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

    const { winningId, imageUrl } = await req.json()
    if (!winningId || !imageUrl) {
      return NextResponse.json({ error: 'winningId and imageUrl required' }, { status: 400 })
    }

    const proof = await uploadProof(user.id, winningId, imageUrl)
    return NextResponse.json({ data: proof, error: null }, { status: 201 })
  } catch (err: unknown) {
    return NextResponse.json({ data: null, error: (err as Error).message }, { status: 400 })
  }
}
