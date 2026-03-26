import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { Winning, ProofUpload } from '@/lib/types'

export async function getUserWinnings(userId: string): Promise<Winning[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('winnings')
    .select('*, draws(month, numbers, status)')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data as Winning[]
}

export async function getAllWinnings(): Promise<Winning[]> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('winnings')
    .select('*, user_profiles(email), draws(month)')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data as Winning[]
}

export async function markWinningPaid(winningId: string): Promise<Winning> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('winnings')
    .update({ status: 'paid' })
    .eq('id', winningId)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Winning
}

export async function uploadProof(
  userId: string,
  winningId: string,
  imageUrl: string
): Promise<ProofUpload> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('proof_uploads')
    .insert({ user_id: userId, winning_id: winningId, image_url: imageUrl, status: 'pending' })
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as ProofUpload
}

export async function getAllProofs(): Promise<ProofUpload[]> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('proof_uploads')
    .select('*, user_profiles(email), winnings(match_type, amount)')
    .order('created_at', { ascending: false })

  if (error) throw new Error(error.message)
  return data as ProofUpload[]
}

export async function updateProofStatus(
  proofId: string,
  status: 'approved' | 'rejected',
  adminNote?: string
): Promise<ProofUpload> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('proof_uploads')
    .update({ status, admin_note: adminNote })
    .eq('id', proofId)
    .select()
    .single()

  if (error) throw new Error(error.message)

  // If approved, mark the linked winning as paid
  if (status === 'approved' && data.winning_id) {
    await supabase
      .from('winnings')
      .update({ status: 'paid' })
      .eq('id', data.winning_id)
  }

  return data as ProofUpload
}
