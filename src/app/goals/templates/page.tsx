import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import TemplatesClient from './templates-client'

export default async function TemplatesPage() {
  const supabase = await createClient()
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // テンプレート目標を取得（人気順）
  const { data: templateGoals } = await supabase
    .from('goals')
    .select(`
      *,
      users (
        id,
        nickname,
        avatar_url
      ),
      categories (
        id,
        name,
        type
      ),
      goal_likes (
        user_id
      )
    `)
    .eq('is_template', true)
    .eq('is_public', true)
    .order('created_at', { ascending: false })

  // カテゴリ一覧を取得
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('type', { ascending: true })

  // 各テンプレートの「ボクもやってみる！」数を集計
  const templateIds = templateGoals?.map(goal => goal.id) || []
  const { data: likesCount } = templateIds.length > 0 ? await supabase
    .from('goal_likes')
    .select('goal_id')
    .in('goal_id', templateIds) : { data: [] }

  // カウント集計
  const likesCountMap = (likesCount || []).reduce((acc, like) => {
    acc[like.goal_id] = (acc[like.goal_id] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">目標テンプレート</h1>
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
          <TemplatesClient 
            user={user} 
            templateGoals={templateGoals || []}
            categories={categories || []}
            likesCountMap={likesCountMap}
          />
        </div>
      </main>
    </div>
  )
}