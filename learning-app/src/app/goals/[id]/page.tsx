import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import GoalDetailClient from './goal-detail-client'

export default async function GoalDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 目標詳細を取得
  const { data: goal, error: goalError } = await supabase
    .from('goals')
    .select(`
      *,
      categories (
        id,
        name,
        type
      )
    `)
    .eq('id', id)
    .eq('user_id', user.id)
    .single()

  if (goalError || !goal) {
    redirect('/goals')
  }

  // マイルストーン一覧を取得
  const { data: milestones } = await supabase
    .from('milestones')
    .select('*')
    .eq('goal_id', id)
    .order('order_index', { ascending: true })

  // 目標の記録一覧を取得（全件）
  const { data: recentRecords } = await supabase
    .from('records')
    .select('*')
    .eq('goal_id', id)
    .order('record_date', { ascending: false })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">目標詳細</h1>
            </div>
            <div className="flex items-center space-x-4">
              <a 
                href="/goals" 
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                目標一覧に戻る
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-7xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <GoalDetailClient 
            user={user} 
            goal={goal}
            milestones={milestones || []}
            recentRecords={recentRecords || []}
          />
        </div>
      </main>
    </div>
  )
}