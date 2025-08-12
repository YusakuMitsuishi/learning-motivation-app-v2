import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import NewGoalClient from './new-goal-client'

export default async function NewGoalPage({ 
  searchParams 
}: { 
  searchParams: Promise<{ template?: string }> 
}) {
  const supabase = await createClient()
  const params = await searchParams
  
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  // カテゴリ一覧を取得
  const { data: categories } = await supabase
    .from('categories')
    .select('*')
    .order('type', { ascending: true })

  // テンプレートデータを解析
  let templateData = null
  if (params.template) {
    try {
      templateData = JSON.parse(decodeURIComponent(params.template))
    } catch (error) {
      console.error('Template data parsing error:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* ヘッダー */}
      <header className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16">
            <div className="flex items-center">
              <h1 className="text-xl font-semibold">
                {templateData ? 'テンプレートから目標作成' : '新しい目標作成'}
              </h1>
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
      <main className="max-w-3xl mx-auto py-6 sm:px-6 lg:px-8">
        <div className="px-4 py-6 sm:px-0">
          <NewGoalClient 
            user={user} 
            categories={categories || []} 
            templateData={templateData}
          />
        </div>
      </main>
    </div>
  )
}