import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import DashboardClient from './dashboard-client'

export default async function Dashboard({ 
  searchParams 
}: {
  searchParams: Promise<{ code?: string }>
}) {
  const supabase = await createClient()
  const params = await searchParams

  // 認証コードがある場合は、コード交換を実行
  if (params.code) {
    const { error } = await supabase.auth.exchangeCodeForSession(params.code)
    if (error) {
      console.error('Auth code exchange error:', error)
      redirect('/login?error=auth_code_exchange_failed')
    }
    // コード処理後はクリーンなURLにリダイレクト
    redirect('/dashboard')
  }

  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // ユーザーのニックネームを取得
  const { data: userData } = await supabase
    .from('users')
    .select('nickname')
    .eq('id', user.id)
    .single()

  // 昨日の日付を取得
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().split('T')[0]

  // 昨日の表彰データを取得
  const { data: yesterdayAwards } = await supabase
    .from('awards')
    .select(`
      *,
      users (
        id,
        nickname,
        avatar_url
      ),
      records (
        id,
        content,
        progress_rate,
        duration_minutes,
        goals (
          title,
          categories (
            name,
            type
          )
        )
      )
    `)
    .eq('award_date', yesterdayStr)
    .order('score', { ascending: false })

  return <DashboardClient 
    user={user} 
    userNickname={userData?.nickname}
    yesterdayAwards={yesterdayAwards || []}
  />
}