'use client'

import { useState, useRef, useEffect } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { User } from '@supabase/supabase-js'
import { Upload, X, AlertCircle, CheckCircle, Loader2 } from 'lucide-react'

interface ProfileFormProps {
  user: User
  profile: any
}

export default function ProfileForm({ user, profile }: ProfileFormProps) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const supabase = createClient()
  const fileInputRef = useRef<HTMLInputElement>(null)
  
  const isFirstTime = searchParams.get('first') === 'true'
  
  const [loading, setLoading] = useState(false)
  const [uploadingImage, setUploadingImage] = useState(false)
  const [checkingNickname, setCheckingNickname] = useState(false)
  const [nicknameStatus, setNicknameStatus] = useState<'idle' | 'checking' | 'available' | 'taken' | 'invalid'>('idle')
  const [message, setMessage] = useState('')
  const [formData, setFormData] = useState({
    nickname: profile?.nickname || '',
    avatar_url: profile?.avatar_url || '',
  })

  // ニックネーム重複チェック
  const checkNicknameAvailability = async (nickname: string) => {
    if (!nickname.trim() || nickname.length < 2) {
      setNicknameStatus('invalid')
      return
    }

    if (nickname === profile?.nickname) {
      setNicknameStatus('available')
      return
    }

    setNicknameStatus('checking')
    setCheckingNickname(true)

    try {
      const { data, error } = await supabase
        .from('users')
        .select('id')
        .eq('nickname', nickname.trim())
        .neq('id', user.id)

      if (error) throw error

      setNicknameStatus(data && data.length > 0 ? 'taken' : 'available')
    } catch (error) {
      console.error('Nickname check error:', error)
      setNicknameStatus('idle')
    } finally {
      setCheckingNickname(false)
    }
  }

  // ニックネーム変更時のデバウンス処理
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (formData.nickname.trim()) {
        checkNicknameAvailability(formData.nickname.trim())
      } else {
        setNicknameStatus('idle')
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [formData.nickname])

  // プロフィール完成度計算
  const getProfileCompletion = () => {
    let completion = 0
    if (formData.nickname.trim()) completion += 50
    if (formData.avatar_url.trim()) completion += 50
    return completion
  }

  const uploadAvatar = async (file: File) => {
    setUploadingImage(true)
    setMessage('')

    try {
      // ファイル名生成（ユーザーID/タイムスタンプ.拡張子）
      const fileExt = file.name.split('.').pop()
      const fileName = `${user.id}/${Date.now()}.${fileExt}`

      // 既存のアバター画像を削除
      if (formData.avatar_url && formData.avatar_url.includes('supabase')) {
        const oldFileName = formData.avatar_url.split('/').pop()
        if (oldFileName) {
          await supabase.storage
            .from('avatars')
            .remove([`${user.id}/${oldFileName}`])
        }
      }

      // 新しい画像をアップロード
      const { data, error } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, {
          cacheControl: '3600',
          upsert: false
        })

      if (error) throw error

      // 公開URLを取得
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName)

      setFormData({ ...formData, avatar_url: publicUrl })
      setMessage('画像をアップロードしました。')

    } catch (error: any) {
      setMessage(`アップロードエラー: ${error.message}`)
    } finally {
      setUploadingImage(false)
    }
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    // ファイルサイズチェック（5MB以下）
    if (file.size > 5 * 1024 * 1024) {
      setMessage('ファイルサイズは5MB以下にしてください。')
      return
    }

    // ファイル形式チェック
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      setMessage('JPEG、PNG、GIF、WebP形式の画像をアップロードしてください。')
      return
    }

    uploadAvatar(file)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    // ニックネーム重複チェック
    if (nicknameStatus === 'taken') {
      setMessage('このニックネームは既に使用されています。')
      setLoading(false)
      return
    }

    if (nicknameStatus === 'invalid' || !formData.nickname.trim()) {
      setMessage('有効なニックネーム（2文字以上）を入力してください。')
      setLoading(false)
      return
    }

    try {
      if (profile) {
        // 既存プロフィール更新
        const { error } = await supabase
          .from('users')
          .update({
            nickname: formData.nickname,
            avatar_url: formData.avatar_url,
            updated_at: new Date().toISOString(),
          })
          .eq('id', user.id)

        if (error) throw error
        setMessage('プロフィールを更新しました。')
      } else {
        // 新規プロフィール作成
        const { error } = await supabase
          .from('users')
          .insert({
            id: user.id,
            email: user.email!,
            nickname: formData.nickname,
            avatar_url: formData.avatar_url,
          })

        if (error) throw error
        setMessage('プロフィールを作成しました。')
      }

      // 2秒後にダッシュボードにリダイレクト
      setTimeout(() => {
        router.push('/dashboard')
      }, 2000)

    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>
              {isFirstTime ? 'ようこそ！プロフィールを設定しましょう' : 'プロフィール情報'}
            </CardTitle>
            <CardDescription>
              {isFirstTime 
                ? 'アカウント作成完了！まずはプロフィールを設定して、コミュニティに参加しましょう。' 
                : 'あなたのプロフィール情報を設定してください。'
              }
            </CardDescription>
          </div>
          <div className="text-right">
            <div className="text-2xl font-bold text-blue-600">{getProfileCompletion()}%</div>
            <div className="text-sm text-gray-500">完成度</div>
            <div className="w-20 bg-gray-200 rounded-full h-2 mt-1">
              <div 
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${getProfileCompletion()}%` }}
              />
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* メールアドレス（読み取り専用） */}
          <div className="space-y-2">
            <Label htmlFor="email">メールアドレス</Label>
            <Input
              id="email"
              type="email"
              value={user.email}
              disabled
              className="bg-gray-50"
            />
            <p className="text-sm text-gray-500">
              メールアドレスは変更できません
            </p>
          </div>

          {/* ニックネーム */}
          <div className="space-y-2">
            <Label htmlFor="nickname">ニックネーム *</Label>
            <div className="relative">
              <Input
                id="nickname"
                type="text"
                value={formData.nickname}
                onChange={(e) => setFormData({ ...formData, nickname: e.target.value })}
                placeholder="表示名を入力してください"
                required
                maxLength={50}
                className={
                  nicknameStatus === 'taken' ? 'border-red-300 focus:border-red-500' :
                  nicknameStatus === 'available' ? 'border-green-300 focus:border-green-500' :
                  ''
                }
              />
              <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                {checkingNickname && <Loader2 className="w-4 h-4 animate-spin text-gray-400" />}
                {nicknameStatus === 'available' && <CheckCircle className="w-4 h-4 text-green-600" />}
                {nicknameStatus === 'taken' && <AlertCircle className="w-4 h-4 text-red-600" />}
              </div>
            </div>
            
            {/* ニックネーム状態表示 */}
            {nicknameStatus === 'checking' && (
              <p className="text-sm text-gray-600 flex items-center">
                <Loader2 className="w-4 h-4 mr-1 animate-spin" />
                利用可能性を確認中...
              </p>
            )}
            {nicknameStatus === 'available' && formData.nickname !== profile?.nickname && (
              <p className="text-sm text-green-600 flex items-center">
                <CheckCircle className="w-4 h-4 mr-1" />
                このニックネームは利用可能です
              </p>
            )}
            {nicknameStatus === 'taken' && (
              <p className="text-sm text-red-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                このニックネームは既に使用されています
              </p>
            )}
            {nicknameStatus === 'invalid' && formData.nickname.length > 0 && (
              <p className="text-sm text-amber-600 flex items-center">
                <AlertCircle className="w-4 h-4 mr-1" />
                ニックネームは2文字以上で入力してください
              </p>
            )}
            
            <p className="text-sm text-gray-500">
              公開される表示名です（2〜50文字）
            </p>
          </div>

          {/* アバター画像 */}
          <div className="space-y-4">
            <Label>アバター画像</Label>
            
            {/* 現在の画像表示 */}
            <div className="flex items-center space-x-4">
              {formData.avatar_url ? (
                <div className="relative group">
                  <img
                    src={formData.avatar_url}
                    alt="Current avatar"
                    className="w-24 h-24 rounded-full object-cover border-2 border-gray-200 transition-all group-hover:border-gray-300"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none'
                    }}
                  />
                  <button
                    type="button"
                    onClick={() => setFormData({ ...formData, avatar_url: '' })}
                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600 transition-colors"
                    title="画像を削除"
                  >
                    <X size={12} />
                  </button>
                  <div className="absolute inset-0 bg-black bg-opacity-20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <Upload size={16} className="text-white" />
                  </div>
                </div>
              ) : (
                <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center border-2 border-dashed border-gray-300 hover:border-gray-400 transition-colors">
                  <Upload size={24} className="text-gray-400" />
                </div>
              )}
              
              <div className="flex-1">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleFileSelect}
                  className="hidden"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingImage}
                >
                  {uploadingImage ? 'アップロード中...' : '画像を選択'}
                </Button>
                <p className="text-sm text-gray-500 mt-1">
                  JPEG、PNG、GIF、WebP形式（5MB以下）
                </p>
              </div>
            </div>

            {/* 手動URL入力（オプション） */}
            <div className="space-y-2">
              <Label htmlFor="avatar_url">または画像URLを入力</Label>
              <Input
                id="avatar_url"
                type="url"
                value={formData.avatar_url}
                onChange={(e) => setFormData({ ...formData, avatar_url: e.target.value })}
                placeholder="https://example.com/avatar.jpg"
              />
            </div>
          </div>

          {/* ユーザーID（デバッグ用） */}
          <div className="space-y-2">
            <Label htmlFor="user_id">ユーザーID</Label>
            <Input
              id="user_id"
              type="text"
              value={user.id}
              disabled
              className="bg-gray-50 text-xs font-mono"
            />
            <p className="text-sm text-gray-500">
              システム内部ID（参考）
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
            <Button 
              type="submit" 
              disabled={
                loading || 
                checkingNickname || 
                nicknameStatus === 'taken' || 
                nicknameStatus === 'invalid' ||
                !formData.nickname.trim()
              }
            >
              {loading ? '保存中...' : (profile ? '更新' : '作成')}
            </Button>
            {!isFirstTime && (
              <Button 
                type="button" 
                variant="outline" 
                onClick={() => router.push('/dashboard')}
              >
                キャンセル
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  )
}