import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import RecordsClient from './records-client'

export default async function GoalRecordsPage({ 
  params 
}: { 
  params: Promise<{ id: string }> 
}) {
  const supabase = await createClient()
  const { id } = await params
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // 目標の詳細を取得
  const { data: goal } = await supabase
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

  if (!goal) {
    redirect('/goals')
  }

  // この目標の記録一覧を取得
  const { data: records } = await supabase
    .from('records')
    .select('*')
    .eq('goal_id', id)
    .eq('user_id', user.id)
    .order('record_date', { ascending: false })

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">記録一覧</h1>
            </div>
            <div className="flex items-center space-x-4">
              <a 
                href={`/goals/${id}`}
                className="text-sm text-gray-600 hover:text-gray-900"
              >
                目標詳細に戻る
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* メインコンテンツ */}
      <main className="max-w-4xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <RecordsClient 
            user={user} 
            goal={goal} 
            records={records || []} 
          />
        </div>
      </main>
    </div>
  )
}