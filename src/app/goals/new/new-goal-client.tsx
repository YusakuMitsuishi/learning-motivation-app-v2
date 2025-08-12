'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Label } from '@/components/ui/label'
import { Checkbox } from '@/components/ui/checkbox'
import { User } from '@supabase/supabase-js'
import { ArrowLeft, ArrowRight, Copy, CheckCircle, Target, Calendar, Settings, AlertTriangle, Loader2 } from 'lucide-react'

interface Category {
  id: string
  name: string
  type: 'learning' | 'exercise'
  is_predefined: boolean
}

interface TemplateData {
  title: string
  description: string | null
  category_id: string | null
  is_template: boolean
  is_public: boolean
}

interface NewGoalClientProps {
  user: User
  categories: Category[]
  templateData?: TemplateData | null
}

// ウィザードのステップ定義
const WIZARD_STEPS = [
  { id: 'category', title: 'カテゴリ選択', icon: Target, description: 'どんな分野の目標ですか？' },
  { id: 'basic', title: '基本情報', icon: CheckCircle, description: '目標の詳細を入力しましょう' },
  { id: 'schedule', title: 'スケジュール', icon: Calendar, description: '期間を設定しましょう' },
  { id: 'settings', title: '設定', icon: Settings, description: '公開設定を選択しましょう' },
] as const

type WizardStep = typeof WIZARD_STEPS[number]['id']

export default function NewGoalClient({ user, categories, templateData }: NewGoalClientProps) {
  const router = useRouter()
  const supabase = createClient()
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [currentStep, setCurrentStep] = useState<WizardStep>('category')
  const [completedSteps, setCompletedSteps] = useState<Set<WizardStep>>(new Set())
  
  const [formData, setFormData] = useState({
    title: templateData?.title || '',
    description: templateData?.description || '',
    category_id: templateData?.category_id || 'none',
    start_date: new Date().toISOString().split('T')[0],
    end_date: '',
    is_public: templateData?.is_public ?? true,
    is_template: templateData?.is_template ?? false,
    custom_category: ''
  })
  
  const [duplicateGoals, setDuplicateGoals] = useState<any[]>([])
  const [checkingDuplicates, setCheckingDuplicates] = useState(false)

  // 重複目標チェック
  const checkDuplicateGoals = async (title: string) => {
    if (!title.trim() || title.length < 3) {
      setDuplicateGoals([])
      return
    }

    setCheckingDuplicates(true)

    try {
      // タイトルの類似性をチェック（部分一致）
      const { data: existingGoals, error } = await supabase
        .from('goals')
        .select(`
          id,
          title,
          description,
          categories (
            name,
            type
          )
        `)
        .eq('user_id', user.id)
        .ilike('title', `%${title.trim()}%`)

      if (error) throw error

      setDuplicateGoals(existingGoals || [])
    } catch (error) {
      console.error('Duplicate check error:', error)
      setDuplicateGoals([])
    } finally {
      setCheckingDuplicates(false)
    }
  }

  // タイトル変更時のデバウンス処理
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (formData.title.trim()) {
        checkDuplicateGoals(formData.title.trim())
      } else {
        setDuplicateGoals([])
      }
    }, 500)

    return () => clearTimeout(timeoutId)
  }, [formData.title])

  // ステップバリデーション
  const validateStep = (step: WizardStep): boolean => {
    switch (step) {
      case 'category':
        return formData.category_id !== 'none' || formData.custom_category.trim() !== ''
      case 'basic':
        return formData.title.trim() !== '' && formData.title.length >= 3
      case 'schedule':
        return formData.end_date !== '' && new Date(formData.end_date) > new Date(formData.start_date)
      case 'settings':
        return true // 設定ステップは常にOK
      default:
        return false
    }
  }

  // 次のステップに進む
  const goToNextStep = () => {
    if (validateStep(currentStep)) {
      setCompletedSteps(prev => new Set([...prev, currentStep]))
      const currentIndex = WIZARD_STEPS.findIndex(step => step.id === currentStep)
      if (currentIndex < WIZARD_STEPS.length - 1) {
        setCurrentStep(WIZARD_STEPS[currentIndex + 1].id)
      }
    }
  }

  // 前のステップに戻る
  const goToPreviousStep = () => {
    const currentIndex = WIZARD_STEPS.findIndex(step => step.id === currentStep)
    if (currentIndex > 0) {
      setCurrentStep(WIZARD_STEPS[currentIndex - 1].id)
    }
  }

  // ステップに直接移動（完了済みのステップのみ）
  const goToStep = (step: WizardStep) => {
    if (completedSteps.has(step) || step === currentStep) {
      setCurrentStep(step)
    }
  }

  // フォーム送信
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')

    try {
      // 全ステップのバリデーション
      for (const step of WIZARD_STEPS) {
        if (!validateStep(step.id)) {
          throw new Error(`${step.title}の入力に不備があります`)
        }
      }

      let finalCategoryId = formData.category_id

      // カスタムカテゴリが入力されている場合は作成
      if (formData.custom_category.trim() && formData.category_id === 'none') {
        // カテゴリのタイプを推定（学習・運動）
        const categoryType = formData.custom_category.includes('運動') || 
                            formData.custom_category.includes('筋トレ') || 
                            formData.custom_category.includes('ランニング') ? 'exercise' : 'learning'
        
        const { data: newCategory, error: categoryError } = await supabase
          .from('categories')
          .insert({
            name: formData.custom_category.trim(),
            type: categoryType,
            is_predefined: false
          })
          .select()
          .single()

        if (categoryError) throw categoryError
        finalCategoryId = newCategory.id
      }

      const goalData = {
        user_id: user.id,
        title: formData.title,
        description: formData.description || null,
        category_id: finalCategoryId === 'none' ? null : finalCategoryId,
        start_date: formData.start_date,
        end_date: formData.end_date,
        is_public: formData.is_public,
        is_template: formData.is_template,
      }

      const { error } = await supabase
        .from('goals')
        .insert(goalData)

      if (error) throw error

      setMessage('目標を作成しました。')
      setTimeout(() => {
        router.push('/goals')
      }, 1500)

    } catch (error: any) {
      setMessage(`エラー: ${error.message}`)
    } finally {
      setLoading(false)
    }
  }

  const learningCategories = categories.filter(cat => cat.type === 'learning')
  const exerciseCategories = categories.filter(cat => cat.type === 'exercise')

  const currentStepIndex = WIZARD_STEPS.findIndex(step => step.id === currentStep)
  const currentStepData = WIZARD_STEPS[currentStepIndex]

  return (
    <div className="space-y-6">
      {/* ヘッダー */}
      <div className="flex items-center space-x-4">
        <Button variant="ghost" onClick={() => router.back()}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          戻る
        </Button>
        <h2 className="text-2xl font-bold text-gray-900">
          {templateData ? 'テンプレートから目標を作成' : '新しい目標を作成'}
        </h2>
      </div>

      {/* テンプレート情報 */}
      {templateData && (
        <Card className="bg-blue-50 border-blue-200">
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Copy className="w-5 h-5 text-blue-600" />
              <CardTitle className="text-blue-800">テンプレートを使用</CardTitle>
            </div>
            <CardDescription className="text-blue-700">
              他のユーザーの目標計画をベースに、あなたの目標を作成します。
              期間やその他の設定は自由に変更できます。
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* プログレスバー */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            {WIZARD_STEPS.map((step, index) => {
              const Icon = step.icon
              const isCompleted = completedSteps.has(step.id)
              const isCurrent = step.id === currentStep
              const isClickable = isCompleted || isCurrent

              return (
                <div key={step.id} className="flex items-center">
                  <button
                    onClick={() => isClickable && goToStep(step.id)}
                    disabled={!isClickable}
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      isCompleted ? 'bg-green-600 text-white' : 
                      isCurrent ? 'bg-blue-600 text-white' : 
                      'bg-gray-200 text-gray-400'
                    } ${
                      isClickable ? 'hover:scale-105 cursor-pointer' : 'cursor-not-allowed'
                    }`}
                  >
                    {isCompleted ? <CheckCircle className="w-5 h-5" /> : <Icon className="w-5 h-5" />}
                  </button>
                  {index < WIZARD_STEPS.length - 1 && (
                    <div className={`w-16 h-1 mx-2 transition-colors ${
                      isCompleted ? 'bg-green-600' : 'bg-gray-200'
                    }`} />
                  )}
                </div>
              )
            })}
          </div>
          <div className="text-center">
            <h3 className="text-lg font-semibold text-gray-900">{currentStepData.title}</h3>
            <p className="text-sm text-gray-600">{currentStepData.description}</p>
          </div>
        </CardContent>
      </Card>

      {/* ステップコンテンツ */}
      <Card>
        <CardContent className="pt-6">
          {currentStep === 'category' && (
            <div className="space-y-6">
              <div className="space-y-4">
                <h3 className="text-lg font-semibold">カテゴリを選択してください</h3>
                
                {/* 事前定義カテゴリ */}
                <div className="grid grid-cols-2 gap-4">
                  {/* 学習カテゴリ */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-blue-700">学習分野</h4>
                    <div className="space-y-1">
                      {learningCategories.map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, category_id: category.id, custom_category: '' })}
                          className={`w-full p-3 text-left rounded-lg border transition-all ${
                            formData.category_id === category.id 
                              ? 'border-blue-500 bg-blue-50 text-blue-700' 
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {category.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* 運動カテゴリ */}
                  <div className="space-y-2">
                    <h4 className="font-medium text-green-700">運動分野</h4>
                    <div className="space-y-1">
                      {exerciseCategories.map((category) => (
                        <button
                          key={category.id}
                          type="button"
                          onClick={() => setFormData({ ...formData, category_id: category.id, custom_category: '' })}
                          className={`w-full p-3 text-left rounded-lg border transition-all ${
                            formData.category_id === category.id 
                              ? 'border-green-500 bg-green-50 text-green-700' 
                              : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                          }`}
                        >
                          {category.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* カスタムカテゴリ */}
                <div className="space-y-2">
                  <Label htmlFor="custom_category">または、新しいカテゴリを作成</Label>
                  <Input
                    id="custom_category"
                    value={formData.custom_category}
                    onChange={(e) => setFormData({ ...formData, custom_category: e.target.value, category_id: 'none' })}
                    placeholder="例：ピアノ、料理、副業など"
                    maxLength={50}
                  />
                  <p className="text-sm text-gray-500">
                    新しいカテゴリは学習・運動分野に自動分類されます
                  </p>
                </div>

                {/* カテゴリなし */}
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, category_id: 'none', custom_category: '' })}
                  className={`w-full p-3 text-center rounded-lg border transition-all ${
                    formData.category_id === 'none' && !formData.custom_category
                      ? 'border-gray-500 bg-gray-50 text-gray-700' 
                      : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                  }`}
                >
                  カテゴリを設定しない
                </button>
              </div>
            </div>
          )}

          {currentStep === 'basic' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">目標の基本情報を入力してください</h3>
              
              {/* タイトル */}
              <div className="space-y-2">
                <Label htmlFor="title">目標タイトル *</Label>
                <div className="relative">
                  <Input
                    id="title"
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    placeholder="例：3ヶ月でTOEIC800点を目指す"
                    maxLength={200}
                    className={duplicateGoals.length > 0 ? 'border-amber-300' : ''}
                  />
                  {checkingDuplicates && (
                    <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
                      <Loader2 className="w-4 h-4 animate-spin text-gray-400" />
                    </div>
                  )}
                </div>
                
                {/* 重複チェック結果 */}
                {duplicateGoals.length > 0 && (
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
                    <div className="flex items-start space-x-2">
                      <AlertTriangle className="w-5 h-5 text-amber-600 mt-0.5 flex-shrink-0" />
                      <div className="flex-1">
                        <h4 className="text-sm font-medium text-amber-800 mb-2">
                          類似の目標が見つかりました
                        </h4>
                        <div className="space-y-2">
                          {duplicateGoals.slice(0, 3).map((goal) => (
                            <div key={goal.id} className="text-sm text-amber-700">
                              <span className="font-medium">「{goal.title}」</span>
                              {goal.categories && (
                                <span className="ml-2 text-xs bg-amber-100 px-2 py-1 rounded">
                                  {goal.categories.name}
                                </span>
                              )}
                            </div>
                          ))}
                          {duplicateGoals.length > 3 && (
                            <p className="text-xs text-amber-600">
                              他 {duplicateGoals.length - 3} 件
                            </p>
                          )}
                        </div>
                        <p className="text-xs text-amber-600 mt-2">
                          既存の目標と重複していないか確認してください。同じ目標を複数設定することも可能です。
                        </p>
                      </div>
                    </div>
                  </div>
                )}
                
                <p className="text-sm text-gray-500">
                  具体的で分かりやすいタイトルをつけましょう（3〜200文字）
                </p>
              </div>

              {/* 説明 */}
              <div className="space-y-2">
                <Label htmlFor="description">詳細説明</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="目標の詳細、取り組み方法、成功の基準などを記述してください"
                  rows={4}
                />
                <p className="text-sm text-gray-500">
                  目標の背景や具体的な取り組み方法を記述してください（オプション）
                </p>
              </div>
            </div>
          )}

          {currentStep === 'schedule' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">目標の期間を設定してください</h3>
              
              <div className="grid grid-cols-2 gap-4">
                {/* 開始日 */}
                <div className="space-y-2">
                  <Label htmlFor="start_date">開始日 *</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  />
                </div>

                {/* 終了日 */}
                <div className="space-y-2">
                  <Label htmlFor="end_date">終了日（目標達成予定日）*</Label>
                  <Input
                    id="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    min={formData.start_date}
                  />
                </div>
              </div>

              {/* 期間計算表示 */}
              {formData.start_date && formData.end_date && (
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-blue-800">
                    目標期間: {Math.ceil((new Date(formData.end_date).getTime() - new Date(formData.start_date).getTime()) / (1000 * 60 * 60 * 24))}日間
                  </p>
                </div>
              )}

              <p className="text-sm text-gray-500">
                現実的で達成可能な期間を設定しましょう。後から変更することも可能です。
              </p>
            </div>
          )}

          {currentStep === 'settings' && (
            <div className="space-y-6">
              <h3 className="text-lg font-semibold">公開設定を選択してください</h3>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="is_public"
                    checked={formData.is_public}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_public: !!checked })}
                  />
                  <div>
                    <Label htmlFor="is_public" className="text-base font-medium">
                      この目標を他のユーザーに公開する
                    </Label>
                    <p className="text-sm text-gray-500">
                      公開すると、タイムラインで他のユーザーがあなたの記録を見ることができます
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <Checkbox
                    id="is_template"
                    checked={formData.is_template}
                    onCheckedChange={(checked) => setFormData({ ...formData, is_template: !!checked })}
                  />
                  <div>
                    <Label htmlFor="is_template" className="text-base font-medium">
                      この目標をテンプレートとして公開する
                    </Label>
                    <p className="text-sm text-gray-500">
                      他のユーザーがあなたの目標計画を参考にして、同じような目標を作成できます
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* ナビゲーションボタン */}
      <div className="flex justify-between items-center">
        <Button
          variant="outline"
          onClick={goToPreviousStep}
          disabled={currentStepIndex === 0}
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          前へ
        </Button>

        <div className="flex space-x-2">
          {currentStepIndex === WIZARD_STEPS.length - 1 ? (
            <Button
              onClick={handleSubmit}
              disabled={loading || !validateStep(currentStep)}
            >
              {loading ? '作成中...' : '目標を作成'}
            </Button>
          ) : (
            <Button
              onClick={goToNextStep}
              disabled={!validateStep(currentStep)}
            >
              次へ
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          )}
        </div>
      </div>

      {/* メッセージ表示 */}
      {message && (
        <Card className={message.includes('エラー') ? 'border-red-200 bg-red-50' : 'border-green-200 bg-green-50'}>
          <CardContent className="pt-4">
            <p className={message.includes('エラー') ? 'text-red-800' : 'text-green-800'}>
              {message}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}