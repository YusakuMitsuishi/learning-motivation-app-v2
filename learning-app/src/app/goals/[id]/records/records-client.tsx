'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { User } from '@supabase/supabase-js'
import { Plus, Calendar, Clock, Target, ArrowLeft, Edit, Trash2 } from 'lucide-react'
import RecordForm from './record-form'

interface Goal {
  id: string
  title: string
  description: string | null
  start_date: string
  end_date: string
  categories?: {
    name: string
    type: 'learning' | 'exercise'
  } | null
}

interface Record {
  id: string
  content: string
  material_name: string | null
  material_url: string | null
  progress_rate: number | null
  duration_minutes: number | null
  record_date: string
  created_at: string
}

interface RecordsClientProps {
  user: User
  goal: Goal
  records: Record[]
}

export default function RecordsClient({ user, goal, records }: RecordsClientProps) {
  const supabase = createClient()
  const [showForm, setShowForm] = useState(false)
  const [editingRecord, setEditingRecord] = useState<Record | null>(null)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')

  const handleDeleteRecord = async (recordId: string) => {
    if (!confirm('この記録を削除しますか？')) {
      return
    }

    setLoading(true)
    try {
      const { error } = await supabase
        .from('records')
        .delete()
        .eq('id', recordId)

      if (error) throw error
      
      setMessage('記録を削除しました。')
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

  const formatTime = (minutes: number | null) => {
    if (!minutes) return 'なし'
    if (minutes < 60) return `${minutes}分`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}時間${mins}分` : `${hours}時間`
  }

  const getTodayRecord = () => {
    const today = new Date().toISOString().split('T')[0]
    return records.find(record => record.record_date === today)
  }

  const todayRecord = getTodayRecord()

  if (showForm || editingRecord) {
    return (
      <RecordForm 
        user={user}
        goal={goal}
        record={editingRecord}
        onClose={() => {
          setShowForm(false)
          setEditingRecord(null)
        }}
        onSuccess={() => {
          setShowForm(false)
          setEditingRecord(null)
          setMessage('記録を保存しました。')
          window.location.reload()
        }}
      />
    )
  }

  return (
    <div className="space-y-6">
      {/* 目標情報ヘッダー */}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between">
            <div>
              <CardTitle className="text-xl mb-2">{goal.title}</CardTitle>
              <div className="flex items-center space-x-2 mb-2">
                {goal.categories && (
                  <Badge variant={goal.categories.type === 'learning' ? 'default' : 'secondary'}>
                    {goal.categories.name}
                  </Badge>
                )}
                <Badge variant="outline">
                  {formatDate(goal.start_date)} - {formatDate(goal.end_date)}
                </Badge>
              </div>
              {goal.description && (
                <CardDescription className="mt-2">
                  {goal.description}
                </CardDescription>
              )}
            </div>
            <Button variant="ghost" onClick={() => window.history.back()}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              戻る
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* 今日の記録アクション */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle>今日の記録</CardTitle>
              <CardDescription>
                {new Date().toLocaleDateString('ja-JP')}の進捗を記録しましょう
              </CardDescription>
            </div>
            {todayRecord ? (
              <Button variant="outline" onClick={() => window.location.href = `/goals/${goal.id}/records/new`}>
                <Edit className="w-4 h-4 mr-2" />
                今日の記録を編集
              </Button>
            ) : (
              <Button onClick={() => window.location.href = `/goals/${goal.id}/records/new`}>
                <Plus className="w-4 h-4 mr-2" />
                今日の記録を投稿
              </Button>
            )}
          </div>
        </CardHeader>
        {todayRecord && (
          <CardContent>
            <div className="bg-green-50 p-4 rounded-lg">
              <div className="flex items-center mb-2">
                <Target className="w-4 h-4 text-green-600 mr-2" />
                <span className="text-green-800 font-medium">今日の記録済み</span>
              </div>
              <p className="text-sm text-green-700">
                {todayRecord.content.length > 100 
                  ? `${todayRecord.content.substring(0, 100)}...` 
                  : todayRecord.content
                }
              </p>
            </div>
          </CardContent>
        )}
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

      {/* 記録履歴 */}
      <Card>
        <CardHeader>
          <CardTitle>記録履歴</CardTitle>
          <CardDescription>
            これまでの取り組み記録（{records.length}件）
          </CardDescription>
        </CardHeader>
        <CardContent>
          {records.length === 0 ? (
            <div className="text-center py-8">
              <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                まだ記録がありません
              </h3>
              <p className="text-gray-600 mb-4">
                最初の記録を投稿して、継続的な取り組みを始めましょう
              </p>
              <Button onClick={() => window.location.href = `/goals/${goal.id}/records/new`}>
                <Plus className="w-4 h-4 mr-2" />
                記録を投稿
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {records.map((record) => (
                <div key={record.id} className="border rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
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
                        onClick={() => window.location.href = `/goals/${goal.id}/records/new?edit=${record.id}`}
                      >
                        <Edit className="w-4 h-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteRecord(record.id)}
                        disabled={loading}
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
                          <Target className="w-4 h-4 mr-1" />
                          教材: {record.material_url ? (
                            <a 
                              href={record.material_url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="text-blue-600 hover:text-blue-800 underline ml-1"
                            >
                              {record.material_name}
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
    </div>
  )
}