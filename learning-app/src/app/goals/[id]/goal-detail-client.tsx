'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { Progress } from '@/components/ui/progress'
import { User } from '@supabase/supabase-js'
import { 
  Target, 
  Calendar, 
  Plus, 
  CheckCircle, 
  Clock,
  Edit,
  Trash2,
  BookOpen,
  BarChart3,
  Save,
  X,
  ExternalLink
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

interface Milestone {
  id: string
  goal_id: string
  title: string
  description: string | null
  target_value: number | null
  target_unit: string | null
  current_value: number
  is_completed: boolean
  due_date: string | null
  order_index: number
  created_at: string
  completed_at: string | null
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

interface GoalDetailClientProps {
  user: User
  goal: Goal
  milestones: Milestone[]
  recentRecords: Record[]
}

export default function GoalDetailClient({ 
  user, 
  goal, 
  milestones, 
  recentRecords 
}: GoalDetailClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [showMilestoneForm, setShowMilestoneForm] = useState(false)
  const [editingMilestone, setEditingMilestone] = useState<Milestone | null>(null)
  
  const [milestoneForm, setMilestoneForm] = useState({
    title: '',
    description: '',
    target_value: '',
    target_unit: '',
    due_date: ''
  })

  // 目標の進捗計算
  const calculateGoalProgress = () => {
    if (milestones.length === 0) return 0
    const completedCount = milestones.filter(m => m.is_completed).length
    return Math.round((completedCount / milestones.length) * 100)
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

  // マイルストーン作成・編集
  const handleSaveMilestone = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading('milestone')

    try {
      const milestoneData = {
        goal_id: goal.id,
        title: milestoneForm.title,
        description: milestoneForm.description || null,
        target_value: milestoneForm.target_value ? parseFloat(milestoneForm.target_value) : null,
        target_unit: milestoneForm.target_unit || null,
        due_date: milestoneForm.due_date || null,
        order_index: editingMilestone ? editingMilestone.order_index : milestones.length
      }

      if (editingMilestone) {
        // 更新
        const { error } = await supabase
          .from('milestones')
          .update(milestoneData)
          .eq('id', editingMilestone.id)
        
        if (error) throw error
        setMessage('マイルストーンを更新しました。')
      } else {
        // 新規作成
        const { error } = await supabase
          .from('milestones')
          .insert(milestoneData)
        
        if (error) throw error
        setMessage('マイルストーンを作成しました。')
      }

      // フォームリセット
      setMilestoneForm({
        title: '',
        description: '',
        target_value: '',
        target_unit: '',
        due_date: ''
      })
      setShowMilestoneForm(false)
      setEditingMilestone(null)
      
      // ページ再読み込み
      window.location.reload()
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(null)
    }
  }

  // マイルストーン完了切り替え
  const toggleMilestoneCompletion = async (milestone: Milestone) => {
    setLoading(milestone.id)

    try {
      const { error } = await supabase
        .from('milestones')
        .update({ 
          is_completed: !milestone.is_completed,
          current_value: milestone.target_value || milestone.current_value
        })
        .eq('id', milestone.id)
      
      if (error) throw error
      
      window.location.reload()
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(null)
    }
  }

  // マイルストーン削除
  const deleteMilestone = async (milestoneId: string) => {
    if (!confirm('このマイルストーンを削除しますか？')) return

    setLoading(milestoneId)

    try {
      const { error } = await supabase
        .from('milestones')
        .delete()
        .eq('id', milestoneId)
      
      if (error) throw error
      
      setMessage('マイルストーンを削除しました。')
      window.location.reload()
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(null)
    }
  }

  // マイルストーン編集フォーム開始
  const startEditMilestone = (milestone: Milestone) => {
    setEditingMilestone(milestone)
    setMilestoneForm({
      title: milestone.title,
      description: milestone.description || '',
      target_value: milestone.target_value?.toString() || '',
      target_unit: milestone.target_unit || '',
      due_date: milestone.due_date || ''
    })
    setShowMilestoneForm(true)
  }

  // 記録削除
  const deleteRecord = async (recordId: string) => {
    if (!confirm('この記録を削除しますか？')) return

    setLoading(recordId)

    try {
      const { error } = await supabase
        .from('records')
        .delete()
        .eq('id', recordId)
      
      if (error) throw error
      
      setMessage('記録を削除しました。')
      window.location.reload()
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(null)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('ja-JP')
  }

  const formatTime = (minutes: number | null) => {
    if (!minutes) return 'なし'
    if (minutes < 60) return `${minutes}分`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}時間${mins}分` : `${hours}時間`
  }

  const goalProgress = calculateGoalProgress()
  const timeProgress = calculateTimeProgress()

  return (
    <div className="space-y-6">
      {/* 目標ヘッダー */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center space-x-3 mb-2">
                <CardTitle className="text-2xl">{goal.title}</CardTitle>
                {goal.categories && (
                  <Badge variant={goal.categories.type === 'learning' ? 'default' : 'secondary'}>
                    {goal.categories.name}
                  </Badge>
                )}
              </div>
              {goal.description && (
                <CardDescription className="text-base mt-2">
                  {goal.description}
                </CardDescription>
              )}
            </div>
            <div className="flex space-x-2">
              <Button
                onClick={() => router.push(`/goals/${goal.id}/records/new`)}
              >
                <Plus className="w-4 h-4 mr-2" />
                記録追加
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* 期間情報 */}
            <div className="space-y-2">
              <h3 className="font-medium flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                目標期間
              </h3>
              <p className="text-sm text-gray-600">
                {formatDate(goal.start_date)} 〜 {formatDate(goal.end_date)}
              </p>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>時間経過</span>
                  <span>{timeProgress}%</span>
                </div>
                <Progress value={timeProgress} className="h-2" />
              </div>
            </div>

            {/* マイルストーン進捗 */}
            <div className="space-y-2">
              <h3 className="font-medium flex items-center">
                <Target className="w-4 h-4 mr-2" />
                マイルストーン進捗
              </h3>
              <p className="text-sm text-gray-600">
                {milestones.filter(m => m.is_completed).length} / {milestones.length} 完了
              </p>
              <div className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>達成率</span>
                  <span>{goalProgress}%</span>
                </div>
                <Progress value={goalProgress} className="h-2" />
              </div>
            </div>

            {/* 統計情報 */}
            <div className="space-y-2">
              <h3 className="font-medium flex items-center">
                <BarChart3 className="w-4 h-4 mr-2" />
                記録統計
              </h3>
              <p className="text-sm text-gray-600">
                総記録数: {recentRecords.length}件
              </p>
              {recentRecords.length > 0 && (
                <p className="text-sm text-gray-600">
                  最新記録: {formatDate(recentRecords[0].record_date)}
                </p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* マイルストーン管理 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>マイルストーン</CardTitle>
            <Button onClick={() => setShowMilestoneForm(true)}>
              <Plus className="w-4 h-4 mr-2" />
              マイルストーン追加
            </Button>
          </div>
          <CardDescription>
            目標達成に向けた中間ステップを設定しましょう
          </CardDescription>
        </CardHeader>
        <CardContent>
          {/* マイルストーン一覧 */}
          {milestones.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Target className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>まだマイルストーンがありません</p>
              <p className="text-sm">「マイルストーン追加」ボタンから作成してください</p>
            </div>
          ) : (
            <div className="space-y-4">
              {milestones.map((milestone, index) => (
                <div
                  key={milestone.id}
                  className={`p-4 border rounded-lg transition-all ${
                    milestone.is_completed 
                      ? 'bg-green-50 border-green-200' 
                      : 'bg-white border-gray-200'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3 flex-1">
                      <Checkbox
                        checked={milestone.is_completed}
                        onCheckedChange={() => toggleMilestoneCompletion(milestone)}
                        disabled={loading === milestone.id}
                        className="mt-1"
                      />
                      <div className="flex-1">
                        <h4 className={`font-medium ${milestone.is_completed ? 'line-through text-gray-500' : ''}`}>
                          {milestone.title}
                        </h4>
                        {milestone.description && (
                          <p className="text-sm text-gray-600 mt-1">
                            {milestone.description}
                          </p>
                        )}
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                          {milestone.target_value && (
                            <span>
                              目標: {milestone.target_value}{milestone.target_unit}
                            </span>
                          )}
                          {milestone.due_date && (
                            <span className="flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              期限: {formatDate(milestone.due_date)}
                            </span>
                          )}
                          {milestone.completed_at && (
                            <span className="flex items-center text-green-600">
                              <CheckCircle className="w-3 h-3 mr-1" />
                              完了: {formatDate(milestone.completed_at)}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                    <div className="flex space-x-1 ml-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => startEditMilestone(milestone)}
                        disabled={loading === milestone.id}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteMilestone(milestone.id)}
                        disabled={loading === milestone.id}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* マイルストーン作成・編集フォーム */}
      {showMilestoneForm && (
        <Card>
          <CardHeader>
            <CardTitle>
              {editingMilestone ? 'マイルストーン編集' : 'マイルストーン作成'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSaveMilestone} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* タイトル */}
                <div className="space-y-2">
                  <Label htmlFor="milestone_title">タイトル *</Label>
                  <Input
                    id="milestone_title"
                    value={milestoneForm.title}
                    onChange={(e) => setMilestoneForm({ ...milestoneForm, title: e.target.value })}
                    placeholder="例：問題集を2章進める"
                    required
                    maxLength={200}
                  />
                </div>

                {/* 期限 */}
                <div className="space-y-2">
                  <Label htmlFor="milestone_due_date">期限</Label>
                  <Input
                    id="milestone_due_date"
                    type="date"
                    value={milestoneForm.due_date}
                    onChange={(e) => setMilestoneForm({ ...milestoneForm, due_date: e.target.value })}
                  />
                </div>
              </div>

              {/* 説明 */}
              <div className="space-y-2">
                <Label htmlFor="milestone_description">説明</Label>
                <Textarea
                  id="milestone_description"
                  value={milestoneForm.description}
                  onChange={(e) => setMilestoneForm({ ...milestoneForm, description: e.target.value })}
                  placeholder="マイルストーンの詳細な説明"
                  rows={3}
                />
              </div>

              {/* 数値目標 */}
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="milestone_target_value">目標値</Label>
                  <Input
                    id="milestone_target_value"
                    type="number"
                    step="0.01"
                    value={milestoneForm.target_value}
                    onChange={(e) => setMilestoneForm({ ...milestoneForm, target_value: e.target.value })}
                    placeholder="例：2"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="milestone_target_unit">単位</Label>
                  <Input
                    id="milestone_target_unit"
                    value={milestoneForm.target_unit}
                    onChange={(e) => setMilestoneForm({ ...milestoneForm, target_unit: e.target.value })}
                    placeholder="例：章、時間、回"
                  />
                </div>
              </div>

              {/* ボタン */}
              <div className="flex space-x-4">
                <Button type="submit" disabled={loading === 'milestone'}>
                  <Save className="w-4 h-4 mr-2" />
                  {loading === 'milestone' ? '保存中...' : '保存'}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    setShowMilestoneForm(false)
                    setEditingMilestone(null)
                    setMilestoneForm({
                      title: '',
                      description: '',
                      target_value: '',
                      target_unit: '',
                      due_date: ''
                    })
                  }}
                >
                  <X className="w-4 h-4 mr-2" />
                  キャンセル
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}

      {/* 記録一覧 */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>記録一覧</CardTitle>
            <Button 
              variant="outline"
              onClick={() => router.push(`/goals/${goal.id}/records/new`)}
            >
              <Plus className="w-4 h-4 mr-2" />
              記録追加
            </Button>
          </div>
          <CardDescription>
            これまでの取り組み記録（{recentRecords.length}件）
          </CardDescription>
        </CardHeader>
        <CardContent>
          {recentRecords.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <BarChart3 className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>まだ記録がありません</p>
              <p className="text-sm mb-4">記録を追加して進捗を記録しましょう</p>
              <Button onClick={() => router.push(`/goals/${goal.id}/records/new`)}>
                <Plus className="w-4 h-4 mr-2" />
                最初の記録を追加
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {recentRecords.map((record) => (
                <div
                  key={record.id}
                  className="p-4 border rounded-lg bg-white"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="font-medium">{formatDate(record.record_date)}</span>
                      {record.progress_rate && (
                        <Badge variant="outline">
                          進捗 {record.progress_rate}%
                        </Badge>
                      )}
                    </div>
                    <div className="flex space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => router.push(`/goals/${goal.id}/records/new?edit=${record.id}`)}
                        title="編集"
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => deleteRecord(record.id)}
                        disabled={loading === record.id}
                        className="text-red-600 hover:text-red-700"
                        title="削除"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                  
                  <p className="text-gray-800 mb-3">{record.content}</p>
                  
                  {(record.material_name || record.duration_minutes) && (
                    <div className="flex items-center space-x-4 text-sm text-gray-600">
                      {record.material_name && (
                        <div className="flex items-center">
                          <BookOpen className="w-4 h-4 mr-1" />
                          教材: {record.material_url ? (
                            <a 
                              href={record.material_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 underline ml-1 flex items-center"
                            >
                              {record.material_name}
                              <ExternalLink className="w-3 h-3 ml-1" />
                            </a>
                          ) : (
                            <span className="ml-1">{record.material_name}</span>
                          )}
                        </div>
                      )}
                      {record.duration_minutes && (
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          時間: {formatTime(record.duration_minutes)}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* メッセージ表示 */}
      {message && (
        <Card className={message.includes('エラー') ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}>
          <CardContent className="pt-4">
            <p className={message.includes('エラー') ? 'text-red-800' : 'text-green-800'}>
              {message}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}