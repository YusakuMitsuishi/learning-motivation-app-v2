'use client'

import { useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Textarea } from '@/components/ui/textarea'
import { User } from '@supabase/supabase-js'
import { 
  Heart, 
  MessageCircle, 
  Clock, 
  Target, 
  Calendar, 
  Copy,
  ExternalLink,
  Send,
  BarChart3
} from 'lucide-react'
import { checkBadgeConditions } from '@/lib/badges'
import AppLayout from '@/components/layout/app-layout'

interface TimelineRecord {
  id: string
  content: string
  material_name: string | null
  material_url: string | null
  progress_rate: number | null
  duration_minutes: number | null
  record_date: string
  created_at: string
  users: {
    id: string
    nickname: string
    avatar_url: string | null
  } | null
  goals: {
    id: string
    title: string
    description: string | null
    is_template: boolean
    categories: {
      id: string
      name: string
      type: 'learning' | 'exercise'
    } | null
  } | null
}

interface LikeData {
  record_id: string
  user_id: string
  users: {
    nickname: string
  } | null
}

interface CommentData {
  record_id: string
  content: string
  created_at: string
  users: {
    nickname: string
  } | null
}

interface TimelineClientProps {
  user: User
  timelineRecords: TimelineRecord[]
  likesData: LikeData[]
  commentsData: CommentData[]
}

export default function TimelineClient({ 
  user, 
  timelineRecords, 
  likesData, 
  commentsData 
}: TimelineClientProps) {
  const supabase = createClient()
  const [loading, setLoading] = useState<string | null>(null)
  const [message, setMessage] = useState('')
  const [commentContents, setCommentContents] = useState<{ [key: string]: string }>({})
  const [showComments, setShowComments] = useState<{ [key: string]: boolean }>({})

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60))
    
    if (diffHours < 1) return '1時間以内'
    if (diffHours < 24) return `${diffHours}時間前`
    if (diffHours < 48) return '1日前'
    return date.toLocaleDateString('ja-JP')
  }

  const formatTime = (minutes: number | null) => {
    if (!minutes) return null
    if (minutes < 60) return `${minutes}分`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}時間${mins}分` : `${hours}時間`
  }

  const getLikesForRecord = (recordId: string) => {
    return likesData.filter(like => like.record_id === recordId)
  }

  const getCommentsForRecord = (recordId: string) => {
    return commentsData.filter(comment => comment.record_id === recordId)
  }

  const isLikedByUser = (recordId: string) => {
    return likesData.some(like => like.record_id === recordId && like.user_id === user.id)
  }

  const handleLike = async (recordId: string) => {
    if (loading) return
    setLoading(recordId)

    try {
      const record = timelineRecords.find(r => r.id === recordId)
      const isLiked = isLikedByUser(recordId)
      
      if (isLiked) {
        // いいねを削除
        const { error } = await supabase
          .from('likes')
          .delete()
          .eq('record_id', recordId)
          .eq('user_id', user.id)
        
        if (error) throw error
      } else {
        // いいねを追加
        const { error } = await supabase
          .from('likes')
          .insert({
            record_id: recordId,
            user_id: user.id
          })
        
        if (error) throw error
      }
      
      // バッジ条件をチェック（いいねを押した人とされた人両方）
      if (record?.users?.id) {
        try {
          await Promise.all([
            checkBadgeConditions(user.id), // いいねを押した人
            checkBadgeConditions(record.users.id) // いいねをもらった人
          ])
        } catch (error) {
          console.error('Badge check failed:', error)
        }
      }
      
      // ページを再読み込みして最新状態を取得
      window.location.reload()
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(null)
    }
  }

  const handleComment = async (recordId: string) => {
    const content = commentContents[recordId]
    if (!content?.trim() || loading) return
    
    setLoading(recordId)

    try {
      const { error } = await supabase
        .from('comments')
        .insert({
          record_id: recordId,
          user_id: user.id,
          content: content.trim()
        })
      
      if (error) throw error
      
      setCommentContents({ ...commentContents, [recordId]: '' })
      window.location.reload()
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(null)
    }
  }

  const handleUseTemplate = async (goal: TimelineRecord['goals']) => {
    if (!goal || loading) return
    setLoading(goal.id)

    try {
      // 目標作成ページにリダイレクト（テンプレートデータ付き）
      const templateData = {
        title: goal.title,
        description: goal.description,
        category_id: goal.categories?.id || null,
        is_template: false, // 利用者側はテンプレートではない
        is_public: true
      }
      
      const queryString = new URLSearchParams({
        template: JSON.stringify(templateData)
      }).toString()
      
      window.location.href = `/goals/new?${queryString}`
    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(null)
    }
  }

  return (
    <AppLayout user={user} title="タイムライン">
      <div className="space-y-6">
        {/* 説明カード */}
        <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-green-200">
          <CardHeader>
            <CardTitle className="text-green-800">みんなの学習・運動記録</CardTitle>
            <CardDescription className="text-green-700">
              コミュニティのメンバーが投稿した記録を見て、モチベーションを高めましょう！
            </CardDescription>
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

      {/* タイムライン */}
      <div className="space-y-6">
        {timelineRecords.length === 0 ? (
          <Card>
            <CardContent className="py-12 text-center">
              <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                まだ記録が投稿されていません
              </h3>
              <p className="text-gray-600">
                最初の記録を投稿してコミュニティを盛り上げましょう！
              </p>
            </CardContent>
          </Card>
        ) : (
          timelineRecords.map((record) => {
            const likes = getLikesForRecord(record.id)
            const comments = getCommentsForRecord(record.id)
            const isLiked = isLikedByUser(record.id)
            const showCommentForm = showComments[record.id]

            return (
              <Card key={record.id} className="overflow-hidden">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-3">
                      {record.users?.avatar_url ? (
                        <img
                          src={record.users.avatar_url}
                          alt={record.users.nickname}
                          className="w-10 h-10 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-gray-300 flex items-center justify-center">
                          <span className="text-gray-600 font-medium">
                            {record.users?.nickname.charAt(0) || '?'}
                          </span>
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-gray-900">
                          {record.users?.nickname || 'Unknown User'}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatDate(record.created_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant="outline">
                        {formatDate(record.record_date)}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="space-y-4">
                  {/* 目標情報 */}
                  {record.goals && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <Target className="w-4 h-4 text-blue-600" />
                            <span className="font-medium text-blue-800">
                              {record.goals.title}
                            </span>
                            {record.goals.categories && (
                              <Badge 
                                variant={record.goals.categories.type === 'learning' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {record.goals.categories.name}
                              </Badge>
                            )}
                            {record.goals.is_template && (
                              <Badge variant="outline" className="text-xs">
                                テンプレート利用可能
                              </Badge>
                            )}
                          </div>
                          {record.goals.description && (
                            <p className="text-sm text-blue-700 mb-2">
                              {record.goals.description}
                            </p>
                          )}
                        </div>
                        
                        {/* テンプレート使用ボタン */}
                        {record.goals.is_template && record.goals.id !== user.id && (
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleUseTemplate(record.goals)}
                            disabled={loading === record.goals.id}
                            className="ml-2"
                          >
                            <Copy className="w-4 h-4 mr-1" />
                            {loading === record.goals.id ? '処理中...' : 'テンプレート使用'}
                          </Button>
                        )}
                      </div>
                      
                    </div>
                  )}

                  {/* 記録内容 */}
                  <div>
                    <p className="text-gray-800">{record.content}</p>
                  </div>

                  {/* 追加情報 */}
                  {(record.material_name || record.progress_rate || record.duration_minutes) && (
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      {record.material_name && (
                        <div className="flex items-center">
                          <Target className="w-4 h-4 mr-1" />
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
                      {record.progress_rate && (
                        <div className="flex items-center">
                          <BarChart3 className="w-4 h-4 mr-1" />
                          進捗: {record.progress_rate}%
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

                  {/* アクションボタン */}
                  <div className="flex items-center space-x-4 pt-4 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleLike(record.id)}
                      disabled={loading === record.id}
                      className={isLiked ? 'text-red-600' : ''}
                    >
                      <Heart className={`w-4 h-4 mr-1 ${isLiked ? 'fill-current' : ''}`} />
                      がんばってるね {likes.length > 0 && `(${likes.length})`}
                    </Button>
                    
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowComments({ 
                        ...showComments, 
                        [record.id]: !showCommentForm 
                      })}
                    >
                      <MessageCircle className="w-4 h-4 mr-1" />
                      コメント {comments.length > 0 && `(${comments.length})`}
                    </Button>
                  </div>

                  {/* いいねした人の一覧 */}
                  {likes.length > 0 && (
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">
                        {likes.map(like => like.users?.nickname).filter(Boolean).join(', ')}
                      </span>
                      {likes.length === 1 ? 'さんが' : 'さんたちが'}がんばってるねと言っています
                    </div>
                  )}

                  {/* コメント表示 */}
                  {comments.length > 0 && (
                    <div className="space-y-2 bg-gray-50 p-3 rounded-lg">
                      {comments.map((comment, index) => (
                        <div key={index} className="text-sm">
                          <span className="font-medium text-gray-900">
                            {comment.users?.nickname || 'Unknown User'}
                          </span>
                          <span className="text-gray-600 ml-2">
                            {comment.content}
                          </span>
                          <span className="text-gray-400 ml-2 text-xs">
                            {formatDate(comment.created_at)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* コメント入力フォーム */}
                  {showCommentForm && (
                    <div className="flex space-x-2">
                      <Textarea
                        placeholder="コメントを入力..."
                        value={commentContents[record.id] || ''}
                        onChange={(e) => setCommentContents({
                          ...commentContents,
                          [record.id]: e.target.value
                        })}
                        rows={2}
                        className="flex-1"
                      />
                      <Button
                        onClick={() => handleComment(record.id)}
                        disabled={!commentContents[record.id]?.trim() || loading === record.id}
                        size="sm"
                      >
                        <Send className="w-4 h-4" />
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            )
          })
        )}
        </div>
      </div>
    </AppLayout>
  )
}