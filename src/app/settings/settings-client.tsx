'use client'

import { useState } from 'react'
import { User } from '@supabase/supabase-js'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { Separator } from '@/components/ui/separator'
import { 
  Settings,
  Bell,
  Eye,
  Shield,
  Moon,
  Globe,
  Trash2,
  Download,
  HelpCircle
} from 'lucide-react'
import AppLayout from '@/components/layout/app-layout'

interface SettingsClientProps {
  user: User
}

export default function SettingsClient({ user }: SettingsClientProps) {
  const [settings, setSettings] = useState({
    notifications: {
      email: true,
      push: false,
      weekly_summary: true,
      badge_earned: true,
      goal_reminders: true,
    },
    privacy: {
      public_profile: true,
      show_activity: true,
      show_badges: true,
    },
    preferences: {
      dark_mode: false,
      language: 'ja',
      timezone: 'Asia/Tokyo',
    },
  })

  const handleSettingChange = (category: string, setting: string, value: boolean) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category as keyof typeof prev],
        [setting]: value
      }
    }))
  }

  return (
    <AppLayout user={user} title="設定">
      <div className="space-y-6">
        {/* 設定の概要 */}
        <Card className="bg-gradient-to-r from-gray-50 to-slate-50 border-gray-200">
          <CardHeader>
            <CardTitle className="flex items-center text-gray-800">
              <Settings className="w-5 h-5 mr-2" />
              設定
            </CardTitle>
            <CardDescription className="text-gray-600">
              アプリの設定をカスタマイズして、あなたの体験を向上させましょう
            </CardDescription>
          </CardHeader>
        </Card>

        {/* 通知設定 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Bell className="w-5 h-5 mr-2 text-blue-600" />
              通知設定
            </CardTitle>
            <CardDescription>
              通知の受け取り方を設定します
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>メール通知</Label>
                <p className="text-sm text-gray-500">重要な更新をメールで受け取ります</p>
              </div>
              <Switch
                checked={settings.notifications.email}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'email', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>プッシュ通知</Label>
                <p className="text-sm text-gray-500">リアルタイムの通知を受け取ります</p>
              </div>
              <Switch
                checked={settings.notifications.push}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'push', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>週間サマリー</Label>
                <p className="text-sm text-gray-500">毎週の活動サマリーを受け取ります</p>
              </div>
              <Switch
                checked={settings.notifications.weekly_summary}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'weekly_summary', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>バッジ獲得通知</Label>
                <p className="text-sm text-gray-500">新しいバッジを獲得した時に通知します</p>
              </div>
              <Switch
                checked={settings.notifications.badge_earned}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'badge_earned', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>目標リマインダー</Label>
                <p className="text-sm text-gray-500">目標の期限が近づいた時に通知します</p>
              </div>
              <Switch
                checked={settings.notifications.goal_reminders}
                onCheckedChange={(checked) => handleSettingChange('notifications', 'goal_reminders', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* プライバシー設定 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Eye className="w-5 h-5 mr-2 text-green-600" />
              プライバシー設定
            </CardTitle>
            <CardDescription>
              あなたの情報の公開範囲を設定します
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>公開プロフィール</Label>
                <p className="text-sm text-gray-500">他のユーザーがあなたのプロフィールを見ることができます</p>
              </div>
              <Switch
                checked={settings.privacy.public_profile}
                onCheckedChange={(checked) => handleSettingChange('privacy', 'public_profile', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>活動の公開</Label>
                <p className="text-sm text-gray-500">あなたの学習・運動記録をタイムラインに表示します</p>
              </div>
              <Switch
                checked={settings.privacy.show_activity}
                onCheckedChange={(checked) => handleSettingChange('privacy', 'show_activity', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>バッジの公開</Label>
                <p className="text-sm text-gray-500">獲得したバッジを他のユーザーに表示します</p>
              </div>
              <Switch
                checked={settings.privacy.show_badges}
                onCheckedChange={(checked) => handleSettingChange('privacy', 'show_badges', checked)}
              />
            </div>
          </CardContent>
        </Card>

        {/* アプリの設定 */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Moon className="w-5 h-5 mr-2 text-purple-600" />
              アプリの設定
            </CardTitle>
            <CardDescription>
              アプリの表示や動作をカスタマイズします
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>ダークモード</Label>
                <p className="text-sm text-gray-500">暗い背景でアプリを表示します</p>
              </div>
              <Switch
                checked={settings.preferences.dark_mode}
                onCheckedChange={(checked) => handleSettingChange('preferences', 'dark_mode', checked)}
              />
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>言語</Label>
                <p className="text-sm text-gray-500">現在: 日本語</p>
              </div>
              <Button variant="outline" size="sm" disabled>
                日本語
              </Button>
            </div>
            <Separator />
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <Label>タイムゾーン</Label>
                <p className="text-sm text-gray-500">現在: Asia/Tokyo</p>
              </div>
              <Button variant="outline" size="sm" disabled>
                Asia/Tokyo
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* データとプライバシー */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Shield className="w-5 h-5 mr-2 text-orange-600" />
              データとプライバシー
            </CardTitle>
            <CardDescription>
              あなたのデータを管理します
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button variant="outline" className="justify-start">
                <Download className="w-4 h-4 mr-2" />
                データをエクスポート
              </Button>
              <Button variant="outline" className="justify-start" disabled>
                <Globe className="w-4 h-4 mr-2" />
                プライバシーポリシー
              </Button>
            </div>
            <Separator />
            <div className="bg-red-50 p-4 rounded-lg border border-red-200">
              <h4 className="font-medium text-red-800 mb-2 flex items-center">
                <Trash2 className="w-4 h-4 mr-2" />
                危険な操作
              </h4>
              <p className="text-red-700 text-sm mb-3">
                アカウントを削除すると、すべてのデータが完全に削除されます。この操作は取り消すことができません。
              </p>
              <Button variant="destructive" size="sm" disabled>
                アカウントを削除
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* ヘルプとサポート */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <HelpCircle className="w-5 h-5 mr-2 text-cyan-600" />
              ヘルプとサポート
            </CardTitle>
            <CardDescription>
              困った時はこちらをご利用ください
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Button variant="outline" className="justify-start" disabled>
                <HelpCircle className="w-4 h-4 mr-2" />
                ヘルプセンター
              </Button>
              <Button variant="outline" className="justify-start" disabled>
                <Globe className="w-4 h-4 mr-2" />
                お問い合わせ
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* 保存ボタン */}
        <div className="flex justify-end">
          <Button className="px-8" disabled>
            設定を保存
          </Button>
        </div>
      </div>
    </AppLayout>
  )
}