export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          nickname: string
          avatar_url: string | null
          created_at: string
          updated_at: string
          last_login_at: string | null
          is_admin: boolean
        }
        Insert: {
          id?: string
          email: string
          nickname: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          last_login_at?: string | null
          is_admin?: boolean
        }
        Update: {
          id?: string
          email?: string
          nickname?: string
          avatar_url?: string | null
          created_at?: string
          updated_at?: string
          last_login_at?: string | null
          is_admin?: boolean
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
          created_at?: string
          updated_at?: string
        }
      }
      records: {
        Row: {
          id: string
          user_id: string
          goal_id: string
          content: string
          materials: string | null
          amazon_product_data: any | null
          progress_rate: number | null
          duration_minutes: number | null
          is_public: boolean
          record_date: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          goal_id: string
          content: string
          materials?: string | null
          amazon_product_data?: any | null
          progress_rate?: number | null
          duration_minutes?: number | null
          is_public?: boolean
          record_date: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          goal_id?: string
          content?: string
          materials?: string | null
          amazon_product_data?: any | null
          progress_rate?: number | null
          duration_minutes?: number | null
          is_public?: boolean
          record_date?: string
          created_at?: string
          updated_at?: string
        }
      }
      // 他のテーブル定義も同様に追加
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