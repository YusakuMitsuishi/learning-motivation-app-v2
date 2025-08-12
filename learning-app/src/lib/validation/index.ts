import { z } from 'zod'
import { sanitizeInput } from '@/lib/auth/security'

/**
 * 共通のバリデーションスキーマ
 */

// 基本的な文字列（XSS対策済み）
const sanitizedString = (maxLength: number = 1000) => 
  z.string()
    .min(1, '入力が必要です')
    .max(maxLength, `${maxLength}文字以内で入力してください`)
    .transform(sanitizeInput)

// メールアドレス
export const emailSchema = z
  .string()
  .email('有効なメールアドレスを入力してください')
  .min(3, 'メールアドレスが短すぎます')
  .max(254, 'メールアドレスが長すぎます') // RFC 5321 制限

// パスワード
export const passwordSchema = z
  .string()
  .min(6, 'パスワードは6文字以上である必要があります')
  .max(128, 'パスワードは128文字以内である必要があります')
  .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message: 'パスワードには大文字、小文字、数字を含める必要があります'
  })

// ニックネーム
export const nicknameSchema = sanitizedString(50)
  .regex(/^[a-zA-Z0-9_\u3040-\u309F\u30A0-\u30FF\u4E00-\u9FAF\u3400-\u4DBF]+$/, {
    message: 'ニックネームには英数字、ひらがな、カタカナ、漢字、アンダースコアのみ使用できます'
  })

// URL（安全性チェック付き）
export const urlSchema = z
  .string()
  .url('有効なURLを入力してください')
  .refine(url => {
    try {
      const parsed = new URL(url)
      // 危険なスキームを除外
      const allowedSchemes = ['http', 'https']
      return allowedSchemes.includes(parsed.protocol.replace(':', ''))
    } catch {
      return false
    }
  }, {
    message: 'HTTPまたはHTTPSのURLのみ許可されています'
  })

// 日付（範囲チェック付き）
export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD形式で入力してください')
  .refine(dateStr => {
    const date = new Date(dateStr)
    const now = new Date()
    const oneYearAgo = new Date()
    oneYearAgo.setFullYear(now.getFullYear() - 1)
    const oneYearLater = new Date()
    oneYearLater.setFullYear(now.getFullYear() + 1)
    
    return date >= oneYearAgo && date <= oneYearLater
  }, {
    message: '日付は過去1年から未来1年の範囲で入力してください'
  })

/**
 * フォーム固有のバリデーションスキーマ
 */

// ユーザープロフィール
export const userProfileSchema = z.object({
  nickname: nicknameSchema,
  avatar_url: urlSchema.optional(),
})

// 目標作成・編集
export const goalSchema = z.object({
  title: sanitizedString(200),
  description: sanitizedString(2000).optional(),
  category_id: z.string().uuid('無効なカテゴリIDです').optional(),
  start_date: dateSchema,
  end_date: dateSchema,
  is_public: z.boolean().default(false),
  is_template: z.boolean().default(false),
}).refine(data => {
  const startDate = new Date(data.start_date)
  const endDate = new Date(data.end_date)
  return startDate < endDate
}, {
  message: '終了日は開始日より後である必要があります',
  path: ['end_date']
})

// 記録作成・編集
export const recordSchema = z.object({
  content: sanitizedString(1000),
  material_name: sanitizedString(200).optional(),
  material_url: urlSchema.optional(),
  progress_rate: z.number()
    .min(0, '進捗率は0以上である必要があります')
    .max(100, '進捗率は100以下である必要があります')
    .optional(),
  duration_minutes: z.number()
    .int('時間は整数で入力してください')
    .min(0, '時間は0以上である必要があります')
    .max(1440, '時間は24時間(1440分)以下である必要があります')
    .optional(),
  record_date: dateSchema,
  is_public: z.boolean().default(false),
})

// ログイン
export const loginSchema = z.object({
  email: emailSchema,
  password: z.string().min(1, 'パスワードを入力してください'),
})

// 新規登録
export const signupSchema = z.object({
  email: emailSchema,
  password: passwordSchema,
})

// パスワードリセット
export const passwordResetSchema = z.object({
  email: emailSchema,
})

// パスワード更新
export const passwordUpdateSchema = z.object({
  password: passwordSchema,
  confirmPassword: passwordSchema,
}).refine(data => data.password === data.confirmPassword, {
  message: 'パスワードが一致しません',
  path: ['confirmPassword']
})

/**
 * ヘルパー関数
 */

// HTMLエスケープ
export function escapeHtml(text: string): string {
  const div = document.createElement('div')
  div.textContent = text
  return div.innerHTML
}

// マークダウンの安全性チェック（基本版）
export function sanitizeMarkdown(markdown: string): string {
  return markdown
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '') // スクリプトタグ
    .replace(/javascript:/gi, '') // javascriptスキーム
    .replace(/on\w+\s*=/gi, '') // イベントハンドラ
    .replace(/<iframe/gi, '') // iframe
    .replace(/<object/gi, '') // object
    .replace(/<embed/gi, '') // embed
}

// ファイル名の安全性チェック
export function sanitizeFilename(filename: string): string {
  return filename
    .replace(/[<>:"/\\|?*]/g, '_') // Windows予約文字
    .replace(/\.\./g, '_') // パストラバーサル
    .replace(/^\.+/, '') // 隠しファイル防止
    .substring(0, 255) // 長さ制限
}

// SQLインジェクション対策用エスケープ（Supabaseでは不要だが念のため）
export function escapeSqlString(str: string): string {
  return str.replace(/'/g, "''")
}

/**
 * バリデーションエラーの統一フォーマット
 */
export interface ValidationError {
  field: string
  message: string
}

export function formatZodError(error: z.ZodError): ValidationError[] {
  return error.errors.map(err => ({
    field: err.path.join('.'),
    message: err.message
  }))
}

/**
 * クライアントサイドでの安全なフォーム処理
 */
export function createSafeFormHandler<T extends z.ZodType>(
  schema: T,
  onSuccess: (data: z.infer<T>) => void,
  onError?: (errors: ValidationError[]) => void
) {
  return (formData: unknown) => {
    try {
      const validatedData = schema.parse(formData)
      onSuccess(validatedData)
    } catch (error) {
      if (error instanceof z.ZodError) {
        const formattedErrors = formatZodError(error)
        onError?.(formattedErrors)
      } else {
        onError?.([{ field: 'general', message: '予期しないエラーが発生しました' }])
      }
    }
  }
}