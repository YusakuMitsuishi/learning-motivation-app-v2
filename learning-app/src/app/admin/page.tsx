import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import AdminClient from './admin-client'

export default async function AdminPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // TODO: Add admin role check here
  // For now, allow all authenticated users to access admin
  // In production, you should check if user has admin permissions

  return <AdminClient user={user} />
}