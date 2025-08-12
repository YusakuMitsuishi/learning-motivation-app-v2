'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Progress } from '@/components/ui/progress'
import { User } from '@supabase/supabase-js'
import { 
  Target, 
  Calendar, 
  Clock,
  BookOpen,
  BarChart3,
  Save,
  ArrowLeft,
  ExternalLink,
  CheckCircle,
  AlertCircle
} from 'lucide-react'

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

interface Record {
  id: string
  content: string
  progress_rate: number | null
  duration_minutes: number | null
  material_name: string | null
  material_url: string | null
  record_date: string
  created_at: string
}

interface NewRecordClientProps {
  user: User
  goal: Goal
  existingRecord?: Record | null
  isEditMode?: boolean
}

export default function NewRecordClient({ user, goal, existingRecord, isEditMode = false }: NewRecordClientProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  
  // URLパラメータから時間情報を取得
  const durationFromTimer = searchParams.get('duration')
  const startTimeParam = searchParams.get('startTime')
  const endTimeParam = searchParams.get('endTime')
  
  // 打刻モードからの時間を計算
  const calculateTimerDuration = () => {
    if (durationFromTimer) {
      return durationFromTimer
    }
    
    if (startTimeParam && endTimeParam) {
      const startTime = new Date(startTimeParam)
      const endTime = new Date(endTimeParam)
      const diffMs = endTime.getTime() - startTime.getTime()
      const minutes = Math.ceil(diffMs / (1000 * 60))
      return minutes.toString()
    }
    
    return existingRecord?.duration_minutes?.toString() || ''
  }
  
  const [formData, setFormData] = useState({
    content: existingRecord?.content || '',
    progress_rate: existingRecord?.progress_rate?.toString() || '',
    duration_minutes: calculateTimerDuration(),
    material_name: existingRecord?.material_name || '',
    material_url: existingRecord?.material_url || '',
    record_date: existingRecord?.record_date || new Date().toISOString().split('T')[0]
  })

  // Amazon検索リンク生成
  const generateAmazonLink = (query: string) => {
    const encodedQuery = encodeURIComponent(query)
    return `https://www.amazon.co.jp/s?k=${encodedQuery}&tag=your-associate-tag`
  }

  // フォーム送信
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      // バリデーション
      if (!formData.content.trim()) {
        throw new Error('取り組み内容を入力してください')
      }

      if (formData.progress_rate && (parseFloat(formData.progress_rate) < 0 || parseFloat(formData.progress_rate) > 100)) {
        throw new Error('進捗率は0〜100の範囲で入力してください')
      }

      if (formData.duration_minutes && parseFloat(formData.duration_minutes) < 0) {
        throw new Error('時間は0以上で入力してください')
      }

      const recordData = {
        goal_id: goal.id,
        user_id: user.id,
        content: formData.content.trim(),
        progress_rate: formData.progress_rate ? parseFloat(formData.progress_rate) : null,
        duration_minutes: formData.duration_minutes ? parseInt(formData.duration_minutes) : null,
        material_name: formData.material_name.trim() || null,
        material_url: formData.material_url.trim() || null,
        record_date: formData.record_date
      }

      if (existingRecord) {
        // 更新
        const { error } = await supabase
          .from('records')
          .update(recordData)
          .eq('id', existingRecord.id)
        
        if (error) throw error
        setMessage('記録を更新しました。')
      } else {
        // 新規作成
        const { error } = await supabase
          .from('records')
          .insert(recordData)
        
        if (error) throw error
        setMessage('記録を追加しました。')
      }

      setTimeout(() => {
        router.push(`/goals/${goal.id}`)
      }, 1500)

    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP')
  }

  // 目標期間の進捗計算
  const calculateTimeProgress = () => {
    const startDate = new Date(goal.start_date)
    const endDate = new Date(goal.end_date)
    const currentDate = new Date()
    
    const totalDuration = endDate.getTime() - startDate.getTime()
    const currentDuration = currentDate.getTime() - startDate.getTime()
    
    const progress = (currentDuration / totalDuration) * 100
    return Math.max(0, Math.min(100, Math.round(progress)))
  }

  const timeProgress = calculateTimeProgress()

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          戻る
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">
          {existingRecord ? (isEditMode ? '記録を編集' : '今日の記録を編集') : '新しい記録を追加'}
        </h2>
      </div>

      {/* 目標情報 */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <CardTitle className="text-xl">{goal.title}</CardTitle>
                {goal.categories && (
                  <Badge variant={goal.categories.type === 'learning' ? 'default' : 'secondary'}>
                    {goal.categories.name}
                  </Badge>
                )}
              </div>
              {goal.description && (
                <CardDescription className="text-base">
                  {goal.description}
                </CardDescription>
              )}
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">
                {formatDate(goal.start_date)} 〜 {formatDate(goal.end_date)}
              </p>
              <div className="flex items-center mt-1">
                <span className="text-xs text-gray-500 mr-2">進捗</span>
                <div className="w-20">
                  <Progress value={timeProgress} className="h-2" />
                </div>
                <span className="text-xs text-gray-500 ml-2">{timeProgress}%</span>
              </div>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* 記録状態の通知 */}
      {existingRecord && !isEditMode && (
        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="pt-4">
            <div className="flex items-center space-x-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <p className="text-amber-800">
                今日の記録は既に存在します。編集して更新してください。
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 打刻モードからの通知 */}
      {(durationFromTimer || (startTimeParam && endTimeParam)) && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="pt-4">
            <div className="flex items-center space-x-2">
              <Clock className="w-5 h-5 text-blue-600" />
              <p className="text-blue-800">
                打刻モードから記録を作成しています。取り組み時間が自動入力されました。
                {startTimeParam && endTimeParam && (
                  <span className="block text-sm mt-1">
                    開始: {new Date(startTimeParam).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })} 〜 
                    終了: {new Date(endTimeParam).toLocaleTimeString('ja-JP', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                )}
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* 記録フォーム */}
      <Card>
        <CardHeader>
          <CardTitle>記録の詳細</CardTitle>
          <CardDescription>
            今日取り組んだ内容を記録しましょう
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
                placeholder="例：英単語100個を覚えた、数学の問題集を2章進めた、10km走った など"
                rows={4}
                required
                maxLength={1000}
              />
              <p className="text-sm text-gray-500">
                具体的な取り組み内容を記録してください（1000文字以内）
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* 進捗率 */}
              <div className="space-y-2">
                <Label htmlFor="progress_rate">全体目標に対する進捗率（%）</Label>
                <Input
                  id="progress_rate"
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  value={formData.progress_rate}
                  onChange={(e) => setFormData({ ...formData, progress_rate: e.target.value })}
                  placeholder="例：25.5"
                />
                <p className="text-sm text-gray-500">
                  目標全体に対する現在の進捗（0〜100%）
                </p>
              </div>

              {/* 取り組み時間 */}
              <div className="space-y-2">
                <Label htmlFor="duration_minutes">取り組み時間（分）</Label>
                <Input
                  id="duration_minutes"
                  type="number"
                  min="0"
                  value={formData.duration_minutes}
                  onChange={(e) => setFormData({ ...formData, duration_minutes: e.target.value })}
                  placeholder="例：120"
                />
                <p className="text-sm text-gray-500">
                  今日の取り組み時間（分単位）
                </p>
              </div>
            </div>

            {/* 使用教材 */}
            <div className="space-y-2">
              <Label htmlFor="material_name">使用した教材・コンテンツ名</Label>
              <Input
                id="material_name"
                value={formData.material_name}
                onChange={(e) => setFormData({ ...formData, material_name: e.target.value })}
                placeholder="例：新TOEIC TEST 出る単特急 金のフレーズ"
                maxLength={200}
              />
              <p className="text-sm text-gray-500">
                使用した本・アプリ・動画などの名前
              </p>
            </div>

            {/* 教材URL */}
            <div className="space-y-2">
              <Label htmlFor="material_url">教材のリンク</Label>
              <Input
                id="material_url"
                type="url"
                value={formData.material_url}
                onChange={(e) => setFormData({ ...formData, material_url: e.target.value })}
                placeholder="https://..."
              />
              <div className="flex items-center space-x-2 text-sm text-gray-500">
                <span>教材のURLを入力してください。</span>
                {formData.material_name && (
                  <a
                    href={generateAmazonLink(formData.material_name)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:text-blue-800 flex items-center"
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    Amazonで検索
                  </a>
                )}
              </div>
            </div>

            {/* ボタン */}
            <div className="flex space-x-4">
              <Button type="submit" disabled={loading}>
                <Save className="w-4 h-4 mr-2" />
                {loading ? (existingRecord ? '更新中...' : '記録中...') : (existingRecord ? '記録を更新' : '記録を保存')}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => router.back()}
              >
                キャンセル
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {/* メッセージ表示 */}
      {message && (
        <Card className={message.includes('エラー') ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}>
          <CardContent className="pt-4">
            <div className="flex items-center space-x-2">
              {message.includes('エラー') ? (
                <AlertCircle className="w-5 h-5 text-red-600" />
              ) : (
                <CheckCircle className="w-5 h-5 text-green-600" />
              )}
              <p className={message.includes('エラー') ? 'text-red-800' : 'text-green-800'}>
                {message}
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}