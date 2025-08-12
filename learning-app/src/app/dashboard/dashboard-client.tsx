'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/client'
import { User } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Progress } from '@/components/ui/progress'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import AppLayout from '@/components/layout/app-layout'
import { BadgeDisplay } from '@/components/ui/badge-display'
import { getUserBadges, UserBadge } from '@/lib/badges'
import { 
  Trophy, Heart, Clock, Target, Calendar, TrendingUp, 
  CheckCircle, Award, Activity, Zap, BarChart3, Play, Pause, StopCircle
} from 'lucide-react'

interface Award {
  id: string
  award_type: 'most_liked' | 'longest_time'
  score: number
  award_date: string
  users: {
    id: string
    nickname: string
    avatar_url: string | null
  } | null
  records: {
    id: string
    content: string
    progress_rate: number | null
    duration_minutes: number | null
    goals: {
      title: string
      categories: {
        name: string
        type: 'learning' | 'exercise'
      } | null
    } | null
  } | null
}

interface DashboardStats {
  totalGoals: number
  totalRecords: number
  totalMinutes: number
  currentStreak: number
  thisWeekRecords: number
  completedGoals: number
  todayRecords: number
}

interface Goal {
  id: string
  title: string
  description: string | null
  categories?: {
    id: string
    name: string
    type: 'learning' | 'exercise'
  } | null
}

interface TimerSession {
  goalId: string
  goalTitle: string
  startTime: Date
  elapsedTime: number
}

interface DashboardClientProps {
  user: User
  userNickname?: string | null
  yesterdayAwards: Award[]
}

export default function DashboardClient({ user, userNickname, yesterdayAwards }: DashboardClientProps) {
  const [userBadges, setUserBadges] = useState<UserBadge[]>([])
  const [stats, setStats] = useState<DashboardStats>({
    totalGoals: 0,
    totalRecords: 0,
    totalMinutes: 0,
    currentStreak: 0,
    thisWeekRecords: 0,
    completedGoals: 0,
    todayRecords: 0
  })
  const [firstGoalId, setFirstGoalId] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [goals, setGoals] = useState<Goal[]>([])
  
  // タイマー関連の状態
  const [timerSession, setTimerSession] = useState<TimerSession | null>(null)
  const [selectedGoalId, setSelectedGoalId] = useState<string>('')
  const [isTimerRunning, setIsTimerRunning] = useState(false)
  
  const supabase = createClient()

  useEffect(() => {
    loadDashboardData()
  }, [])

  // タイマー更新用のuseEffect
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null
    
    if (isTimerRunning && timerSession) {
      interval = setInterval(() => {
        setTimerSession(prev => {
          if (!prev) return null
          const now = new Date()
          return {
            ...prev,
            elapsedTime: Math.floor((now.getTime() - prev.startTime.getTime()) / 1000)
          }
        })
      }, 1000)
    }

    return () => {
      if (interval) {
        clearInterval(interval)
      }
    }
  }, [isTimerRunning, timerSession])

  const loadDashboardData = async () => {
    try {
      setLoading(true)
      
      // バッジ情報を取得
      const badges = await getUserBadges(user.id)
      setUserBadges(badges)

      // 統計情報を取得
      const [goalsData, recordsData] = await Promise.all([
        supabase.from('goals').select(`
          *,
          categories (
            id,
            name,
            type
          )
        `).eq('user_id', user.id),
        supabase.from('records').select('*').eq('user_id', user.id).order('record_date', { ascending: false })
      ])

      if (goalsData.data && recordsData.data) {
        // 目標データを保存（進行中の目標のみ）
        const activeGoals = goalsData.data.filter(goal => !goal.is_completed)
        setGoals(activeGoals)
        
        // 最初の目標のIDを保存（記録投稿用）
        if (goalsData.data.length > 0) {
          setFirstGoalId(goalsData.data[0].id)
        }
        
        // 進行中の目標から最初の目標を選択状態にする
        if (activeGoals.length > 0 && !selectedGoalId) {
          setSelectedGoalId(activeGoals[0].id)
        }

        const today = new Date().toISOString().split('T')[0]
        const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        
        const todayRecords = recordsData.data.filter(r => r.record_date === today)
        const weekRecords = recordsData.data.filter(r => r.record_date >= oneWeekAgo)
        const totalMinutes = recordsData.data.reduce((sum, r) => sum + (r.duration_minutes || 0), 0)
        
        // 連続記録日数を計算
        const recordDates = [...new Set(recordsData.data.map(r => r.record_date))].sort().reverse()
        let streak = 0
        const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0]
        
        if (recordDates.includes(today)) {
          streak = 1
          for (let i = 1; i < recordDates.length; i++) {
            const currentDate = new Date(recordDates[i-1])
            const nextDate = new Date(recordDates[i])
            const daysDiff = Math.floor((currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 24))
            if (daysDiff === 1) {
              streak++
            } else {
              break
            }
          }
        } else if (recordDates.includes(yesterday)) {
          for (let i = 0; i < recordDates.length; i++) {
            if (recordDates[i] === yesterday) {
              streak = 1
              for (let j = i + 1; j < recordDates.length; j++) {
                const currentDate = new Date(recordDates[j-1])
                const nextDate = new Date(recordDates[j])
                const daysDiff = Math.floor((currentDate.getTime() - nextDate.getTime()) / (1000 * 60 * 60 * 1000 * 24))
                if (daysDiff === 1) {
                  streak++
                } else {
                  break
                }
              }
              break
            }
          }
        }

        setStats({
          totalGoals: goalsData.data.length,
          totalRecords: recordsData.data.length,
          totalMinutes,
          currentStreak: streak,
          thisWeekRecords: weekRecords.length,
          completedGoals: goalsData.data.filter(g => g.is_completed).length,
          todayRecords: todayRecords.length
        })
      }
    } catch (error) {
      console.error('Failed to load dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const formatMinutesToText = (minutes: number) => {
    if (minutes < 60) return `${minutes}分`
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return mins > 0 ? `${hours}時間${mins}分` : `${hours}時間`
  }

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour < 12) return 'おはようございます'
    if (hour < 17) return 'こんにちは'
    return 'こんばんは'
  }

  // タイマー機能
  const startTimer = () => {
    if (!selectedGoalId) return
    
    const selectedGoal = goals.find(g => g.id === selectedGoalId)
    if (!selectedGoal) return

    const session: TimerSession = {
      goalId: selectedGoalId,
      goalTitle: selectedGoal.title,
      startTime: new Date(),
      elapsedTime: 0
    }
    
    setTimerSession(session)
    setIsTimerRunning(true)
  }

  const stopTimer = () => {
    setIsTimerRunning(false)
    
    if (timerSession) {
      // 記録作成ページに遷移（時間情報を含める）
      const endTime = new Date()
      const durationMinutes = Math.ceil(timerSession.elapsedTime / 60)
      const params = new URLSearchParams({
        goalId: timerSession.goalId,
        duration: durationMinutes.toString(),
        startTime: timerSession.startTime.toISOString(),
        endTime: endTime.toISOString(),
        autoFilled: 'true'
      })
      
      window.location.href = `/goals/${timerSession.goalId}/records/new?${params.toString()}`
    }
  }

  const pauseTimer = () => {
    setIsTimerRunning(!isTimerRunning)
  }

  const resetTimer = () => {
    setTimerSession(null)
    setIsTimerRunning(false)
  }

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600)
    const minutes = Math.floor((seconds % 3600) / 60)
    const remainingSeconds = seconds % 60

    if (hours > 0) {
      return `${hours}:${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`
    }
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  return (
    <AppLayout user={user}>
      <div className="space-y-6">
        {/* ウェルカムセクション */}
        <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-xl p-6">
          <h1 className="text-2xl font-bold mb-2">
            {getGreeting()}、{userNickname || user.user_metadata?.full_name || 'ユーザー'}さん！
          </h1>
          <p className="text-blue-100">
            今日も継続的な成長を目指しましょう
          </p>
        </div>

        {/* 今日のサマリー */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <CheckCircle className="w-8 h-8 text-green-500 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.todayRecords}</p>
                  <p className="text-sm text-gray-600">今日の記録</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Activity className="w-8 h-8 text-orange-500 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.currentStreak}</p>
                  <p className="text-sm text-gray-600">連続記録日数</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <BarChart3 className="w-8 h-8 text-blue-500 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{stats.thisWeekRecords}</p>
                  <p className="text-sm text-gray-600">今週の記録</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Trophy className="w-8 h-8 text-yellow-500 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{userBadges.length}</p>
                  <p className="text-sm text-gray-600">獲得バッジ</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* クイックアクション */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Zap className="w-5 h-5 mr-2 text-blue-600" />
              クイックアクション
            </CardTitle>
            <CardDescription>
              よく使う機能へすぐにアクセス
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button asChild className="h-auto flex-col py-4" variant="outline">
                <Link href="/goals">
                  <Target className="w-6 h-6 mb-2" />
                  <span>目標設定</span>
                </Link>
              </Button>
              <Button asChild className="h-auto flex-col py-4" variant="outline">
                <a href={stats.totalGoals > 0 && firstGoalId ? `/goals/${firstGoalId}/records/new` : '/goals/new'}>
                  {stats.totalGoals > 0 ? (
                    <Activity className="w-6 h-6 mb-2" />
                  ) : (
                    <Target className="w-6 h-6 mb-2" />
                  )}
                  <span>{stats.totalGoals > 0 ? '記録投稿' : '目標作成'}</span>
                </a>
              </Button>
              <Button asChild className="h-auto flex-col py-4" variant="outline">
                <a href="/timeline">
                  <Heart className="w-6 h-6 mb-2" />
                  <span>タイムライン</span>
                </a>
              </Button>
              <Button asChild className="h-auto flex-col py-4" variant="outline">
                <a href="/badges">
                  <Trophy className="w-6 h-6 mb-2" />
                  <span>バッジ</span>
                </a>
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 打刻モード */}
        {goals.length > 0 && (
          <Card className="border-orange-200 bg-gradient-to-r from-orange-50 to-yellow-50">
            <CardHeader>
              <CardTitle className="flex items-center text-orange-800">
                <Clock className="w-5 h-5 mr-2" />
                打刻モード
              </CardTitle>
              <CardDescription className="text-orange-700">
                学習・運動の時間を簡単に記録できます
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {!timerSession ? (
                // タイマー開始前の状態
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      記録する目標を選択
                    </label>
                    <Select value={selectedGoalId} onValueChange={setSelectedGoalId}>
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="目標を選択してください" />
                      </SelectTrigger>
                      <SelectContent>
                        {goals.map((goal) => (
                          <SelectItem key={goal.id} value={goal.id}>
                            <div className="flex items-center">
                              <span>{goal.title}</span>
                              {goal.categories && (
                                <Badge 
                                  variant={goal.categories.type === 'learning' ? 'default' : 'secondary'}
                                  className="ml-2 text-xs"
                                >
                                  {goal.categories.name}
                                </Badge>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <Button 
                    onClick={startTimer} 
                    disabled={!selectedGoalId}
                    className="w-full bg-green-600 hover:bg-green-700"
                  >
                    <Play className="w-4 h-4 mr-2" />
                    開始
                  </Button>
                </div>
              ) : (
                // タイマー実行中の状態
                <div className="space-y-4">
                  <div className="bg-white p-4 rounded-lg border border-orange-200">
                    <div className="text-center">
                      <h3 className="font-semibold text-lg text-gray-900 mb-1">
                        {timerSession.goalTitle}
                      </h3>
                      <div className="text-3xl font-mono font-bold text-orange-600">
                        {formatTime(timerSession.elapsedTime)}
                      </div>
                      <div className="text-sm text-gray-600 mt-1">
                        開始時刻: {timerSession.startTime.toLocaleTimeString('ja-JP', { 
                          hour: '2-digit', 
                          minute: '2-digit' 
                        })}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2">
                    <Button
                      onClick={pauseTimer}
                      variant="outline"
                      className="flex items-center justify-center"
                    >
                      <Pause className="w-4 h-4 mr-1" />
                      {isTimerRunning ? '一時停止' : '再開'}
                    </Button>
                    
                    <Button
                      onClick={resetTimer}
                      variant="outline"
                      className="flex items-center justify-center text-gray-600"
                    >
                      <StopCircle className="w-4 h-4 mr-1" />
                      リセット
                    </Button>
                    
                    <Button
                      onClick={stopTimer}
                      className="bg-red-600 hover:bg-red-700 flex items-center justify-center"
                    >
                      <StopCircle className="w-4 h-4 mr-1" />
                      終了
                    </Button>
                  </div>
                  
                  <div className="text-xs text-center text-gray-600">
                    「終了」ボタンを押すと、自動的に記録作成ページに移動します
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {/* 統計情報 */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="w-5 h-5 mr-2 text-green-600" />
                活動統計
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">総目標数</span>
                <span className="font-semibold">{stats.totalGoals}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">総記録数</span>
                <span className="font-semibold">{stats.totalRecords}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">総学習時間</span>
                <span className="font-semibold">{formatMinutesToText(stats.totalMinutes)}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">達成した目標</span>
                <span className="font-semibold">{stats.completedGoals}</span>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                今週の進捗
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>記録投稿</span>
                  <span>{stats.thisWeekRecords}/7</span>
                </div>
                <Progress value={Math.min(100, (stats.thisWeekRecords / 7) * 100)} />
              </div>
              <div>
                <div className="flex justify-between text-sm mb-2">
                  <span>目標達成率</span>
                  <span>{stats.totalGoals > 0 ? Math.round((stats.completedGoals / stats.totalGoals) * 100) : 0}%</span>
                </div>
                <Progress value={stats.totalGoals > 0 ? (stats.completedGoals / stats.totalGoals) * 100 : 0} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 昨日の表彰 */}
        {yesterdayAwards.length > 0 && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardHeader>
              <div className="flex items-center">
                <Trophy className="w-6 h-6 text-yellow-600 mr-2" />
                <CardTitle className="text-yellow-800">昨日の表彰</CardTitle>
              </div>
              <CardDescription className="text-yellow-700">
                昨日頑張ったメンバーを表彰します！
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {yesterdayAwards.map((award) => {
                  const isLikedAward = award.award_type === 'most_liked'
                  const formatTimeMinutes = (minutes: number | null) => {
                    if (!minutes) return null
                    if (minutes < 60) return `${minutes}分`
                    const hours = Math.floor(minutes / 60)
                    const mins = minutes % 60
                    return mins > 0 ? `${hours}時間${mins}分` : `${hours}時間`
                  }

                  return (
                    <div key={award.id} className="bg-white p-4 rounded-lg border border-yellow-200">
                      <div className="flex items-center mb-3">
                        {isLikedAward ? (
                          <Heart className="w-5 h-5 text-red-500 mr-2" />
                        ) : (
                          <Clock className="w-5 h-5 text-blue-500 mr-2" />
                        )}
                        <h3 className="font-semibold text-gray-900">
                          {isLikedAward ? 'がんばった賞' : '時間努力賞'}
                        </h3>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          {award.users?.avatar_url ? (
                            <img
                              src={award.users.avatar_url}
                              alt={award.users.nickname}
                              className="w-8 h-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center">
                              <span className="text-gray-600 text-sm font-medium">
                                {award.users?.nickname.charAt(0) || '?'}
                              </span>
                            </div>
                          )}
                          <span className="font-medium text-gray-900">
                            {award.users?.nickname || 'Unknown User'}
                          </span>
                          <Badge variant="outline" className="text-xs">
                            {isLikedAward ? `${award.score}いいね` : formatTimeMinutes(award.score)}
                          </Badge>
                        </div>
                        
                        {award.records && (
                          <div className="text-sm text-gray-600 space-y-1">
                            {award.records.goals && (
                              <div className="flex items-center">
                                <span className="font-medium">目標:</span>
                                <span className="ml-1">{award.records.goals.title}</span>
                                {award.records.goals.categories && (
                                  <Badge 
                                    variant={award.records.goals.categories.type === 'learning' ? 'default' : 'secondary'}
                                    className="ml-2 text-xs"
                                  >
                                    {award.records.goals.categories.name}
                                  </Badge>
                                )}
                              </div>
                            )}
                            <p className="line-clamp-2">{award.records.content}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </CardContent>
          </Card>
        )}

        {/* 最近獲得したバッジ */}
        {userBadges.length > 0 && (
          <Card className="border-blue-200 bg-blue-50">
            <CardHeader>
              <div className="flex items-center">
                <Award className="w-6 h-6 text-blue-600 mr-2" />
                <CardTitle className="text-blue-800">獲得バッジ</CardTitle>
              </div>
              <CardDescription className="text-blue-700">
                あなたの頑張りが形になりました！
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
                {userBadges.slice(0, 6).map((userBadge) => (
                  <BadgeDisplay
                    key={userBadge.id}
                    badge={userBadge.badge}
                    earned={true}
                    earnedAt={userBadge.earned_at}
                    size="md"
                  />
                ))}
              </div>
              {userBadges.length > 6 && (
                <div className="mt-4 text-center">
                  <Button asChild variant="outline" size="sm">
                    <a href="/badges">
                      すべてのバッジを見る ({userBadges.length}個)
                    </a>
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  )
}