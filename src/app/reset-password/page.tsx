'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LoadingButton } from '@/components/ui/loading-spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { AlertCircle, CheckCircle, Eye, EyeOff, ArrowLeft } from 'lucide-react'

function ResetPasswordForm() {
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'error' | 'success' | 'info'>('error')
  const [isValidCode, setIsValidCode] = useState<boolean | null>(null)
  
  const searchParams = useSearchParams()
  const router = useRouter()
  const supabase = createClient()
  
  const code = searchParams.get('code')
  const token = searchParams.get('token')

  useEffect(() => {
    const checkSession = async () => {
      // URLにコードがない場合は無効
      if (!code && !token) {
        setIsValidCode(false)
        setMessage('無効なリセットリンクです。')
        setMessageType('error')
        return
      }

      // Supabaseセッションからリセット状態を確認
      try {
        const { data: { session }, error } = await supabase.auth.getSession()
        
        if (error) {
          console.error('セッション確認エラー:', error)
          setIsValidCode(false)
          setMessage('認証エラーが発生しました。新しいリセットリンクを取得してください。')
          setMessageType('error')
          return
        }

        // セッションが存在し、リセット用のtokenがある場合は有効
        if (session || code || token) {
          setIsValidCode(true)
        } else {
          setIsValidCode(false)
          setMessage('無効なリセットリンクです。')
          setMessageType('error')
        }
      } catch (err) {
        console.error('認証確認エラー:', err)
        setIsValidCode(false)
        setMessage('認証エラーが発生しました。')
        setMessageType('error')
      }
    }

    checkSession()
  }, [code, token, supabase.auth])

  const showMessage = (msg: string, type: 'error' | 'success' | 'info' = 'error') => {
    setMessage(msg)
    setMessageType(type)
    if (type === 'success') {
      setTimeout(() => setMessage(''), 5000)
    }
  }

  const validatePassword = (password: string) => {
    return password.length >= 6
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    // バリデーション
    if (!validatePassword(newPassword)) {
      showMessage('パスワードは6文字以上で入力してください。')
      setLoading(false)
      return
    }

    if (newPassword !== confirmPassword) {
      showMessage('パスワードが一致しません。')
      setLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      })

      if (error) {
        if (error.message.includes('Password should be at least 6 characters')) {
          showMessage('パスワードは6文字以上で入力してください。')
        } else {
          showMessage(`パスワード更新エラー: ${error.message}`)
        }
      } else {
        showMessage('パスワードが正常に更新されました。ダッシュボードに移動します...', 'success')
        setTimeout(() => {
          router.push('/dashboard')
        }, 2000)
      }
    } catch (err) {
      showMessage('ネットワークエラーが発生しました。もう一度お試しください。')
    } finally {
      setLoading(false)
    }
  }

  const handleBackToLogin = () => {
    router.push('/login')
  }

  if (isValidCode === false) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-md w-full space-y-8">
          <div className="text-center">
            <h2 className="mt-6 text-3xl font-bold text-gray-900">
              無効なリンク
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              パスワードリセットリンクが無効または期限切れです
            </p>
          </div>

          <Card>
            <CardContent className="pt-6">
              <Alert className="border-red-200 bg-red-50 mb-4">
                <AlertCircle className="w-5 h-5 text-red-600" />
                <AlertDescription className="text-red-800">
                  このパスワードリセットリンクは無効です。新しいリセットリンクを取得してください。
                </AlertDescription>
              </Alert>
              
              <Button 
                onClick={handleBackToLogin}
                className="w-full"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                ログインページに戻る
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  if (isValidCode === null) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div>読み込み中...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            パスワードをリセット
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            新しいパスワードを入力してください
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>新しいパスワード</CardTitle>
            <CardDescription>
              安全なパスワードを設定してください
            </CardDescription>
          </CardHeader>
          <CardContent>
            {message && (
              <Alert className={messageType === 'error' ? 'border-red-200 bg-red-50' : messageType === 'success' ? 'border-green-200 bg-green-50' : 'border-blue-200 bg-blue-50'}>
                <div className="flex items-start space-x-2">
                  {messageType === 'error' && <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />}
                  {messageType === 'success' && <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />}
                  <AlertDescription className={`${messageType === 'error' ? 'text-red-800' : messageType === 'success' ? 'text-green-800' : 'text-blue-800'} text-sm leading-relaxed whitespace-pre-line`}>
                    {message}
                  </AlertDescription>
                </div>
              </Alert>
            )}

            <form onSubmit={handlePasswordReset} className="space-y-4">
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  placeholder="新しいパスワード（6文字以上）"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  minLength={6}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              
              {newPassword && newPassword.length > 0 && newPassword.length < 6 && (
                <p className="text-sm text-amber-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  パスワードは6文字以上で入力してください
                </p>
              )}

              <div className="relative">
                <Input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder="パスワードを再入力"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  minLength={6}
                  className="pr-10"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>

              {confirmPassword && newPassword && confirmPassword !== newPassword && (
                <p className="text-sm text-amber-600 flex items-center">
                  <AlertCircle className="w-4 h-4 mr-1" />
                  パスワードが一致しません
                </p>
              )}

              <div className="flex space-x-3">
                <LoadingButton 
                  type="submit" 
                  className="flex-1" 
                  loading={loading}
                  disabled={loading || !newPassword || !confirmPassword || newPassword !== confirmPassword}
                >
                  パスワードを更新
                </LoadingButton>
                <Button 
                  type="button"
                  variant="outline" 
                  onClick={handleBackToLogin}
                  className="flex-1"
                >
                  キャンセル
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div>Loading...</div>
      </div>
    }>
      <ResetPasswordForm />
    </Suspense>
  )
}