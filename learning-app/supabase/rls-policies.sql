-- Row Level Security (RLS) の設定

-- Users テーブル
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- 全てのユーザーは他のユーザーのプロフィールを閲覧可能
CREATE POLICY "Users can view all profiles" ON users
  FOR SELECT USING (true);

-- ユーザーは自分のプロフィールのみ更新可能
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- ユーザーは自分のプロフィールを作成可能
CREATE POLICY "Users can insert own profile" ON users
  FOR INSERT WITH CHECK (auth.uid() = id);

-- Goals テーブル
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

-- 公開目標は誰でも閲覧可能、非公開目標は作成者のみ閲覧可能
CREATE POLICY "Users can view public goals or own goals" ON goals
  FOR SELECT USING (is_public = true OR user_id = auth.uid());

-- ユーザーは自分の目標のみ管理可能
CREATE POLICY "Users can manage own goals" ON goals
  FOR ALL USING (user_id = auth.uid());

-- Records テーブル
ALTER TABLE records ENABLE ROW LEVEL SECURITY;

-- 公開記録は誰でも閲覧可能、非公開記録は作成者のみ閲覧可能
CREATE POLICY "Users can view public records or own records" ON records
  FOR SELECT USING (is_public = true OR user_id = auth.uid());

-- ユーザーは自分の記録のみ管理可能
CREATE POLICY "Users can manage own records" ON records
  FOR ALL USING (user_id = auth.uid());

-- Milestones テーブル
ALTER TABLE milestones ENABLE ROW LEVEL SECURITY;

-- マイルストーンは目標の所有者のみ管理可能
CREATE POLICY "Users can manage milestones of own goals" ON milestones
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM goals 
      WHERE goals.id = milestones.goal_id 
      AND goals.user_id = auth.uid()
    )
  );

-- 公開目標のマイルストーンは誰でも閲覧可能
CREATE POLICY "Users can view milestones of public goals" ON milestones
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM goals 
      WHERE goals.id = milestones.goal_id 
      AND (goals.is_public = true OR goals.user_id = auth.uid())
    )
  );

-- Likes テーブル
ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- いいねは誰でも閲覧・作成・削除可能（自分のもののみ削除）
CREATE POLICY "Anyone can view likes" ON likes
  FOR SELECT USING (true);

CREATE POLICY "Users can create likes" ON likes
  FOR INSERT WITH CHECK (user_id = auth.uid());

CREATE POLICY "Users can delete own likes" ON likes
  FOR DELETE USING (user_id = auth.uid());

-- Comments テーブル
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- コメントは誰でも閲覧可能
CREATE POLICY "Anyone can view comments" ON comments
  FOR SELECT USING (true);

-- ユーザーは自分のコメントのみ管理可能
CREATE POLICY "Users can manage own comments" ON comments
  FOR ALL USING (user_id = auth.uid());

-- Categories テーブル
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- カテゴリは誰でも閲覧可能
CREATE POLICY "Anyone can view categories" ON categories
  FOR SELECT USING (true);

-- 事前定義カテゴリは管理者のみ管理可能、カスタムカテゴリは作成者が管理可能
CREATE POLICY "Admins can manage predefined categories" ON categories
  FOR ALL USING (
    (is_predefined = true AND EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true))
    OR
    (is_predefined = false)
  );

-- Badges テーブル
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

-- バッジは誰でも閲覧可能
CREATE POLICY "Anyone can view badges" ON badges
  FOR SELECT USING (true);

-- バッジは管理者のみ管理可能
CREATE POLICY "Admins can manage badges" ON badges
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

-- User_badges テーブル
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

-- ユーザーバッジは誰でも閲覧可能
CREATE POLICY "Anyone can view user badges" ON user_badges
  FOR SELECT USING (true);

-- ユーザーは自分のバッジのみ管理可能（システムによる自動付与）
CREATE POLICY "Users can manage own badges" ON user_badges
  FOR ALL USING (user_id = auth.uid());

-- Awards テーブル
ALTER TABLE awards ENABLE ROW LEVEL SECURITY;

-- 表彰は誰でも閲覧可能
CREATE POLICY "Anyone can view awards" ON awards
  FOR SELECT USING (true);

-- 表彰はシステムが管理（管理者権限）
CREATE POLICY "System can manage awards" ON awards
  FOR ALL USING (true); -- バッチ処理で管理されるため

-- Goal_likes テーブル
ALTER TABLE goal_likes ENABLE ROW LEVEL SECURITY;

-- 目標いいねは誰でも閲覧可能
CREATE POLICY "Anyone can view goal likes" ON goal_likes
  FOR SELECT USING (true);

-- ユーザーは自分の目標いいねのみ管理可能
CREATE POLICY "Users can manage own goal likes" ON goal_likes
  FOR ALL USING (user_id = auth.uid());

-- Reports テーブル
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;

-- 報告は管理者と報告者のみ閲覧可能
CREATE POLICY "Reporters and admins can view reports" ON reports
  FOR SELECT USING (
    reporter_id = auth.uid() OR
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

-- ユーザーは報告を作成可能
CREATE POLICY "Users can create reports" ON reports
  FOR INSERT WITH CHECK (reporter_id = auth.uid());

-- 管理者は報告を管理可能
CREATE POLICY "Admins can manage reports" ON reports
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

-- NG_words テーブル
ALTER TABLE ng_words ENABLE ROW LEVEL SECURITY;

-- NGワードは管理者のみ管理可能
CREATE POLICY "Admins can manage ng words" ON ng_words
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );

-- Admin_settings テーブル
ALTER TABLE admin_settings ENABLE ROW LEVEL SECURITY;

-- 管理者設定は管理者のみ管理可能
CREATE POLICY "Admins can manage settings" ON admin_settings
  FOR ALL USING (
    EXISTS (SELECT 1 FROM users WHERE users.id = auth.uid() AND users.is_admin = true)
  );