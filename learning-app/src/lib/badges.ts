import { createClient } from '@/lib/supabase/client'

export interface Badge {
  id: string
  name: string
  description: string
  icon: string
  color: string
  category: string
  condition_type: string
  condition_value: number
  rarity: 'common' | 'rare' | 'epic' | 'legendary'
  sort_order: number
  is_active: boolean
  earned_at?: string
}

export interface UserBadge {
  id: string
  user_id: string
  badge_id: string
  earned_at: string
  is_displayed: boolean
  badge: Badge
}

export interface BadgeProgress {
  badge: Badge
  current_value: number
  target_value: number
  percentage: number
  is_earned: boolean
}

// バッジの獲得条件をチェックする関数
export async function checkBadgeConditions(userId: string): Promise<Badge[]> {
  const supabase = createClient()
  const newBadges: Badge[] = []

  try {
    // 既に獲得済みのバッジを取得
    const { data: earnedBadges } = await supabase
      .from('user_badges')
      .select('badge_id')
      .eq('user_id', userId)

    const earnedBadgeIds = earnedBadges?.map(b => b.badge_id) || []

    // すべてのアクティブなバッジを取得
    const { data: allBadges } = await supabase
      .from('badges')
      .select('*')
      .eq('is_active', true)

    if (!allBadges) return newBadges

    // ユーザーの統計情報を取得
    const stats = await getUserStats(userId)

    // 各バッジの条件をチェック
    for (const badge of allBadges) {
      if (earnedBadgeIds.includes(badge.id)) continue // 既に獲得済み

      const shouldEarn = await checkBadgeCondition(badge, stats, userId)
      if (shouldEarn) {
        // バッジを付与
        const { error } = await supabase
          .from('user_badges')
          .insert({
            user_id: userId,
            badge_id: badge.id
          })

        if (!error) {
          newBadges.push(badge)
        }
      }
    }

    return newBadges
  } catch (error) {
    console.error('Badge condition check error:', error)
    return []
  }
}

// ユーザーの統計情報を取得
async function getUserStats(userId: string) {
  const supabase = createClient()

  // 基本統計
  const { data: records } = await supabase
    .from('records')
    .select('*')
    .eq('user_id', userId)
    .order('record_date', { ascending: true })

  const { data: likes } = await supabase
    .from('likes')
    .select('*')
    .eq('user_id', userId)

  const { data: receivedLikes } = await supabase
    .from('likes')
    .select('record_id, records!inner(user_id)')
    .eq('records.user_id', userId)

  const { data: comments } = await supabase
    .from('comments')
    .select('*')
    .eq('user_id', userId)

  const { data: receivedComments } = await supabase
    .from('comments')
    .select('record_id, records!inner(user_id)')
    .eq('records.user_id', userId)

  // 連続記録日数を計算
  const consecutiveDays = calculateConsecutiveDays(records || [])

  // 総記録時間を計算（分）
  const totalMinutes = (records || []).reduce((sum, record) => {
    return sum + (record.duration_minutes || 0)
  }, 0)

  // 今日の記録時間を計算
  const today = new Date().toISOString().split('T')[0]
  const todayMinutes = (records || [])
    .filter(record => record.record_date === today)
    .reduce((sum, record) => sum + (record.duration_minutes || 0), 0)

  return {
    total_records: records?.length || 0,
    consecutive_days: consecutiveDays,
    total_minutes: totalMinutes,
    today_minutes: todayMinutes,
    likes_given: likes?.length || 0,
    likes_received: receivedLikes?.length || 0,
    comments_given: comments?.length || 0,
    comments_received: receivedComments?.length || 0,
    records: records || []
  }
}

// 連続記録日数を計算
function calculateConsecutiveDays(records: any[]): number {
  if (records.length === 0) return 0

  const dates = [...new Set(records.map(r => r.record_date))].sort()
  let consecutive = 1
  let maxConsecutive = 1

  for (let i = 1; i < dates.length; i++) {
    const prevDate = new Date(dates[i - 1])
    const currentDate = new Date(dates[i])
    const dayDiff = Math.floor((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24))

    if (dayDiff === 1) {
      consecutive++
      maxConsecutive = Math.max(maxConsecutive, consecutive)
    } else {
      consecutive = 1
    }
  }

  // 最新の記録が今日または昨日でない場合、現在の連続記録は0
  const latestDate = new Date(dates[dates.length - 1])
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  const latestDateStr = latestDate.toISOString().split('T')[0]
  const todayStr = today.toISOString().split('T')[0]
  const yesterdayStr = yesterday.toISOString().split('T')[0]

  if (latestDateStr !== todayStr && latestDateStr !== yesterdayStr) {
    return 0
  }

  return maxConsecutive
}

// 個別のバッジ条件をチェック
async function checkBadgeCondition(badge: Badge, stats: any, userId: string): Promise<boolean> {
  switch (badge.condition_type) {
    case 'first_record':
      return stats.total_records >= 1

    case 'consecutive_days':
      return stats.consecutive_days >= badge.condition_value

    case 'total_records':
      return stats.total_records >= badge.condition_value

    case 'total_hours':
      return stats.total_minutes >= badge.condition_value

    case 'daily_hours':
      return stats.today_minutes >= badge.condition_value

    case 'likes_given':
      return stats.likes_given >= badge.condition_value

    case 'likes_received':
      return stats.likes_received >= badge.condition_value

    case 'comments_given':
      return stats.comments_given >= badge.condition_value

    case 'comments_received':
      return stats.comments_received >= badge.condition_value

    case 'early_morning':
      return await checkSpecialCondition(badge, 'early_morning', userId)

    case 'late_night':
      return await checkSpecialCondition(badge, 'late_night', userId)

    case 'weekend_warrior':
      return await checkSpecialCondition(badge, 'weekend_warrior', userId)

    case 'perfect_progress':
      return await checkSpecialCondition(badge, 'perfect_progress', userId)

    default:
      return false
  }
}

// 特別な条件をチェック
async function checkSpecialCondition(badge: Badge, type: string, userId: string): Promise<boolean> {
  const supabase = createClient()

  switch (type) {
    case 'early_morning': {
      const { data: records } = await supabase
        .from('records')
        .select('created_at')
        .eq('user_id', userId)

      const earlyMorningCount = (records || []).filter(record => {
        const hour = new Date(record.created_at).getHours()
        return hour < 6
      }).length

      return earlyMorningCount >= badge.condition_value
    }

    case 'late_night': {
      const { data: records } = await supabase
        .from('records')
        .select('created_at')
        .eq('user_id', userId)

      const lateNightCount = (records || []).filter(record => {
        const hour = new Date(record.created_at).getHours()
        return hour >= 22
      }).length

      return lateNightCount >= badge.condition_value
    }

    case 'weekend_warrior': {
      const { data: records } = await supabase
        .from('records')
        .select('record_date')
        .eq('user_id', userId)

      const weekendCount = (records || []).filter(record => {
        const day = new Date(record.record_date).getDay()
        return day === 0 || day === 6 // 日曜日または土曜日
      }).length

      return weekendCount >= badge.condition_value
    }

    case 'perfect_progress': {
      const { data: records } = await supabase
        .from('records')
        .select('progress_rate')
        .eq('user_id', userId)

      const perfectCount = (records || []).filter(record => 
        record.progress_rate === 100
      ).length

      return perfectCount >= badge.condition_value
    }

    default:
      return false
  }
}

// ユーザーのバッジ一覧を取得
export async function getUserBadges(userId: string): Promise<UserBadge[]> {
  const supabase = createClient()

  const { data: userBadges } = await supabase
    .from('user_badges')
    .select(`
      *,
      badge:badges(*)
    `)
    .eq('user_id', userId)
    .order('earned_at', { ascending: false })

  return userBadges || []
}

// すべてのバッジとユーザーの獲得状況を取得
export async function getAllBadgesWithProgress(userId: string): Promise<BadgeProgress[]> {
  const supabase = createClient()

  const { data: allBadges } = await supabase
    .from('badges')
    .select('*')
    .eq('is_active', true)
    .order('sort_order')

  const { data: earnedBadges } = await supabase
    .from('user_badges')
    .select('badge_id, earned_at')
    .eq('user_id', userId)

  if (!allBadges) return []

  const earnedBadgeMap = new Map(
    (earnedBadges || []).map(eb => [eb.badge_id, eb.earned_at])
  )

  const stats = await getUserStats(userId)

  return allBadges.map(badge => {
    const isEarned = earnedBadgeMap.has(badge.id)
    const currentValue = getCurrentValueForBadge(badge, stats)
    
    return {
      badge,
      current_value: currentValue,
      target_value: badge.condition_value,
      percentage: Math.min(100, Math.round((currentValue / badge.condition_value) * 100)),
      is_earned: isEarned
    }
  })
}

// バッジの現在の進捗値を取得
function getCurrentValueForBadge(badge: Badge, stats: any): number {
  switch (badge.condition_type) {
    case 'first_record':
      return stats.total_records > 0 ? 1 : 0
    case 'consecutive_days':
      return stats.consecutive_days
    case 'total_records':
      return stats.total_records
    case 'total_hours':
      return stats.total_minutes
    case 'daily_hours':
      return stats.today_minutes
    case 'likes_given':
      return stats.likes_given
    case 'likes_received':
      return stats.likes_received
    case 'comments_given':
      return stats.comments_given
    case 'comments_received':
      return stats.comments_received
    default:
      return 0
  }
}