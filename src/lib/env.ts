/**
 * 環境変数の型安全性とバリデーション
 */

function getEnvVar(key: string, defaultValue?: string): string {
  const value = process.env[key] || defaultValue
  
  if (!value) {
    throw new Error(`Missing required environment variable: ${key}`)
  }
  
  return value
}

function getPublicEnvVar(key: string, defaultValue?: string): string {
  if (!key.startsWith('NEXT_PUBLIC_')) {
    throw new Error(`Public environment variable must start with NEXT_PUBLIC_: ${key}`)
  }
  
  return getEnvVar(key, defaultValue)
}

// 公開される環境変数（クライアントサイドでも使用可能）
export const publicEnv = {
  supabaseUrl: getPublicEnvVar('NEXT_PUBLIC_SUPABASE_URL'),
  supabaseAnonKey: getPublicEnvVar('NEXT_PUBLIC_SUPABASE_ANON_KEY'),
} as const

// サーバーサイドでのみ使用される機密環境変数
export const privateEnv = {
  supabaseServiceRoleKey: getEnvVar('SUPABASE_SERVICE_ROLE_KEY', 'not-set'),
  amazonAccessKeyId: getEnvVar('AMAZON_ACCESS_KEY_ID', 'not-set'),
  amazonSecretAccessKey: getEnvVar('AMAZON_SECRET_ACCESS_KEY', 'not-set'),
  amazonPartnerTag: getEnvVar('AMAZON_PARTNER_TAG', 'not-set'),
} as const

// 環境変数の存在チェック
export function validateEnvironment() {
  const requiredPublicVars = [
    'NEXT_PUBLIC_SUPABASE_URL',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY'
  ]
  
  const missingVars = requiredPublicVars.filter(key => !process.env[key])
  
  if (missingVars.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missingVars.join(', ')}`
    )
  }
  
  // URLの形式確認
  try {
    new URL(publicEnv.supabaseUrl)
  } catch {
    throw new Error('NEXT_PUBLIC_SUPABASE_URL must be a valid URL')
  }
  
  // JWTトークンの基本チェック
  if (!publicEnv.supabaseAnonKey.startsWith('eyJ')) {
    throw new Error('NEXT_PUBLIC_SUPABASE_ANON_KEY must be a valid JWT token')
  }
}

// 開発環境での警告
if (process.env.NODE_ENV === 'development') {
  try {
    validateEnvironment()
  } catch (error) {
    console.warn('⚠️  Environment validation warning:', error)
  }
}