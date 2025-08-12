-- Row Level Security (RLS) ポリシーの設定
-- 本番環境では必ずこれらのポリシーを適用してください

-- ユーザーテーブルのRLS有効化
ALTER TABLE users ENABLE ROW LEVEL SECURITY;

-- ユーザーは自分のレコードのみ参照・更新可能
CREATE POLICY "users_own_data" ON users
  FOR ALL USING (auth.uid() = id);

-- 公開プロフィール情報は他のユーザーからも参照可能
CREATE POLICY "users_public_profile" ON users
  FOR SELECT USING (true);

-- 目標テーブルのRLS有効化
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;

-- ユーザーは自分の目標のみ参照・更新可能
CREATE POLICY "goals_own_data" ON goals
  FOR ALL USING (auth.uid() = user_id);

-- 公開目標は他のユーザーからも参照可能
CREATE POLICY "goals_public_read" ON goals
  FOR SELECT USING (is_public = true);

-- テンプレート目標は他のユーザーからも参照可能
CREATE POLICY "goals_template_read" ON goals
  FOR SELECT USING (is_template = true);

-- 記録テーブルのRLS有効化
ALTER TABLE records ENABLE ROW LEVEL SECURITY;

-- ユーザーは自分の記録のみ参照・更新可能
CREATE POLICY "records_own_data" ON records
  FOR ALL USING (auth.uid() = user_id);

-- 公開記録は他のユーザーからも参照可能
CREATE POLICY "records_public_read" ON records
  FOR SELECT USING (is_public = true);

-- カテゴリテーブルのRLS有効化
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

-- カテゴリは全ユーザーから参照可能（事前定義カテゴリ）
CREATE POLICY "categories_read_all" ON categories
  FOR SELECT USING (true);

-- 管理者のみカテゴリ作成・更新可能
CREATE POLICY "categories_admin_write" ON categories
  FOR INSERT WITH CHECK (auth.jwt() ->> 'is_admin' = 'true');

CREATE POLICY "categories_admin_update" ON categories
  FOR UPDATE USING (auth.jwt() ->> 'is_admin' = 'true');

-- いいねテーブルのRLS有効化（将来の拡張用）
-- ALTER TABLE likes ENABLE ROW LEVEL SECURITY;

-- CREATE POLICY "likes_own_data" ON likes
--   FOR ALL USING (auth.uid() = user_id);

-- CREATE POLICY "likes_public_read" ON likes
--   FOR SELECT USING (true);

-- コメントテーブルのRLS有効化（将来の拡張用）
-- ALTER TABLE comments ENABLE ROW LEVEL SECURITY;

-- CREATE POLICY "comments_own_data" ON comments
--   FOR ALL USING (auth.uid() = user_id);

-- CREATE POLICY "comments_public_read" ON comments
--   FOR SELECT USING (true);

-- バッジテーブルのRLS有効化（将来の拡張用）
-- ALTER TABLE badges ENABLE ROW LEVEL SECURITY;

-- CREATE POLICY "badges_read_all" ON badges
--   FOR SELECT USING (true);

-- 管理者ポリシーの設定
-- 管理者は全データにアクセス可能（緊急時対応）
CREATE POLICY "admin_full_access_users" ON users
  FOR ALL USING (auth.jwt() ->> 'is_admin' = 'true');

CREATE POLICY "admin_full_access_goals" ON goals
  FOR ALL USING (auth.jwt() ->> 'is_admin' = 'true');

CREATE POLICY "admin_full_access_records" ON records
  FOR ALL USING (auth.jwt() ->> 'is_admin' = 'true');

-- セキュリティ関数の作成
CREATE OR REPLACE FUNCTION auth.is_admin()
RETURNS boolean AS $$
BEGIN
  RETURN COALESCE(auth.jwt() ->> 'is_admin', 'false')::boolean;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 自分のデータかチェックする関数
CREATE OR REPLACE FUNCTION auth.is_owner(user_id uuid)
RETURNS boolean AS $$
BEGIN
  RETURN auth.uid() = user_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- デバッグ用：現在のユーザーIDを取得
-- 本番環境では削除推奨
CREATE OR REPLACE FUNCTION auth.debug_current_user()
RETURNS json AS $$
BEGIN
  RETURN json_build_object(
    'uid', auth.uid(),
    'role', auth.role(),
    'jwt', auth.jwt()
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;