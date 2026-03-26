import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/server'
import { Charity, CreateCharityRequest, UpdateCharityRequest } from '@/lib/types'

export async function getCharities(): Promise<Charity[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('charities')
    .select('*')
    .order('name', { ascending: true })

  if (error) throw new Error(error.message)
  return data as Charity[]
}

export async function getCharityById(id: string): Promise<Charity | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('charities')
    .select('*')
    .eq('id', id)
    .single()

  if (error) return null
  return data as Charity
}

export async function createCharity(input: CreateCharityRequest): Promise<Charity> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('charities')
    .insert(input)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Charity
}

export async function updateCharity(
  id: string,
  input: UpdateCharityRequest
): Promise<Charity> {
  const supabase = await createAdminClient()
  const { data, error } = await supabase
    .from('charities')
    .update(input)
    .eq('id', id)
    .select()
    .single()

  if (error) throw new Error(error.message)
  return data as Charity
}

export async function deleteCharity(id: string): Promise<void> {
  const supabase = await createAdminClient()
  const { error } = await supabase.from('charities').delete().eq('id', id)
  if (error) throw new Error(error.message)
}
