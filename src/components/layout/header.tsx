'use client'

import { useState } from 'react'
import Link from 'next/link'
import { User } from '@supabase/supabase-js'
import { Button } from '@/components/ui/button'
import { 
  Menu, 
  X, 
  Home, 
  Target, 
  MessageSquare, 
  Trophy,
  User as UserIcon,
  Settings,
  LogOut
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'

interface HeaderProps {
  user: User | null
}

interface NavItem {
  name: string
  href: string
  icon: React.ComponentType<{ className?: string }>
  description?: string
}

const navItems: NavItem[] = [
  { name: 'ホーム', href: '/dashboard', icon: Home, description: 'ダッシュボード' },
  { name: '目標', href: '/goals', icon: Target, description: '目標設定・管理' },
  { name: 'タイムライン', href: '/timeline', icon: MessageSquare, description: 'みんなの記録' },
  { name: 'バッジ', href: '/badges', icon: Trophy, description: '獲得バッジ' },
]

const userMenuItems: NavItem[] = [
  { name: 'プロフィール', href: '/profile', icon: UserIcon, description: 'プロフィール設定' },
  { name: '設定', href: '/settings', icon: Settings, description: 'アプリ設定' },
]

const adminMenuItems: NavItem[] = [
  { name: '管理者設定', href: '/admin', icon: Settings, description: 'システム管理' },
]

export default function Header({ user }: HeaderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const supabase = createClient()

  const handleSignOut = async () => {
    await supabase.auth.signOut()
    window.location.href = '/login'
  }

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false)
    setIsUserMenuOpen(false)
  }

  return (
    <>
      <header className="bg-white shadow-sm border-b border-gray-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* ロゴ・アプリ名 */}
            <div className="flex items-center">
              <Link href="/dashboard" className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <Target className="w-5 h-5 text-white" />
                </div>
                <h1 className="text-xl font-bold text-gray-900 hidden sm:block">
                  継続サポート
                </h1>
                <h1 className="text-lg font-bold text-gray-900 sm:hidden">
                  継続
                </h1>
              </Link>
            </div>

            {/* デスクトップナビゲーション */}
            <nav className="hidden md:flex space-x-1">
              {navItems.map((item) => {
                const IconComponent = item.icon
                return (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="flex items-center px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                  >
                    <IconComponent className="w-4 h-4 mr-2" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>

            {/* ユーザーメニュー（デスクトップ） */}
            <div className="hidden md:flex items-center space-x-4">
              {user && (
                <div className="relative">
                  <button
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center space-x-2 px-3 py-2 rounded-md text-sm font-medium text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
                  >
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <UserIcon className="w-5 h-5 text-gray-600" />
                    </div>
                    <span className="max-w-32 truncate">
                      {user.user_metadata?.full_name || user.email}
                    </span>
                  </button>

                  {/* ユーザードロップダウンメニュー */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg border border-gray-200 py-1 z-50">
                      {userMenuItems.map((item) => {
                        const IconComponent = item.icon
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={closeMobileMenu}
                            className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                          >
                            <IconComponent className="w-4 h-4 mr-3" />
                            <div>
                              <div className="font-medium">{item.name}</div>
                              <div className="text-xs text-gray-500">{item.description}</div>
                            </div>
                          </Link>
                        )
                      })}
                      {adminMenuItems.map((item) => {
                        const IconComponent = item.icon
                        return (
                          <Link
                            key={item.name}
                            href={item.href}
                            onClick={closeMobileMenu}
                            className="flex items-center px-4 py-2 text-sm text-red-700 hover:bg-red-50"
                          >
                            <IconComponent className="w-4 h-4 mr-3" />
                            <div>
                              <div className="font-medium">{item.name}</div>
                              <div className="text-xs text-red-500">{item.description}</div>
                            </div>
                          </Link>
                        )
                      })}
                      <div className="border-t border-gray-200 my-1"></div>
                      <button
                        onClick={handleSignOut}
                        className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                      >
                        <LogOut className="w-4 h-4 mr-3" />
                        ログアウト
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* ハンバーガーメニュー（モバイル） */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-50 transition-colors"
              >
                {isMobileMenuOpen ? (
                  <X className="w-6 h-6" />
                ) : (
                  <Menu className="w-6 h-6" />
                )}
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* モバイルサイドメニュー */}
      {isMobileMenuOpen && (
        <>
          {/* オーバーレイ */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={closeMobileMenu}
          />
          
          {/* サイドバー */}
          <div className="fixed top-0 right-0 bottom-0 w-80 bg-white z-50 md:hidden transform transition-transform duration-200 ease-in-out shadow-xl">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">メニュー</h2>
              <button
                onClick={closeMobileMenu}
                className="p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="py-4">
              {/* ナビゲーション項目 */}
              <div className="px-4 mb-6">
                <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                  ナビゲーション
                </h3>
                <nav className="space-y-1">
                  {navItems.map((item) => {
                    const IconComponent = item.icon
                    return (
                      <Link
                        key={item.name}
                        href={item.href}
                        onClick={closeMobileMenu}
                        className="flex items-center px-3 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                      >
                        <IconComponent className="w-5 h-5 mr-3 text-gray-500" />
                        <div>
                          <div className="font-medium">{item.name}</div>
                          <div className="text-sm text-gray-500">{item.description}</div>
                        </div>
                      </Link>
                    )
                  })}
                </nav>
              </div>

              {/* ユーザーメニュー */}
              {user && (
                <div className="px-4 mb-6 border-t border-gray-200 pt-4">
                  <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
                    アカウント
                  </h3>
                  <div className="space-y-1">
                    {userMenuItems.map((item) => {
                      const IconComponent = item.icon
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={closeMobileMenu}
                          className="flex items-center px-3 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                        >
                          <IconComponent className="w-5 h-5 mr-3 text-gray-500" />
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-gray-500">{item.description}</div>
                          </div>
                        </Link>
                      )
                    })}
                    {adminMenuItems.map((item) => {
                      const IconComponent = item.icon
                      return (
                        <Link
                          key={item.name}
                          href={item.href}
                          onClick={closeMobileMenu}
                          className="flex items-center px-3 py-3 rounded-lg text-red-700 hover:bg-red-50 transition-colors"
                        >
                          <IconComponent className="w-5 h-5 mr-3 text-red-500" />
                          <div>
                            <div className="font-medium">{item.name}</div>
                            <div className="text-sm text-red-500">{item.description}</div>
                          </div>
                        </Link>
                      )
                    })}
                    
                    <button
                      onClick={handleSignOut}
                      className="flex items-center w-full px-3 py-3 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                    >
                      <LogOut className="w-5 h-5 mr-3 text-gray-500" />
                      <div className="text-left">
                        <div className="font-medium">ログアウト</div>
                        <div className="text-sm text-gray-500">アカウントからサインアウト</div>
                      </div>
                    </button>
                  </div>
                </div>
              )}

              {/* ユーザー情報 */}
              {user && (
                <div className="px-4 py-3 border-t border-gray-200">
                  <div className="flex items-center">
                    <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
                      <UserIcon className="w-6 h-6 text-gray-600" />
                    </div>
                    <div className="ml-3 min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {user.user_metadata?.full_name || 'ユーザー'}
                      </p>
                      <p className="text-xs text-gray-500 truncate">
                        {user.email}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </>
  )
}