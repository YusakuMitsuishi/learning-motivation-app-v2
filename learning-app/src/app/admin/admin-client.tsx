'use client'

import { useState } from 'react'
import { User } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { 
  Shield,
  Trophy,
  Users,
  Settings,
  Plus,
  BarChart3,
  Database,
  Activity,
  AlertTriangle,
  Star,
  Award,
  Calendar,
  Clock,
  Heart,
  Sparkles,
  Target
} from 'lucide-react'
import AppLayout from '@/components/layout/app-layout'

interface AdminClientProps {
  user: User
}

export default function AdminClient({ user }: AdminClientProps) {
  const [activeTab, setActiveTab] = useState('overview')
  const [newBadge, setNewBadge] = useState({
    name: '',
    description: '',
    icon: '',
    category: 'continuity',
    rarity: 'common',
    condition_type: 'streak',
    condition_value: 1,
  })

  const badgeCategories = [
    { value: 'continuity', label: '継続バッジ', icon: Calendar },
    { value: 'count', label: '記録数バッジ', icon: Star },
    { value: 'time', label: '時間バッジ', icon: Clock },
    { value: 'social', label: 'ソーシャルバッジ', icon: Heart },
    { value: 'special', label: '特別バッジ', icon: Sparkles },
  ]

  const badgeRarities = [
    { value: 'common', label: 'コモン', color: 'bg-gray-500' },
    { value: 'uncommon', label: 'アンコモン', color: 'bg-green-500' },
    { value: 'rare', label: 'レア', color: 'bg-blue-500' },
    { value: 'epic', label: 'エピック', color: 'bg-purple-500' },
    { value: 'legendary', label: 'レジェンダリー', color: 'bg-yellow-500' },
  ]

  const conditionTypes = [
    { value: 'streak', label: '連続記録日数' },
    { value: 'total_records', label: '総記録数' },
    { value: 'total_minutes', label: '総学習時間（分）' },
    { value: 'likes_received', label: '受け取ったいいね数' },
    { value: 'comments_made', label: 'コメント投稿数' },
  ]

  const handleBadgeSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    // TODO: Implement badge creation logic
    console.log('新しいバッジを作成:', newBadge)
    // Reset form
    setNewBadge({
      name: '',
      description: '',
      icon: '',
      category: 'continuity',
      rarity: 'common',
      condition_type: 'streak',
      condition_value: 1,
    })
  }

  return (
    <AppLayout user={user} title="管理者設定">
      <div className="space-y-6">
        {/* 管理者ダッシュボードの概要 */}
        <Card className="bg-gradient-to-r from-red-50 to-orange-50 border-red-200">
          <CardHeader>
            <CardTitle className="flex items-center text-red-800">
              <Shield className="w-5 h-5 mr-2" />
              管理者ダッシュボード
            </CardTitle>
            <CardDescription className="text-red-700">
              システムの設定とコンテンツの管理を行います
            </CardDescription>
          </CardHeader>
        </Card>

        {/* 管理機能タブ */}
        <Card>
          <CardContent className="p-0">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">概要</TabsTrigger>
                <TabsTrigger value="badges">バッジ管理</TabsTrigger>
                <TabsTrigger value="users">ユーザー管理</TabsTrigger>
                <TabsTrigger value="content">コンテンツ管理</TabsTrigger>
                <TabsTrigger value="system">システム設定</TabsTrigger>
              </TabsList>

              {/* 概要タブ */}
              <TabsContent value="overview" className="p-6">
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold">システム概要</h2>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center">
                          <Users className="w-8 h-8 text-blue-600 mr-3" />
                          <div>
                            <p className="text-2xl font-bold text-gray-900">-</p>
                            <p className="text-sm text-gray-600">総ユーザー数</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center">
                          <Trophy className="w-8 h-8 text-yellow-600 mr-3" />
                          <div>
                            <p className="text-2xl font-bold text-gray-900">-</p>
                            <p className="text-sm text-gray-600">総バッジ数</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center">
                          <Target className="w-8 h-8 text-green-600 mr-3" />
                          <div>
                            <p className="text-2xl font-bold text-gray-900">-</p>
                            <p className="text-sm text-gray-600">総目標数</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-6">
                        <div className="flex items-center">
                          <Activity className="w-8 h-8 text-purple-600 mr-3" />
                          <div>
                            <p className="text-2xl font-bold text-gray-900">-</p>
                            <p className="text-sm text-gray-600">総記録数</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
                    <div className="flex items-start">
                      <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5 mr-2" />
                      <div>
                        <h4 className="font-medium text-yellow-800">開発中の機能</h4>
                        <p className="text-yellow-700 text-sm mt-1">
                          現在この管理者画面は開発中です。データの表示や操作機能は順次実装予定です。
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </TabsContent>

              {/* バッジ管理タブ */}
              <TabsContent value="badges" className="p-6">
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold">バッジ管理</h2>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* 新しいバッジ作成 */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Plus className="w-5 h-5 mr-2 text-green-600" />
                          新しいバッジを作成
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <form onSubmit={handleBadgeSubmit} className="space-y-4">
                          <div>
                            <Label htmlFor="badge-name">バッジ名</Label>
                            <Input
                              id="badge-name"
                              value={newBadge.name}
                              onChange={(e) => setNewBadge({...newBadge, name: e.target.value})}
                              placeholder="例: 初回記録"
                            />
                          </div>

                          <div>
                            <Label htmlFor="badge-description">説明</Label>
                            <Textarea
                              id="badge-description"
                              value={newBadge.description}
                              onChange={(e) => setNewBadge({...newBadge, description: e.target.value})}
                              placeholder="バッジの説明を入力してください"
                              rows={3}
                            />
                          </div>

                          <div>
                            <Label htmlFor="badge-category">カテゴリ</Label>
                            <Select
                              value={newBadge.category}
                              onValueChange={(value) => setNewBadge({...newBadge, category: value})}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {badgeCategories.map((category) => (
                                  <SelectItem key={category.value} value={category.value}>
                                    {category.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="badge-rarity">レア度</Label>
                            <Select
                              value={newBadge.rarity}
                              onValueChange={(value) => setNewBadge({...newBadge, rarity: value})}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {badgeRarities.map((rarity) => (
                                  <SelectItem key={rarity.value} value={rarity.value}>
                                    <div className="flex items-center">
                                      <div className={`w-3 h-3 rounded-full mr-2 ${rarity.color}`} />
                                      {rarity.label}
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="condition-type">条件タイプ</Label>
                            <Select
                              value={newBadge.condition_type}
                              onValueChange={(value) => setNewBadge({...newBadge, condition_type: value})}
                            >
                              <SelectTrigger>
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                {conditionTypes.map((type) => (
                                  <SelectItem key={type.value} value={type.value}>
                                    {type.label}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          </div>

                          <div>
                            <Label htmlFor="condition-value">条件値</Label>
                            <Input
                              id="condition-value"
                              type="number"
                              value={newBadge.condition_value}
                              onChange={(e) => setNewBadge({...newBadge, condition_value: parseInt(e.target.value)})}
                              min="1"
                            />
                          </div>

                          <Button type="submit" className="w-full" disabled>
                            <Plus className="w-4 h-4 mr-2" />
                            バッジを作成 (開発中)
                          </Button>
                        </form>
                      </CardContent>
                    </Card>

                    {/* 既存バッジ一覧 */}
                    <Card>
                      <CardHeader>
                        <CardTitle className="flex items-center">
                          <Trophy className="w-5 h-5 mr-2 text-yellow-600" />
                          既存のバッジ
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="text-center text-gray-500 py-8">
                            <Trophy className="w-12 h-12 mx-auto mb-3 text-gray-300" />
                            <p>バッジデータの読み込み機能は開発中です</p>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </TabsContent>

              {/* ユーザー管理タブ */}
              <TabsContent value="users" className="p-6">
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold">ユーザー管理</h2>
                  <div className="text-center text-gray-500 py-12">
                    <Users className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium mb-2">ユーザー管理機能</h3>
                    <p>ユーザー一覧の表示、アカウント管理機能は開発中です</p>
                  </div>
                </div>
              </TabsContent>

              {/* コンテンツ管理タブ */}
              <TabsContent value="content" className="p-6">
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold">コンテンツ管理</h2>
                  <div className="text-center text-gray-500 py-12">
                    <Database className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium mb-2">コンテンツ管理機能</h3>
                    <p>記録の管理、不適切なコンテンツの削除機能は開発中です</p>
                  </div>
                </div>
              </TabsContent>

              {/* システム設定タブ */}
              <TabsContent value="system" className="p-6">
                <div className="space-y-6">
                  <h2 className="text-xl font-semibold">システム設定</h2>
                  <div className="text-center text-gray-500 py-12">
                    <Settings className="w-16 h-16 mx-auto mb-4 text-gray-300" />
                    <h3 className="text-lg font-medium mb-2">システム設定機能</h3>
                    <p>アプリ全体の設定、メンテナンス機能は開発中です</p>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  )
}