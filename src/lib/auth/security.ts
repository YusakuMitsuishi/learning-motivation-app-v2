import { createClient } from '@/lib/supabase/server'
import { User } from '@supabase/supabase-js'
import { cookies } from 'next/headers'

export interface AuthResult {
  user: User | null
  error: string | null
}

export interface AdminAuthResult extends AuthResult {
  isAdmin: boolean
}

/**
 * サーバーサイドでの認証チェック
 */
export async function getServerUser(): Promise<AuthResult> {
  try {
    const supabase = createClient()
    const { data: { user }, error } = await supabase.auth.getUser()
    
    if (error) {
      return { user: null, error: error.message }
    }
    
    return { user, error: null }
  } catch (error) {
    return { 
      user: null, 
      error: error instanceof Error ? error.message : 'Authentication failed' 
    }
  }
}

/**
 * 管理者権限のチェック
 */
export async function getServerAdmin(): Promise<AdminAuthResult> {
  const authResult = await getServerUser()
  
  if (!authResult.user) {
    return { ...authResult, isAdmin: false }
  }
  
  try {
    const supabase = createClient()
    const { data: profile, error } = await supabase
      .from('users')
      .select('is_admin')
      .eq('id', authResult.user.id)
      .single()
    
    if (error) {
      return { 
        user: authResult.user, 
        error: 'Failed to check admin status', 
        isAdmin: false 
      }
    }
    
    return { 
      user: authResult.user, 
      error: null, 
      isAdmin: profile?.is_admin || false 
    }
  } catch (error) {
    return { 
      user: authResult.user, 
      error: error instanceof Error ? error.message : 'Admin check failed', 
      isAdmin: false 
    }
  }
}

/**
 * リソースの所有者チェック
 */
export async function checkResourceOwnership(
  resourceUserId: string, 
  currentUserId?: string
): Promise<boolean> {
  if (!currentUserId) {
    const authResult = await getServerUser()
    if (!authResult.user) {
      return false
    }
    currentUserId = authResult.user.id
  }
  
  return resourceUserId === currentUserId
}

/**
 * セキュリティログ（開発・デバッグ用）
 */
export function logSecurityEvent(
  event: 'auth_attempt' | 'auth_success' | 'auth_failure' | 'unauthorized_access',
  details: Record<string, any> = {}
) {
  if (process.env.NODE_ENV === 'development') {
    console.log(`🛡️  Security Event: ${event}`, details)
  }
  
  // 本番環境では外部ログサービスに送信することを推奨
  // 例：Sentry、LogRocket、CloudWatch など
}

/**
 * レート制限チェック（簡易版）
 */
const rateLimitStore = new Map<string, { count: number; lastReset: number }>()

export function checkRateLimit(
  identifier: string, 
  maxRequests: number = 100, 
  windowMs: number = 60000 // 1分
): boolean {
  const now = Date.now()
  const record = rateLimitStore.get(identifier)
  
  if (!record || now - record.lastReset > windowMs) {
    rateLimitStore.set(identifier, { count: 1, lastReset: now })
    return true
  }
  
  if (record.count >= maxRequests) {
    return false
  }
  
  record.count++
  return true
}

/**
 * CSRFトークンの生成（セッション固有）
 */
export function generateCSRFToken(): string {
  return Array.from(crypto.getRandomValues(new Uint8Array(32)))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('')
}

/**
 * 入力値のサニタイゼーション
 */
export function sanitizeInput(input: string): string {
  return input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // スクリプトタグ除去
    .replace(/javascript:/gi, '') // javascript: スキーム除去
    .replace(/on\w+\s*=/gi, '') // イベントハンドラ除去
    .trim()
}

/**
 * パスワード強度チェック
 */
export function validatePasswordStrength(password: string): {
  isValid: boolean
  issues: string[]
} {
  const issues: string[] = []
  
  if (password.length < 8) {
    issues.push('パスワードは8文字以上である必要があります')
  }
  
  if (!/[A-Z]/.test(password)) {
    issues.push('大文字を含む必要があります')
  }
  
  if (!/[a-z]/.test(password)) {
    issues.push('小文字を含む必要があります')
  }
  
  if (!/\d/.test(password)) {
    issues.push('数字を含む必要があります')
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    issues.push('特殊文字を含む必要があります')
  }
  
  // よくあるパスワードパターンのチェック
  const commonPatterns = [
    /^123456/,
    /^password/i,
    /^qwerty/i,
    /^admin/i,
    /^letmein/i
  ]
  
  if (commonPatterns.some(pattern => pattern.test(password))) {
    issues.push('よく使われるパスワードは避けてください')
  }
  
  return {
    isValid: issues.length === 0,
    issues
  }
}