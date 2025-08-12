'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Slider } from '@/components/ui/slider'
import { Checkbox } from '@/components/ui/checkbox'
import { User } from '@supabase/supabase-js'
import { ArrowLeft, Clock, Target, Trophy } from 'lucide-react'
import { checkBadgeConditions } from '@/lib/badges'
import { useToast } from '@/hooks/use-toast'

interface Goal {
  id: string
  title: string
}

interface Record {
  id: string
  content: string
  materials: string | null
  progress_rate: number | null
  duration_minutes: number | null
  record_date: string
  is_public: boolean
}

interface RecordFormProps {
  user: User
  goal: Goal
  record?: Record | null
  onClose: () => void
  onSuccess: () => void
}

export default function RecordForm({ user, goal, record, onClose, onSuccess }: RecordFormProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const { toast } = useToast()
  
  const [formData, setFormData] = useState({
    content: record?.content || '',
    materials: record?.materials || '',
    progress_rate: record?.progress_rate || 0,
    duration_minutes: record?.duration_minutes || 0,
    record_date: record?.record_date || new Date().toISOString().split('T')[0],
    is_public: record?.is_public ?? true,
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      const recordData = {
        user_id: user.id,
        goal_id: goal.id,
        content: formData.content,
        materials: formData.materials || null,
        progress_rate: formData.progress_rate > 0 ? formData.progress_rate : null,
        duration_minutes: formData.duration_minutes > 0 ? formData.duration_minutes : null,
        record_date: formData.record_date,
        is_public: formData.is_public,
      }

      if (record) {
        // 既存記録の更新
        const { error } = await supabase
          .from('records')
          .update(recordData)
          .eq('id', record.id)

        if (error) throw error
      } else {
        // 新規記録の作成
        const { error } = await supabase
          .from('records')
          .insert(recordData)

        if (error) throw error
      }

      // 新規記録の場合はバッジ条件をチェック
      if (!record) {
        try {
          const newBadges = await checkBadgeConditions(user.id)
          if (newBadges.length > 0) {
            newBadges.forEach(badge => {
              toast({
                title: "🏆 新しいバッジを獲得しました！",
                description: `「${badge.name}」を獲得！${badge.description}`,
                variant: "success",
              })
            })
          }
        } catch (error) {
          console.error('Badge check failed:', error)
          // バッジチェックのエラーは記録保存には影響させない
        }
      }

      onSuccess()
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const formatTime = (minutes: number) => {
    if (minutes === 0) return '0分'
    if (minutes < 60) return `${minutes}分`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}時間${mins}分` : `${hours}時間`
  }

  return (
    <div className="space-y-6">
      {/* 戻るボタン */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={onClose}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          戻る
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">
          {record ? '記録を編集' : '新しい記録を投稿'}
        </h2>
      </div>

      {/* 目標情報 */}
      <Card className="bg-blue-50 border-blue-200">
        <CardContent className="pt-4">
          <div className="flex items-center">
            <Target className="w-5 h-5 text-blue-600 mr-2" />
            <span className="font-medium text-blue-800">目標: {goal.title}</span>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>記録内容</CardTitle>
          <CardDescription>
            今日取り組んだ内容を詳しく記録しましょう。具体的に書くことで継続のモチベーションになります。
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* 記録日 */}
            <div className="space-y-2">
              <Label htmlFor="record_date">記録日 *</Label>
              <Input
                id="record_date"
                type="date"
                value={formData.record_date}
                onChange={(e) => setFormData({ ...formData, record_date: e.target.value })}
                required
              />
            </div>

            {/* 取り組み内容 */}
            <div className="space-y-2">
              <Label htmlFor="content">今日取り組んだ内容 *</Label>
              <Textarea
                id="content"
                value={formData.content}
                onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                placeholder="例：英語のリスニング練習を30分行いました。TED Talksを3本視聴し、シャドーイングも実践。特に医療系の専門用語が難しかったですが、徐々に慣れてきました。"
                rows={5}
                required
              />
              <p className="text-sm text-gray-500">
                具体的な取り組み内容、感想、学んだこと、改善点などを記録してください
              </p>
            </div>

            {/* 使用教材 */}
            <div className="space-y-2">
              <Label htmlFor="materials">使用した教材・コンテンツ</Label>
              <Input
                id="materials"
                type="text"
                value={formData.materials}
                onChange={(e) => setFormData({ ...formData, materials: e.target.value })}
                placeholder="例：TOEIC公式問題集、Duolingo、YouTube動画など"
              />
              <p className="text-sm text-gray-500">
                使用した本、アプリ、動画、コースなどの名前を記録してください
              </p>
            </div>

            {/* 進捗率 */}
            <div className="space-y-4">
              <Label>全体目標に対する進捗率: {formData.progress_rate}%</Label>
              <div className="px-3">
                <Slider
                  value={[formData.progress_rate]}
                  onValueChange={(value) => setFormData({ ...formData, progress_rate: value[0] })}
                  max={100}
                  step={5}
                  className="w-full"
                />
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>0%</span>
                <span>50%</span>
                <span>100%</span>
              </div>
              <p className="text-sm text-gray-500">
                目標全体に対してどのくらい進んだと感じるかスライダーで設定してください
              </p>
            </div>

            {/* 取り組み時間 */}
            <div className="space-y-4">
              <Label>今日の取り組み時間: {formatTime(formData.duration_minutes)}</Label>
              <div className="px-3">
                <Slider
                  value={[formData.duration_minutes]}
                  onValueChange={(value) => setFormData({ ...formData, duration_minutes: value[0] })}
                  max={480} // 8時間
                  step={15}
                  className="w-full"
                />
              </div>
              <div className="flex justify-between text-sm text-gray-500">
                <span>0分</span>
                <span>2時間</span>
                <span>4時間</span>
                <span>8時間</span>
              </div>
              <p className="text-sm text-gray-500">
                実際に取り組んだ時間をスライダーで設定してください（15分単位）
              </p>
            </div>

            {/* 公開設定 */}
            <div className="space-y-2">
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="is_public"
                  checked={formData.is_public}
                  onCheckedChange={(checked) => 
                    setFormData({ ...formData, is_public: checked as boolean })
                  }
                />
                <Label htmlFor="is_public">この記録を公開する</Label>
              </div>
              <p className="text-sm text-gray-500">
                公開した記録は他のユーザーから見ることができ、「がんばってるね」をもらえます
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
                {loading ? '保存中...' : (record ? '更新' : '投稿')}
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