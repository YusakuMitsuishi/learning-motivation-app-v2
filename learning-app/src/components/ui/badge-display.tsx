import React from 'react'
import { Badge as UIBadge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { Progress } from '@/components/ui/progress'
import { Badge, BadgeProgress } from '@/lib/badges'
import { 
  Star, Calendar, CalendarCheck, CalendarDays, Trophy, Crown, Gem,
  Zap, Target, Award, Medal, Diamond,
  Clock, Timer, Clock4,
  Heart, ThumbsUp, MessageCircle, MessageSquare,
  Sunrise, Moon, CalendarHeart, CheckCircle2
} from 'lucide-react'

// アイコンマッピング
const iconMap = {
  'star': Star,
  'calendar': Calendar,
  'calendar-check': CalendarCheck,
  'calendar-days': CalendarDays,
  'trophy': Trophy,
  'crown': Crown,
  'gem': Gem,
  'zap': Zap,
  'target': Target,
  'award': Award,
  'medal': Medal,
  'diamond': Diamond,
  'clock': Clock,
  'timer': Timer,
  'clock-4': Clock4,
  'stopwatch': Clock,
  'heart': Heart,
  'thumbs-up': ThumbsUp,
  'message-circle': MessageCircle,
  'message-square': MessageSquare,
  'sunrise': Sunrise,
  'moon': Moon,
  'calendar-heart': CalendarHeart,
  'check-circle-2': CheckCircle2
}

// レアリティカラーマッピング
const rarityColors = {
  common: {
    bg: 'bg-gray-100',
    text: 'text-gray-700',
    border: 'border-gray-300',
    icon: 'text-gray-600'
  },
  rare: {
    bg: 'bg-blue-100',
    text: 'text-blue-700',
    border: 'border-blue-300',
    icon: 'text-blue-600'
  },
  epic: {
    bg: 'bg-purple-100',
    text: 'text-purple-700',
    border: 'border-purple-300',
    icon: 'text-purple-600'
  },
  legendary: {
    bg: 'bg-yellow-100',
    text: 'text-yellow-700',
    border: 'border-yellow-300',
    icon: 'text-yellow-600'
  }
}

interface BadgeDisplayProps {
  badge: Badge
  earned?: boolean
  earnedAt?: string
  size?: 'sm' | 'md' | 'lg'
  showDescription?: boolean
  className?: string
}

export function BadgeDisplay({ 
  badge, 
  earned = false, 
  earnedAt,
  size = 'md', 
  showDescription = false,
  className = '' 
}: BadgeDisplayProps) {
  const IconComponent = iconMap[badge.icon as keyof typeof iconMap] || Star
  const colors = rarityColors[badge.rarity]
  
  const sizeClasses = {
    sm: 'w-12 h-12',
    md: 'w-16 h-16',
    lg: 'w-20 h-20'
  }
  
  const iconSizes = {
    sm: 'w-6 h-6',
    md: 'w-8 h-8',
    lg: 'w-10 h-10'
  }

  return (
    <div className={`flex flex-col items-center space-y-2 ${className}`}>
      <div 
        className={`
          ${sizeClasses[size]} 
          ${earned ? colors.bg : 'bg-gray-50'} 
          ${earned ? colors.border : 'border-gray-200'} 
          border-2 rounded-full flex items-center justify-center
          ${!earned ? 'opacity-50' : ''}
          transition-all duration-200 hover:scale-105
        `}
      >
        <IconComponent 
          className={`
            ${iconSizes[size]} 
            ${earned ? colors.icon : 'text-gray-400'}
          `} 
        />
      </div>
      
      <div className="text-center">
        <p className={`font-medium text-sm ${earned ? 'text-gray-900' : 'text-gray-500'}`}>
          {badge.name}
        </p>
        {earnedAt && (
          <p className="text-xs text-gray-500">
            {new Date(earnedAt).toLocaleDateString('ja-JP')}
          </p>
        )}
        {showDescription && (
          <p className="text-xs text-gray-600 max-w-24 mt-1">
            {badge.description}
          </p>
        )}
      </div>
      
      <UIBadge variant="outline" className={`text-xs ${colors.text}`}>
        {badge.rarity === 'common' && 'Common'}
        {badge.rarity === 'rare' && 'Rare'}
        {badge.rarity === 'epic' && 'Epic'}
        {badge.rarity === 'legendary' && 'Legendary'}
      </UIBadge>
    </div>
  )
}

interface BadgeProgressDisplayProps {
  badgeProgress: BadgeProgress
  className?: string
}

export function BadgeProgressDisplay({ badgeProgress, className = '' }: BadgeProgressDisplayProps) {
  const { badge, current_value, target_value, percentage, is_earned } = badgeProgress
  
  return (
    <Card className={`${className} ${is_earned ? 'bg-green-50 border-green-200' : ''}`}>
      <CardContent className="p-4">
        <div className="flex items-start space-x-3">
          <BadgeDisplay 
            badge={badge} 
            earned={is_earned}
            size="sm"
          />
          
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-medium text-gray-900 truncate">
                {badge.name}
              </h3>
              {is_earned && (
                <UIBadge className="bg-green-100 text-green-800">
                  獲得済み
                </UIBadge>
              )}
            </div>
            
            <p className="text-sm text-gray-600 mb-3">
              {badge.description}
            </p>
            
            {!is_earned && (
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">
                    進捗: {current_value} / {target_value}
                  </span>
                  <span className="text-gray-600">
                    {percentage}%
                  </span>
                </div>
                <Progress value={percentage} className="h-2" />
              </div>
            )}
            
            {is_earned && (
              <div className="text-sm text-green-600 font-medium">
                ✓ 獲得完了
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  )
}

interface BadgeGridProps {
  badges: Badge[]
  earnedBadgeIds?: string[]
  className?: string
}

export function BadgeGrid({ badges, earnedBadgeIds = [], className = '' }: BadgeGridProps) {
  return (
    <div className={`grid grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-4 ${className}`}>
      {badges.map((badge) => (
        <BadgeDisplay
          key={badge.id}
          badge={badge}
          earned={earnedBadgeIds.includes(badge.id)}
          size="md"
        />
      ))}
    </div>
  )
}