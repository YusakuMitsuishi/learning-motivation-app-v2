// データベース型定義
// Supabaseのテーブル構造に基づく型定義

export interface Database {
  public: {
    Tables: {
      user_profiles: {
        Row: {
          id: string
          nickname: string
          avatar_url: string | null
          bio: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          nickname: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          nickname?: string
          avatar_url?: string | null
          bio?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      categories: {
        Row: {
          id: string
          name: string
          type: 'learning' | 'exercise'
          is_predefined: boolean
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          type: 'learning' | 'exercise'
          is_predefined?: boolean
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          type?: 'learning' | 'exercise'
          is_predefined?: boolean
          created_at?: string
        }
      }
      goals: {
        Row: {
          id: string
          user_id: string
          category_id: string | null
          title: string
          description: string | null
          start_date: string
          end_date: string
          is_public: boolean
          is_template: boolean
          template_usage_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          category_id?: string | null
          title: string
          description?: string | null
          start_date: string
          end_date: string
          is_public?: boolean
          is_template?: boolean
          template_usage_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          category_id?: string | null
          title?: string
          description?: string | null
          start_date?: string
          end_date?: string
          is_public?: boolean
          is_template?: boolean
          template_usage_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      milestones: {
        Row: {
          id: string
          goal_id: string
          title: string
          description: string | null
          target_value: number | null
          target_unit: string | null
          due_date: string | null
          is_completed: boolean
          completed_at: string | null
          sort_order: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          goal_id: string
          title: string
          description?: string | null
          target_value?: number | null
          target_unit?: string | null
          due_date?: string | null
          is_completed?: boolean
          completed_at?: string | null
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          goal_id?: string
          title?: string
          description?: string | null
          target_value?: number | null
          target_unit?: string | null
          due_date?: string | null
          is_completed?: boolean
          completed_at?: string | null
          sort_order?: number
          created_at?: string
          updated_at?: string
        }
      }
      daily_records: {
        Row: {
          id: string
          user_id: string
          goal_id: string
          content: string
          materials_used: string | null
          amazon_product_asin: string | null
          amazon_product_title: string | null
          amazon_product_image_url: string | null
          progress_percentage: number | null
          time_spent_minutes: number | null
          record_date: string
          is_public: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          goal_id: string
          content: string
          materials_used?: string | null
          amazon_product_asin?: string | null
          amazon_product_title?: string | null
          amazon_product_image_url?: string | null
          progress_percentage?: number | null
          time_spent_minutes?: number | null
          record_date: string
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          goal_id?: string
          content?: string
          materials_used?: string | null
          amazon_product_asin?: string | null
          amazon_product_title?: string | null
          amazon_product_image_url?: string | null
          progress_percentage?: number | null
          time_spent_minutes?: number | null
          record_date?: string
          is_public?: boolean
          created_at?: string
          updated_at?: string
        }
      }
      record_likes: {
        Row: {
          id: string
          user_id: string
          record_id: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          record_id: string
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          record_id?: string
          created_at?: string
        }
      }
      record_comments: {
        Row: {
          id: string
          user_id: string
          record_id: string
          content: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          record_id: string
          content: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          record_id?: string
          content?: string
          created_at?: string
          updated_at?: string
        }
      }
      badges: {
        Row: {
          id: string
          name: string
          description: string | null
          icon_name: string | null
          condition_type: string
          condition_value: number
          created_at: string
        }
        Insert: {
          id?: string
          name: string
          description?: string | null
          icon_name?: string | null
          condition_type: string
          condition_value: number
          created_at?: string
        }
        Update: {
          id?: string
          name?: string
          description?: string | null
          icon_name?: string | null
          condition_type?: string
          condition_value?: number
          created_at?: string
        }
      }
      user_badges: {
        Row: {
          id: string
          user_id: string
          badge_id: string
          earned_at: string
        }
        Insert: {
          id?: string
          user_id: string
          badge_id: string
          earned_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          badge_id?: string
          earned_at?: string
        }
      }
      daily_awards: {
        Row: {
          id: string
          award_date: string
          award_type: string
          user_id: string
          record_id: string
          award_value: number | null
          created_at: string
        }
        Insert: {
          id?: string
          award_date: string
          award_type: string
          user_id: string
          record_id: string
          award_value?: number | null
          created_at?: string
        }
        Update: {
          id?: string
          award_date?: string
          award_type?: string
          user_id?: string
          record_id?: string
          award_value?: number | null
          created_at?: string
        }
      }
      content_reports: {
        Row: {
          id: string
          reporter_user_id: string
          content_type: 'record' | 'comment'
          content_id: string
          reason: string
          description: string | null
          status: 'pending' | 'reviewed' | 'resolved'
          created_at: string
          resolved_at: string | null
        }
        Insert: {
          id?: string
          reporter_user_id: string
          content_type: 'record' | 'comment'
          content_id: string
          reason: string
          description?: string | null
          status?: 'pending' | 'reviewed' | 'resolved'
          created_at?: string
          resolved_at?: string | null
        }
        Update: {
          id?: string
          reporter_user_id?: string
          content_type?: 'record' | 'comment'
          content_id?: string
          reason?: string
          description?: string | null
          status?: 'pending' | 'reviewed' | 'resolved'
          created_at?: string
          resolved_at?: string | null
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

// 便利な型エイリアス
export type UserProfile = Database['public']['Tables']['user_profiles']['Row']
export type UserProfileInsert = Database['public']['Tables']['user_profiles']['Insert']
export type UserProfileUpdate = Database['public']['Tables']['user_profiles']['Update']

export type Category = Database['public']['Tables']['categories']['Row']
export type Goal = Database['public']['Tables']['goals']['Row']
export type GoalInsert = Database['public']['Tables']['goals']['Insert']
export type GoalUpdate = Database['public']['Tables']['goals']['Update']

export type Milestone = Database['public']['Tables']['milestones']['Row']
export type MilestoneInsert = Database['public']['Tables']['milestones']['Insert']
export type MilestoneUpdate = Database['public']['Tables']['milestones']['Update']

export type DailyRecord = Database['public']['Tables']['daily_records']['Row']
export type DailyRecordInsert = Database['public']['Tables']['daily_records']['Insert']
export type DailyRecordUpdate = Database['public']['Tables']['daily_records']['Update']

export type RecordLike = Database['public']['Tables']['record_likes']['Row']
export type RecordComment = Database['public']['Tables']['record_comments']['Row']

export type Badge = Database['public']['Tables']['badges']['Row']
export type UserBadge = Database['public']['Tables']['user_badges']['Row']
export type DailyAward = Database['public']['Tables']['daily_awards']['Row']

// 拡張された型（JOIN結果など）
export type GoalWithCategory = Goal & {
  categories?: Category | null
}

export type DailyRecordWithDetails = DailyRecord & {
  user_profiles?: UserProfile | null
  goals?: GoalWithCategory | null
  record_likes?: RecordLike[]
  record_comments?: (RecordComment & {
    user_profiles?: UserProfile | null
  })[]
}

export type UserProfileWithBadges = UserProfile & {
  user_badges?: (UserBadge & {
    badges?: Badge | null
  })[]
}