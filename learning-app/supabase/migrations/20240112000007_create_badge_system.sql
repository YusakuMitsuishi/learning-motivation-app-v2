-- バッジシステムのテーブル作成

-- badges テーブル: バッジの定義
CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL, -- バッジ名
  description TEXT NOT NULL, -- バッジの説明
  icon VARCHAR(50) NOT NULL, -- アイコン名（lucide-react）
  color VARCHAR(20) NOT NULL, -- バッジの色
  category VARCHAR(50) NOT NULL, -- カテゴリ（continuity, count, time, social, special）
  condition_type VARCHAR(50) NOT NULL, -- 獲得条件タイプ
  condition_value INTEGER NOT NULL, -- 獲得条件の値
  rarity VARCHAR(20) DEFAULT 'common', -- レアリティ（common, rare, epic, legendary）
  sort_order INTEGER DEFAULT 0, -- 表示順序
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- user_badges テーブル: ユーザーのバッジ獲得履歴
CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  is_displayed BOOLEAN DEFAULT true, -- プロフィールに表示するか
  UNIQUE(user_id, badge_id)
);

-- インデックス作成
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);
CREATE INDEX idx_user_badges_badge_id ON user_badges(badge_id);
CREATE INDEX idx_user_badges_earned_at ON user_badges(earned_at);
CREATE INDEX idx_badges_category ON badges(category);
CREATE INDEX idx_badges_condition_type ON badges(condition_type);

-- 初期バッジデータ投入
INSERT INTO badges (name, description, icon, color, category, condition_type, condition_value, rarity, sort_order) VALUES
-- 継続系バッジ
('始めの一歩', '初回記録投稿おめでとう！継続への第一歩です。', 'star', 'yellow', 'continuity', 'first_record', 1, 'common', 1),
('3日坊主', '3日連続記録達成！継続の習慣が身につき始めています。', 'calendar', 'green', 'continuity', 'consecutive_days', 3, 'common', 2),
('1週間継続', '7日連続記録達成！素晴らしい継続力です。', 'calendar-check', 'blue', 'continuity', 'consecutive_days', 7, 'rare', 3),
('2週間継続', '14日連続記録達成！継続が習慣になっています。', 'calendar-days', 'purple', 'continuity', 'consecutive_days', 14, 'rare', 4),
('1ヶ月継続', '30日連続記録の大台達成！継続の達人です。', 'trophy', 'orange', 'continuity', 'consecutive_days', 30, 'epic', 5),
('100日継続', '100日継続の偉業達成！真の継続マスターです。', 'crown', 'gold', 'continuity', 'consecutive_days', 100, 'legendary', 6),
('1年継続', '365日継続達成！レジェンド級の継続力です。', 'gem', 'rainbow', 'continuity', 'consecutive_days', 365, 'legendary', 7),

-- 記録数系バッジ
('スタートダッシュ', '10件の記録投稿達成！良いペースです。', 'zap', 'blue', 'count', 'total_records', 10, 'common', 10),
('コツコツ努力家', '50件の記録投稿達成！継続的な努力が実っています。', 'target', 'green', 'count', 'total_records', 50, 'rare', 11),
('継続の達人', '100件の記録投稿達成！素晴らしい記録数です。', 'award', 'purple', 'count', 'total_records', 100, 'epic', 12),
('記録マスター', '500件の記録投稿達成！驚異的な記録数です。', 'medal', 'orange', 'count', 'total_records', 500, 'legendary', 13),
('レジェンド', '1000件の記録投稿達成！伝説級の記録保持者です。', 'diamond', 'rainbow', 'count', 'total_records', 1000, 'legendary', 14),

-- 時間系バッジ
('集中力', '1日3時間以上の記録達成！高い集中力です。', 'clock', 'blue', 'time', 'daily_hours', 180, 'common', 20),
('努力家', '累計100時間の記録達成！継続的な努力の成果です。', 'timer', 'green', 'time', 'total_hours', 6000, 'rare', 21),
('時間の達人', '累計500時間の記録達成！膨大な時間を投資しています。', 'clock-4', 'purple', 'time', 'total_hours', 30000, 'epic', 22),
('時間マスター', '累計1000時間の記録達成！時間管理のプロです。', 'stopwatch', 'orange', 'time', 'total_hours', 60000, 'legendary', 23),

-- ソーシャル系バッジ
('応援上手', '100回「がんばってるね」を押しました！コミュニティの支えです。', 'heart', 'red', 'social', 'likes_given', 100, 'rare', 30),
('人気者', '100回「がんばってるね」をもらいました！みんなに愛されています。', 'thumbs-up', 'pink', 'social', 'likes_received', 100, 'rare', 31),
('コメンター', '50回コメントを投稿しました！活発なコミュニケーションをありがとう。', 'message-circle', 'blue', 'social', 'comments_given', 50, 'rare', 32),
('コミュニケーター', '100回コメントをもらいました！多くの人と交流しています。', 'message-square', 'green', 'social', 'comments_received', 100, 'rare', 33),

-- 特別バッジ
('早起き鳥', '早朝6時前の記録を10回投稿！朝活の達人です。', 'sunrise', 'orange', 'special', 'early_morning', 10, 'rare', 40),
('夜更かし', '夜22時以降の記録を10回投稿！夜型学習者です。', 'moon', 'purple', 'special', 'late_night', 10, 'rare', 41),
('週末戦士', '土日の記録を20回投稿！休日も頑張っています。', 'calendar-heart', 'green', 'special', 'weekend_warrior', 20, 'rare', 42),
('完璧主義者', '進捗率100%の記録を20回投稿！完璧を目指す姿勢が素晴らしい。', 'check-circle-2', 'gold', 'special', 'perfect_progress', 20, 'epic', 43);

-- RLS (Row Level Security) 設定
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- badges テーブルは全ユーザーが読み取り可能
CREATE POLICY "badges_select_policy" ON badges FOR SELECT USING (true);

-- user_badges テーブルは自分のバッジのみ読み取り可能
CREATE POLICY "user_badges_select_policy" ON user_badges FOR SELECT USING (auth.uid() = user_id);

-- user_badges テーブルへの挿入は認証済みユーザーのみ
CREATE POLICY "user_badges_insert_policy" ON user_badges FOR INSERT WITH CHECK (auth.uid() = user_id);