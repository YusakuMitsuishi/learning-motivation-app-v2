'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { User } from '@supabase/supabase-js'
import { 
  Heart,
  Search, 
  Copy, 
  Target, 
  Calendar,
  User as UserIcon,
  TrendingUp,
  Filter
} from 'lucide-react'

interface TemplateGoal {
  id: string
  title: string
  description: string | null
  category_id: string | null
  start_date: string
  end_date: string
  created_at: string
  users: {
    id: string
    nickname: string
    avatar_url: string | null
  } | null
  categories: {
    id: string
    name: string
    type: 'learning' | 'exercise'
  } | null
  goal_likes: Array<{
    user_id: string
  }>
}

interface Category {
  id: string
  name: string
  type: 'learning' | 'exercise'
  is_predefined: boolean
}

interface TemplatesClientProps {
  user: User
  templateGoals: TemplateGoal[]
  categories: Category[]
  likesCountMap: Record<string, number>
}

export default function TemplatesClient({ 
  user, 
  templateGoals, 
  categories, 
  likesCountMap 
}: TemplatesClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [sortBy, setSortBy] = useState<'popular' | 'recent'>('popular')

  // フィルタリングとソート
  const filteredGoals = templateGoals
    .filter(goal => {
      // 検索クエリフィルタ
      const matchesSearch = !searchQuery || 
        goal.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        goal.description?.toLowerCase().includes(searchQuery.toLowerCase())
      
      // カテゴリフィルタ
      const matchesCategory = selectedCategory === 'all' || 
        goal.category_id === selectedCategory ||
        (selectedCategory === 'none' && !goal.category_id)
      
      return matchesSearch && matchesCategory
    })
    .sort((a, b) => {
      if (sortBy === 'popular') {
        const aLikes = likesCountMap[a.id] || 0
        const bLikes = likesCountMap[b.id] || 0
        return bLikes - aLikes
      } else {
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      }
    })

  // 「ボクもやってみる！」ボタンの処理
  const handleLikeTemplate = async (goalId: string) => {
    if (loading) return
    setLoading(goalId)

    try {
      const isLiked = templateGoals
        .find(goal => goal.id === goalId)
        ?.goal_likes.some(like => like.user_id === user.id)

      if (isLiked) {
        // いいねを削除
        const { error } = await supabase
          .from('goal_likes')
          .delete()
          .eq('goal_id', goalId)
          .eq('user_id', user.id)
        
        if (error) throw error
      } else {
        // いいねを追加
        const { error } = await supabase
          .from('goal_likes')
          .insert({
            goal_id: goalId,
            user_id: user.id
          })
        
        if (error) throw error
      }
      
      // ページを再読み込みして最新状態を取得
      window.location.reload()
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(null)
    }
  }

  // テンプレート使用
  const handleUseTemplate = async (goal: TemplateGoal) => {
    if (loading) return
    setLoading(goal.id)

    try {
      const templateData = {
        title: goal.title,
        description: goal.description,
        category_id: goal.category_id,
        is_template: false,
        is_public: true
      }
      
      const queryString = new URLSearchParams({
        template: JSON.stringify(templateData)
      }).toString()
      
      router.push(`/goals/new?${queryString}`)
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP')
  }

  const calculateDuration = (startDate: string, endDate: string) => {
    const start = new Date(startDate)
    const end = new Date(endDate)
    const diffTime = Math.abs(end.getTime() - start.getTime())
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  return (
    <div className="space-y-6">
      {/* ヘッダー情報 */}
      <Card>
        <CardHeader>
          <CardTitle>目標テンプレート一覧</CardTitle>
          <CardDescription>
            他のユーザーが作成した目標計画を参考に、あなたの目標を設定しましょう。
            気に入った計画には「ボクもやってみる！」でリアクションできます。
          </CardDescription>
        </CardHeader>
      </Card>

      {/* 検索・フィルタ */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* 検索 */}
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <Input
                placeholder="目標タイトルや内容で検索..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>

            {/* カテゴリフィルタ */}
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-full md:w-48">
                <Filter className="w-4 h-4 mr-2" />
                <SelectValue placeholder="カテゴリ" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">全てのカテゴリ</SelectItem>
                <SelectItem value="none">カテゴリなし</SelectItem>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={category.id}>
                    {category.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>

            {/* ソート */}
            <Select value={sortBy} onValueChange={(value: 'popular' | 'recent') => setSortBy(value)}>
              <SelectTrigger className="w-full md:w-40">
                <TrendingUp className="w-4 h-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="popular">人気順</SelectItem>
                <SelectItem value="recent">新着順</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* メッセージ表示 */}
      {message && (
        <Card className="border-red-200 bg-red-50">
          <CardContent className="pt-4">
            <p className="text-red-800">{message}</p>
          </CardContent>
        </Card>
      )}

      {/* テンプレート一覧 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredGoals.length === 0 ? (
          <div className="col-span-full">
            <Card>
              <CardContent className="py-12 text-center">
                <Target className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  テンプレートが見つかりません
                </h3>
                <p className="text-gray-600">
                  検索条件を変更してみてください。
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          filteredGoals.map((goal) => {
            const likesCount = likesCountMap[goal.id] || 0
            const isLiked = goal.goal_likes.some(like => like.user_id === user.id)
            const duration = calculateDuration(goal.start_date, goal.end_date)

            return (
              <Card key={goal.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-2">{goal.title}</CardTitle>
                      {goal.categories && (
                        <Badge 
                          variant={goal.categories.type === 'learning' ? 'default' : 'secondary'}
                          className="mb-2"
                        >
                          {goal.categories.name}
                        </Badge>
                      )}
                    </div>
                  </div>
                  
                  {/* 作成者情報 */}
                  <div className="flex items-center space-x-2 text-sm text-gray-600">
                    {goal.users?.avatar_url ? (
                      <img
                        src={goal.users.avatar_url}
                        alt={goal.users.nickname}
                        className="w-6 h-6 rounded-full object-cover"
                      />
                    ) : (
                      <UserIcon className="w-6 h-6 text-gray-400" />
                    )}
                    <span>{goal.users?.nickname || 'Unknown User'}</span>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* 説明 */}
                  {goal.description && (
                    <p className="text-gray-700 text-sm line-clamp-3">
                      {goal.description}
                    </p>
                  )}

                  {/* 期間情報 */}
                  <div className="flex items-center text-sm text-gray-600">
                    <Calendar className="w-4 h-4 mr-1" />
                    <span>{duration}日間の目標</span>
                  </div>

                  {/* 人気度 */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleLikeTemplate(goal.id)}
                        disabled={loading === goal.id}
                        className={isLiked ? 'text-pink-600' : 'text-gray-600'}
                      >
                        <Heart className={`w-4 h-4 mr-1 ${isLiked ? 'fill-current' : ''}`} />
                        ボクもやってみる！
                      </Button>
                      {likesCount > 0 && (
                        <span className="text-sm text-gray-500">
                          {likesCount}人
                        </span>
                      )}
                    </div>
                  </div>

                  {/* アクションボタン */}
                  <div className="pt-4 border-t">
                    <Button
                      onClick={() => handleUseTemplate(goal)}
                      disabled={loading === goal.id}
                      className="w-full"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      {loading === goal.id ? '処理中...' : 'この目標を使用する'}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}