-- ユーザーテーブル（Supabase Authと連携）
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  nickname VARCHAR(50) NOT NULL,
  avatar_url TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  last_login_at TIMESTAMP,
  is_admin BOOLEAN DEFAULT false
);

-- カテゴリテーブル
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  type VARCHAR(20) CHECK (type IN ('learning', 'exercise')),
  is_predefined BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 目標テーブル
CREATE TABLE goals (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  category_id UUID REFERENCES categories(id),
  title VARCHAR(200) NOT NULL,
  description TEXT,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  is_public BOOLEAN DEFAULT true,
  is_template BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- マイルストーンテーブル
CREATE TABLE milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  goal_id UUID REFERENCES goals(id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  description TEXT,
  target_value INTEGER,
  target_unit VARCHAR(50),
  due_date DATE,
  is_completed BOOLEAN DEFAULT false,
  completed_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 記録テーブル
CREATE TABLE records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES goals(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  materials TEXT,
  amazon_product_data JSONB,
  progress_rate INTEGER CHECK (progress_rate >= 0 AND progress_rate <= 100),
  duration_minutes INTEGER,
  is_public BOOLEAN DEFAULT true,
  record_date DATE NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- いいねテーブル
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  record_id UUID REFERENCES records(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, record_id)
);

-- コメントテーブル
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  record_id UUID REFERENCES records(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- バッジテーブル
CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon_url TEXT,
  condition_type VARCHAR(50), -- 'consecutive_days', 'total_records', etc.
  condition_value INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ユーザーバッジテーブル
CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);

-- 表彰テーブル
CREATE TABLE awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  record_id UUID REFERENCES records(id) ON DELETE CASCADE,
  award_type VARCHAR(50) NOT NULL, -- 'daily_effort', 'time_spent'
  award_date DATE NOT NULL,
  score INTEGER, -- いいね数や時間数など
  created_at TIMESTAMP DEFAULT NOW()
);

-- 目標いいねテーブル（「ボクもやってみる」機能）
CREATE TABLE goal_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES goals(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, goal_id)
);

-- 報告テーブル
CREATE TABLE reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  reporter_id UUID REFERENCES users(id) ON DELETE CASCADE,
  reported_record_id UUID REFERENCES records(id) ON DELETE CASCADE,
  reported_comment_id UUID REFERENCES comments(id) ON DELETE CASCADE,
  reason VARCHAR(100) NOT NULL,
  description TEXT,
  status VARCHAR(20) DEFAULT 'pending', -- 'pending', 'reviewed', 'resolved'
  created_at TIMESTAMP DEFAULT NOW(),
  reviewed_at TIMESTAMP,
  reviewed_by UUID REFERENCES users(id)
);

-- NGワードテーブル
CREATE TABLE ng_words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word VARCHAR(100) NOT NULL,
  severity VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high'
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 管理者設定テーブル
CREATE TABLE admin_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) NOT NULL UNIQUE,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMP DEFAULT NOW(),
  updated_by UUID REFERENCES users(id)
);

-- パフォーマンス向上のためのインデックス
CREATE INDEX idx_records_user_id_date ON records(user_id, record_date DESC);
CREATE INDEX idx_records_public_created ON records(is_public, created_at DESC);
CREATE INDEX idx_goals_user_public ON goals(user_id, is_public);
CREATE INDEX idx_likes_record_id ON likes(record_id);
CREATE INDEX idx_comments_record_id ON comments(record_id);
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);

-- 初期カテゴリデータ
INSERT INTO categories (name, type, is_predefined) VALUES
('プログラミング', 'learning', true),
('語学', 'learning', true),
('読書', 'learning', true),
('資格取得', 'learning', true),
('筋トレ', 'exercise', true),
('ランニング', 'exercise', true),
('ヨガ', 'exercise', true),
('その他', 'learning', true),
('その他', 'exercise', true);

-- 初期バッジデータ
INSERT INTO badges (name, description, condition_type, condition_value) VALUES
('初心者', '初回記録投稿', 'total_records', 1),
('継続3日', '3日連続記録', 'consecutive_days', 3),
('継続7日', '1週間連続記録', 'consecutive_days', 7),
('継続30日', '1ヶ月連続記録', 'consecutive_days', 30),
('記録マニア', '記録投稿100回', 'total_records', 100);