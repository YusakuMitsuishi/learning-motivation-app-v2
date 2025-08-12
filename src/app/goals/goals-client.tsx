'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { User } from '@supabase/supabase-js'
import { Plus, Calendar, Target, Eye, Trash2, BookOpen } from 'lucide-react'
import AppLayout from '@/components/layout/app-layout'

interface Goal {
  id: string
  title: string
  description: string | null
  start_date: string
  end_date: string
  is_public: boolean
  is_template: boolean
  created_at: string
  categories?: {
    id: string
    name: string
    type: 'learning' | 'exercise'
  } | null
}

interface Category {
  id: string
  name: string
  type: 'learning' | 'exercise'
  is_predefined: boolean
}

interface GoalsClientProps {
  user: User
  goals: Goal[]
  categories: Category[]
}

export default function GoalsClient({ user, goals, categories }: GoalsClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleDeleteGoal = async (goalId: string) => {
    if (!confirm('この目標を削除しますか？関連するマイルストーンと記録も削除されます。')) {
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase
        .from('goals')
        .delete()
        .eq('id', goalId)

      if (error) throw error
      
      setMessage('目標を削除しました。')
      // ページを再読み込み
      window.location.reload()
    } catch (error: any) {
      setMessage(`削除エラー: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP')
  }

  const getDaysRemaining = (endDate: string) => {
    const today = new Date()
    const end = new Date(endDate)
    const diffTime = end.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }


  return (
    <AppLayout user={user} title="目標管理">
      <div className="space-y-6">
        {/* ヘッダーカードとアクション */}
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50 border-blue-200">
          <CardHeader>
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
              <div>
                <CardTitle className="text-blue-800 flex items-center">
                  <Target className="w-5 h-5 mr-2" />
                  あなたの目標
                </CardTitle>
                <CardDescription className="text-blue-700">
                  学習や運動の目標を設定して継続的に取り組みましょう
                </CardDescription>
              </div>
              <div className="flex flex-col sm:flex-row gap-3">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    console.log('テンプレートを見るボタンがクリックされました');
                    router.push('/goals/templates');
                  }}
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  テンプレートを見る
                </Button>
                <Button onClick={() => {
                  console.log('新しい目標ボタンがクリックされました');
                  router.push('/goals/new');
                }}>
                  <Plus className="w-4 h-4 mr-2" />
                  新しい目標
                </Button>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* メッセージ表示 */}
        {message && (
          <div className={`p-3 rounded ${
            message.includes('エラー') 
              ? 'bg-red-50 text-red-800' 
              : 'bg-green-50 text-green-800'
          }`}>
            {message}
          </div>
        )}

        {/* 目標一覧 */}
        {goals.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                まだ目標が設定されていません
              </h3>
              <p className="text-gray-600 mb-4">
                最初の目標を設定して、継続的な学習・運動を始めましょう
              </p>
              <Button onClick={() => router.push('/goals/new')}>
                <Plus className="w-4 h-4 mr-2" />
                目標を作成
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.map((goal) => {
            const daysRemaining = getDaysRemaining(goal.end_date)
            const isExpired = daysRemaining < 0
            const isExpiringSoon = daysRemaining <= 7 && daysRemaining >= 0

            return (
              <Card key={goal.id} className="relative">
                <CardHeader>
                  <div className="flex justify-between items-start">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{goal.title}</CardTitle>
                      <div className="flex items-center space-x-2 mb-2">
                        {goal.categories && (
                          <Badge 
                            variant={goal.categories.type === 'learning' ? 'default' : 'secondary'}
                          >
                            {goal.categories.name}
                          </Badge>
                        )}
                        {goal.is_public && (
                          <Badge variant="outline">公開</Badge>
                        )}
                        {goal.is_template && (
                          <Badge variant="outline">テンプレート</Badge>
                        )}
                      </div>
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          console.log('目のアイコンボタンがクリックされました', goal.id);
                          router.push(`/goals/${goal.id}`);
                        }}
                        title="詳細を見る"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteGoal(goal.id)}
                        disabled={loading}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {goal.description && (
                    <CardDescription className="mb-4">
                      {goal.description}
                    </CardDescription>
                  )}
                  
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center text-gray-600">
                      <Calendar className="w-4 h-4 mr-2" />
                      {formatDate(goal.start_date)} - {formatDate(goal.end_date)}
                    </div>
                    
                    <div className="flex items-center">
                      <Target className="w-4 h-4 mr-2" />
                      {isExpired ? (
                        <span className="text-red-600 font-medium">期限切れ</span>
                      ) : isExpiringSoon ? (
                        <span className="text-yellow-600 font-medium">
                          残り{daysRemaining}日
                        </span>
                      ) : (
                        <span className="text-green-600 font-medium">
                          残り{daysRemaining}日
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => {
                        console.log('詳細・記録を見るボタンがクリックされました', goal.id);
                        console.log('Goal object:', goal);
                        router.push(`/goals/${goal.id}`);
                      }}
                    >
                      詳細・記録を見る
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })}
          </div>
        )}
      </div>
    </AppLayout>
  )
}