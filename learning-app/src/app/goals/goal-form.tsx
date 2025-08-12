'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Checkbox } from '@/components/ui/checkbox'
import { User } from '@supabase/supabase-js'
import { ArrowLeft } from 'lucide-react'

interface Goal {
  id: string
  title: string
  description: string | null
  start_date: string
  end_date: string
  is_public: boolean
  is_template: boolean
  category_id: string | null
}

interface Category {
  id: string
  name: string
  type: 'learning' | 'exercise'
  is_predefined: boolean
}

interface GoalFormProps {
  user: User
  categories: Category[]
  goal?: Goal | null
  onClose: () => void
  onSuccess: () => void
}

export default function GoalForm({ user, categories, goal, onClose, onSuccess }: GoalFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  
  const [formData, setFormData] = useState({
    title: goal?.title || '',
    description: goal?.description || '',
    category_id: goal?.category_id || 'none',
    start_date: goal?.start_date || new Date().toISOString().split('T')[0],
    end_date: goal?.end_date || '',
    is_public: goal?.is_public ?? true,
    is_template: goal?.is_template ?? false,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      // バリデーション
      if (new Date(formData.end_date) <= new Date(formData.start_date)) {
        throw new Error('終了日は開始日より後の日付を選択してください')
      }

      const goalData = {
        user_id: user.id,
        title: formData.title,
        description: formData.description || null,
        category_id: formData.category_id === 'none' ? null : formData.category_id,
        start_date: formData.start_date,
        end_date: formData.end_date,
        is_public: formData.is_public,
        is_template: formData.is_template,
      }

      if (goal) {
        // 既存目標の更新
        const { error } = await supabase
          .from('goals')
          .update(goalData)
          .eq('id', goal.id)

        if (error) throw error
      } else {
        // 新規目標の作成
        const { error } = await supabase
          .from('goals')
          .insert(goalData)

        if (error) throw error
      }

      onSuccess()
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const learningCategories = categories.filter(cat => cat.type === 'learning')
  const exerciseCategories = categories.filter(cat => cat.type === 'exercise')

  return (
    <div className="space-y-6">
      {/* 戻るボタン */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={onClose}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          戻る
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">
          {goal ? '目標を編集' : '新しい目標を作成'}
        </h2>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>目標設定</CardTitle>
          <CardDescription>
            継続的に取り組む目標を設定しましょう。具体的で測定可能な目標にすることをお勧めします。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* タイトル */}
            <div className="space-y-2">
              <Label htmlFor="title">目標タイトル *</Label>
              <Input
                id="title"
                type="text"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="例：3ヶ月でTOEIC800点を目指す"
                required
                maxLength={200}
              />
              <p className="text-sm text-gray-500">
                具体的で分かりやすいタイトルをつけましょう（最大200文字）
              </p>
            </div>

            {/* 説明 */}
            <div className="space-y-2">
              <Label htmlFor="description">詳細説明</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="目標の詳細、取り組み方法、成功の基準などを記述してください"
                rows={4}
              />
              <p className="text-sm text-gray-500">
                目標の背景や具体的な取り組み方法を記述してください（オプション）
              </p>
            </div>

            {/* カテゴリ選択 */}
            <div className="space-y-2">
              <Label htmlFor="category">カテゴリ</Label>
              <Select 
                value={formData.category_id} 
                onValueChange={(value) => setFormData({ ...formData, category_id: value })}
              >
                <SelectTrigger>
                  <SelectValue placeholder="カテゴリを選択してください" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">カテゴリなし</SelectItem>
                  
                  {/* 学習カテゴリ */}
                  {learningCategories.length > 0 && (
                    <>
                      <div className="px-2 py-1 text-xs font-medium text-gray-500 bg-gray-50">
                        学習分野
                      </div>
                      {learningCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                  
                  {/* 運動カテゴリ */}
                  {exerciseCategories.length > 0 && (
                    <>
                      <div className="px-2 py-1 text-xs font-medium text-gray-500 bg-gray-50">
                        運動分野
                      </div>
                      {exerciseCategories.map((category) => (
                        <SelectItem key={category.id} value={category.id}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </>
                  )}
                </SelectContent>
              </Select>
            </div>

            {/* 期間設定 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="start_date">開始日 *</Label>
                <Input
                  id="start_date"
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="end_date">終了日 *</Label>
                <Input
                  id="end_date"
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  required
                />
              </div>
            </div>

            {/* 公開設定 */}
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_public"
                  checked={formData.is_public}
                  onCheckedChange={(checked) => 
                    setFormData({ ...formData, is_public: checked as boolean })
                  }
                />
                <Label htmlFor="is_public">この目標を公開する</Label>
              </div>
              <p className="text-sm text-gray-500">
                公開した目標は他のユーザーからも見ることができ、励ましをもらえます
              </p>

              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_template"
                  checked={formData.is_template}
                  onCheckedChange={(checked) => 
                    setFormData({ ...formData, is_template: checked as boolean })
                  }
                />
                <Label htmlFor="is_template">この目標をテンプレートとして提供する</Label>
              </div>
              <p className="text-sm text-gray-500">
                他のユーザーがこの目標計画を参考にできるようになります
              </p>
            </div>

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

            {/* ボタン */}
            <div className="flex space-x-4">
              <Button type="submit" disabled={loading}>
                {loading ? '保存中...' : (goal ? '更新' : '作成')}
              </Button>
              <Button type="button" variant="outline" onClick={onClose}>
                キャンセル
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  )
}