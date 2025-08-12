import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NewRecordClient from './new-record-client'

export default async function NewRecordPage({ 
  params, 
  searchParams 
}: { 
  params: Promise<{ id: string }>,
  searchParams: Promise<{ edit?: string }>
}) {
  const { id } = await params
  const { edit } = await searchParams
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

  // 編集対象の記録または今日の記録を取得
  let existingRecord = null
  if (edit) {
    // 編集モード：指定されたIDの記録を取得
    const { data } = await supabase
      .from('records')
      .select('*')
      .eq('id', edit)
      .eq('user_id', user.id)
      .single()
    existingRecord = data
  } else {
    // 新規作成モード：今日の記録があるかチェック
    const today = new Date().toISOString().split('T')[0]
    const { data } = await supabase
      .from('records')
      .select('*')
      .eq('goal_id', id)
      .eq('record_date', today)
      .single()
    existingRecord = data
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">記録追加</h1>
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
          <NewRecordClient 
            user={user} 
            goal={goal}
            existingRecord={existingRecord}
            isEditMode={!!edit}
          />
        </div>
      </main>
    </div>
  )
}