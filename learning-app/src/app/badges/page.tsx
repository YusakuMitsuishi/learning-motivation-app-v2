import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import BadgesClient from './badges-client'

export default async function BadgesPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return <BadgesClient user={user} />
}