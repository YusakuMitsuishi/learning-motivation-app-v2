import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import GoalsClient from './goals-client'

export default async function GoalsPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // ユーザーの目標一覧を取得
  const { data: goals } = await supabase
    .from('goals')
    .select(`
      *,
      categories (
        id,
        name,
        type
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  // カテゴリ一覧を取得
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('type', { ascending: true })

  return (
    <GoalsClient 
      user={user} 
      goals={goals || []} 
      categories={categories || []} 
    />
  )
}