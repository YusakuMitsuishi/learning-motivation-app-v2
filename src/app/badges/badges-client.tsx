'use client'

import { useState, useEffect } from 'react'
import { User } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { BadgeProgressDisplay, BadgeDisplay } from '@/components/ui/badge-display'
import { getAllBadgesWithProgress, BadgeProgress, getUserBadges, UserBadge } from '@/lib/badges'
import { Trophy, Star, Calendar, Clock, Heart, Sparkles } from 'lucide-react'
import AppLayout from '@/components/layout/app-layout'

interface BadgesClientProps {
  user: User
}

const categoryIcons = {
  continuity: Calendar,
  count: Star,
  time: Clock,
  social: Heart,
  special: Sparkles
}

const categoryNames = {
  continuity: '継続バッジ',
  count: '記録数バッジ',
  time: '時間バッジ',
  social: 'ソーシャルバッジ',
  special: '特別バッジ'
}

export default function BadgesClient({ user }: BadgesClientProps) {
  const [badgeProgress, setBadgeProgress] = useState<BadgeProgress[]>([])
  const [userBadges, setUserBadges] = useState<UserBadge[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('all')

  useEffect(() => {
    loadBadgeData()
  }, [])

  const loadBadgeData = async () => {
    try {
      setLoading(true)
      const [progress, earned] = await Promise.all([
        getAllBadgesWithProgress(user.id),
        getUserBadges(user.id)
      ])
      setBadgeProgress(progress)
      setUserBadges(earned)
    } catch (error) {
      console.error('Failed to load badge data:', error)
    } finally {
      setLoading(false)
    }
  }

  const earnedBadgesCount = badgeProgress.filter(bp => bp.is_earned).length
  const totalBadgesCount = badgeProgress.length
  const completionPercentage = totalBadgesCount > 0 ? Math.round((earnedBadgesCount / totalBadgesCount) * 100) : 0

  const badgesByCategory = badgeProgress.reduce((acc, bp) => {
    if (!acc[bp.badge.category]) {
      acc[bp.badge.category] = []
    }
    acc[bp.badge.category].push(bp)
    return acc
  }, {} as Record<string, BadgeProgress[]>)

  const recentBadges = userBadges.slice(0, 8)

  if (loading) {
    return (
      <AppLayout user={user} title="バッジコレクション">
        <div className="flex items-center justify-center min-h-96">
          <div className="text-center">
            <Trophy className="w-12 h-12 text-gray-400 mx-auto mb-4 animate-pulse" />
            <p className="text-gray-600">バッジデータを読み込み中...</p>
          </div>
        </div>
      </AppLayout>
    )
  }

  return (
    <AppLayout user={user} title="バッジコレクション">
      <div className="space-y-6">
        {/* 統計サマリー */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Trophy className="w-8 h-8 text-yellow-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{earnedBadgesCount}</p>
                  <p className="text-sm text-gray-600">獲得バッジ</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Star className="w-8 h-8 text-blue-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{totalBadgesCount}</p>
                  <p className="text-sm text-gray-600">総バッジ数</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Calendar className="w-8 h-8 text-green-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">{completionPercentage}%</p>
                  <p className="text-sm text-gray-600">達成率</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Sparkles className="w-8 h-8 text-purple-600 mr-3" />
                <div>
                  <p className="text-2xl font-bold text-gray-900">
                    {userBadges.filter(ub => ub.badge.rarity === 'legendary' || ub.badge.rarity === 'epic').length}
                  </p>
                  <p className="text-sm text-gray-600">レア以上</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 最近獲得したバッジ */}
        {recentBadges.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Trophy className="w-5 h-5 mr-2 text-yellow-600" />
                最近獲得したバッジ
              </CardTitle>
              <CardDescription>
                あなたの最新の成果をご覧ください
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-4 md:grid-cols-8 gap-4">
                {recentBadges.map((userBadge) => (
                  <BadgeDisplay
                    key={userBadge.id}
                    badge={userBadge.badge}
                    earned={true}
                    earnedAt={userBadge.earned_at}
                    size="md"
                  />
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* バッジ一覧 */}
        <Card>
          <CardHeader>
            <CardTitle>バッジ一覧</CardTitle>
            <CardDescription>
              すべてのバッジとあなたの進捗状況
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="all">すべて</TabsTrigger>
                <TabsTrigger value="continuity">継続</TabsTrigger>
                <TabsTrigger value="count">記録数</TabsTrigger>
                <TabsTrigger value="time">時間</TabsTrigger>
                <TabsTrigger value="social">ソーシャル</TabsTrigger>
                <TabsTrigger value="special">特別</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="mt-6">
                <div className="space-y-6">
                  {Object.entries(badgesByCategory).map(([category, badges]) => {
                    const IconComponent = categoryIcons[category as keyof typeof categoryIcons] || Star
                    const categoryName = categoryNames[category as keyof typeof categoryNames] || category
                    
                    return (
                      <div key={category}>
                        <div className="flex items-center mb-4">
                          <IconComponent className="w-5 h-5 mr-2 text-gray-600" />
                          <h3 className="text-lg font-semibold text-gray-900">{categoryName}</h3>
                          <Badge variant="outline" className="ml-2">
                            {badges.filter(b => b.is_earned).length} / {badges.length}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {badges.map((bp) => (
                            <BadgeProgressDisplay
                              key={bp.badge.id}
                              badgeProgress={bp}
                            />
                          ))}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </TabsContent>

              {Object.entries(badgesByCategory).map(([category, badges]) => (
                <TabsContent key={category} value={category} className="mt-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {badges.map((bp) => (
                      <BadgeProgressDisplay
                        key={bp.badge.id}
                        badgeProgress={bp}
                      />
                    ))}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}