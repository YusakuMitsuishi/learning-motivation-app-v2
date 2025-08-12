'use client'

import { useState, useEffect, Suspense } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { LoadingButton } from '@/components/ui/loading-spinner'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { Github, Mail, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react'

function LoginForm() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [emailLoading, setEmailLoading] = useState(false)
  const [githubLoading, setGithubLoading] = useState(false)
  const [resetLoading, setResetLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState<'error' | 'success' | 'info'>('error')
  const [retryCount, setRetryCount] = useState(0)
  const [showResetForm, setShowResetForm] = useState(false)
  const searchParams = useSearchParams()
  const router = useRouter()

  const supabase = createClient()

  useEffect(() => {
    // URLパラメータからエラーメッセージを取得
    const error = searchParams.get('error')
    if (error === 'auth_code_exchange_failed') {
      setMessage('認証処理に失敗しました。もう一度お試しください。')
      setMessageType('error')
    }
  }, [searchParams])

  const showMessage = (msg: string, type: 'error' | 'success' | 'info' = 'error') => {
    setMessage(msg)
    setMessageType(type)
    // 成功メッセージは自動で消える
    if (type === 'success') {
      setTimeout(() => setMessage(''), 3000)
    }
  }

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    return emailRegex.test(email)
  }

  const validatePassword = (password: string) => {
    return password.length >= 6
  }

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault()
    setEmailLoading(true)
    setMessage('')

    // バリデーション
    if (!validateEmail(email)) {
      showMessage('有効なメールアドレスを入力してください。')
      setEmailLoading(false)
      return
    }

    if (!validatePassword(password)) {
      showMessage('パスワードは6文字以上で入力してください。')
      setEmailLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })

      if (error) {
        if (error.message.includes('Invalid login credentials')) {
          showMessage('メールアドレスまたはパスワードが正しくありません。')
        } else if (error.message.includes('Email not confirmed')) {
          showMessage(
  'メールアドレスが確認されていません。確認メールをご確認ください。',
            'error'
          )
        } else {
          showMessage(`ログインエラー: ${error.message}`)
        }
        setRetryCount(prev => prev + 1)
      } else {
        showMessage('ログインしました。ダッシュボードに移動します...', 'success')
        setTimeout(async () => {
          // プロフィール完成度をチェック
          const { data: profile } = await supabase
            .from('users')
            .select('nickname, avatar_url')
            .eq('id', (await supabase.auth.getUser()).data.user?.id)
            .single()
          
          // プロフィールが未完成の場合はプロフィール設定に誘導
          if (!profile?.nickname) {
            router.push('/profile?first=true')
          } else {
            router.push('/dashboard')
          }
        }, 1000)
      }
    } catch (err) {
      showMessage('ネットワークエラーが発生しました。もう一度お試しください。')
    } finally {
      setEmailLoading(false)
    }
  }

  const handleEmailSignUp = async (e: React.FormEvent) => {
    e.preventDefault()
    setEmailLoading(true)
    setMessage('')

    // バリデーション
    if (!validateEmail(email)) {
      showMessage('有効なメールアドレスを入力してください。')
      setEmailLoading(false)
      return
    }

    if (!validatePassword(password)) {
      showMessage('パスワードは6文字以上で入力してください。')
      setEmailLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
        },
      })

      if (error) {
        if (error.message.includes('User already registered')) {
          showMessage('このメールアドレスは既に登録されています。ログインをお試しください。')
        } else {
          showMessage(`登録エラー: ${error.message}`)
        }
      } else {
        showMessage(
'アカウント作成を受け付けました。\n\n確認メールをお送りしましたので、メール内のリンクをクリックして登録を完了してください。',
          'success'
        )
      }
    } catch (err) {
      showMessage('ネットワークエラーが発生しました。もう一度お試しください。')
    } finally {
      setEmailLoading(false)
    }
  }

  const handlePasswordReset = async (e: React.FormEvent) => {
    e.preventDefault()
    setResetLoading(true)
    setMessage('')

    if (!validateEmail(email)) {
      showMessage('有効なメールアドレスを入力してください。')
      setResetLoading(false)
      return
    }

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })

      if (error) {
        showMessage(`パスワードリセットエラー: ${error.message}`)
      } else {
        showMessage(
'パスワードリセット用のメールを送信しました。\n\nメール内のリンクからパスワードをリセットしてください。',
          'success'
        )
        setShowResetForm(false)
      }
    } catch (err) {
      showMessage('ネットワークエラーが発生しました。もう一度お試しください。')
    } finally {
      setResetLoading(false)
    }
  }

  const handleGitHubLogin = async () => {
    setGithubLoading(true)
    setMessage('')

    try {
      showMessage('GitHubにリダイレクトしています...', 'info')
      
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'github',
        options: {
          redirectTo: `${window.location.origin}/dashboard`,
        },
      })
      
      if (error) {
        showMessage(`GitHub認証エラー: ${error.message}`)
        setGithubLoading(false)
      }
      // 成功時はリダイレクトされるので、ローディングは解除しない
    } catch (err) {
      showMessage('GitHub認証でエラーが発生しました。もう一度お試しください。')
      setGithubLoading(false)
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-lg w-full space-y-8">
        <div className="text-center">
          <h2 className="mt-6 text-3xl font-bold text-gray-900">
            学習・運動継続支援アプリ
          </h2>
          <p className="mt-2 text-sm text-gray-600">
            アカウントにログインまたは新規登録
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>ログイン</CardTitle>
            <CardDescription>
              お好みの方法でログインしてください
            </CardDescription>
            
          </CardHeader>
          <CardContent className="space-y-4">
            {message && (
              <Alert className={messageType === 'error' ? 'border-red-200 bg-red-50' : messageType === 'success' ? 'border-green-200 bg-green-50' : 'border-blue-200 bg-blue-50'}>
                <div className="flex items-start space-x-2">
                  {messageType === 'error' && <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />}
                  {messageType === 'success' && <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />}
                  {messageType === 'info' && <Mail className="w-5 h-5 text-blue-600 flex-shrink-0 mt-0.5" />}
                  <div className="flex-1 min-w-0">
                    <AlertDescription className={`${messageType === 'error' ? 'text-red-800' : messageType === 'success' ? 'text-green-800' : 'text-blue-800'} text-sm leading-relaxed whitespace-pre-line break-words`}>
                      {message}
                      {messageType === 'error' && retryCount > 0 && (
                        <span className="block text-xs mt-2 text-red-600">
                          再試行回数: {retryCount}
                        </span>
                      )}
                    </AlertDescription>
                    {messageType === 'error' && retryCount > 2 && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setMessage('')
                          setRetryCount(0)
                        }}
                        className="mt-2 text-red-600 border-red-200 hover:bg-red-50"
                      >
                        リセット
                      </Button>
                    )}
                  </div>
                </div>
              </Alert>
            )}

            {/* ソーシャルログイン */}
            <div className="space-y-3">
              <LoadingButton 
                onClick={handleGitHubLogin} 
                variant="outline" 
                className="w-full border-gray-300 hover:bg-gray-50 hover:border-gray-400 transition-colors"
                type="button"
                loading={githubLoading}
                disabled={githubLoading || emailLoading}
              >
                <Github className="w-5 h-5 mr-2 text-gray-700" />
                <span className="font-medium">GitHubでログイン</span>
              </LoadingButton>
            </div>

            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-white px-2 text-muted-foreground">または</span>
              </div>
            </div>

            {/* メールログイン */}
            <Tabs defaultValue="login" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">ログイン</TabsTrigger>
                <TabsTrigger value="register">新規登録</TabsTrigger>
              </TabsList>
              
              <TabsContent value="login" className="space-y-4">
                <form onSubmit={handleEmailLogin} className="space-y-4">
                  <div>
                    <Input
                      type="email"
                      placeholder="メールアドレス"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className={email && !validateEmail(email) ? 'border-amber-300 focus:border-amber-500' : ''}
                    />
                    {email && !validateEmail(email) && email.length > 3 && (
                      <p className="text-sm text-amber-600 flex items-center mt-1">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        有効なメールアドレスを入力してください
                      </p>
                    )}
                  </div>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="パスワード"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      required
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
                  <LoadingButton 
                    type="submit" 
                    className="w-full" 
                    loading={emailLoading}
                    disabled={emailLoading || githubLoading}
                  >
                    ログイン
                  </LoadingButton>
                  
                  <div className="text-center">
                    <button
                      type="button"
                      onClick={() => setShowResetForm(true)}
                      className="text-sm text-blue-600 hover:text-blue-800 hover:underline"
                    >
                      パスワードを忘れた場合
                    </button>
                  </div>
                </form>
              </TabsContent>
              
              <TabsContent value="register" className="space-y-4">
                <form onSubmit={handleEmailSignUp} className="space-y-4">
                  <div>
                    <Input
                      type="email"
                      placeholder="メールアドレス"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      required
                      className={email && !validateEmail(email) ? 'border-amber-300 focus:border-amber-500' : ''}
                    />
                    {email && !validateEmail(email) && email.length > 3 && (
                      <p className="text-sm text-amber-600 flex items-center mt-1">
                        <AlertCircle className="w-4 h-4 mr-1" />
                        有効なメールアドレスを入力してください
                      </p>
                    )}
                  </div>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="パスワード（6文字以上）"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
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
                  {password && password.length > 0 && password.length < 6 && (
                    <p className="text-sm text-amber-600 flex items-center">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      パスワードは6文字以上で入力してください
                    </p>
                  )}
                  <LoadingButton 
                    type="submit" 
                    className="w-full" 
                    loading={emailLoading}
                    disabled={emailLoading || githubLoading}
                  >
                    新規登録
                  </LoadingButton>
                </form>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* パスワードリセットフォーム */}
        {showResetForm && (
          <Card>
            <CardHeader>
              <CardTitle>パスワードリセット</CardTitle>
              <CardDescription>
                登録したメールアドレスを入力してください。パスワードリセット用のリンクを送信します。
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handlePasswordReset} className="space-y-4">
                <div>
                  <Input
                    type="email"
                    placeholder="メールアドレス"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    className={email && !validateEmail(email) ? 'border-amber-300 focus:border-amber-500' : ''}
                  />
                  {email && !validateEmail(email) && email.length > 3 && (
                    <p className="text-sm text-amber-600 flex items-center mt-1">
                      <AlertCircle className="w-4 h-4 mr-1" />
                      有効なメールアドレスを入力してください
                    </p>
                  )}
                </div>
                <div className="flex space-x-3">
                  <LoadingButton 
                    type="submit" 
                    className="flex-1" 
                    loading={resetLoading}
                    disabled={resetLoading}
                  >
                    リセットメールを送信
                  </LoadingButton>
                  <Button 
                    type="button"
                    variant="outline" 
                    onClick={() => setShowResetForm(false)}
                    className="flex-1"
                  >
                    キャンセル
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><div>Loading...</div></div>}>
      <LoginForm />
    </Suspense>
  )
}