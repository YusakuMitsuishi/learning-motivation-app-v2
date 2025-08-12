-- RLS ポリシーの更新: Phase 2c 記録機能に対応

-- 1. Records テーブルのポリシー更新
-- 既存のポリシーを削除して新しいポリシーを作成

-- 古いポリシーを削除
DROP POLICY IF EXISTS "Users can view public records or own records" ON records;
DROP POLICY IF EXISTS "Users can manage own records" ON records;

-- 新しい読み取りポリシー: 記録の所有者または公開目標の記録を閲覧可能
CREATE POLICY "records_select_policy" ON records
  FOR SELECT
  USING (
    user_id = auth.uid() 
    OR EXISTS (
      SELECT 1 FROM goals 
      WHERE goals.id = records.goal_id 
      AND goals.is_public = true
    )
  );

-- 新しい挿入ポリシー: 認証済みユーザーが自分の目標への記録のみ作成可能
CREATE POLICY "records_insert_policy" ON records
  FOR INSERT
  WITH CHECK (
    auth.uid() = user_id 
    AND EXISTS (
      SELECT 1 FROM goals 
      WHERE goals.id = records.goal_id 
      AND goals.user_id = auth.uid()
    )
  );

-- 新しい更新ポリシー: 記録の所有者のみ更新可能
CREATE POLICY "records_update_policy" ON records
  FOR UPDATE
  USING (auth.uid() = user_id);

-- 新しい削除ポリシー: 記録の所有者のみ削除可能
CREATE POLICY "records_delete_policy" ON records
  FOR DELETE
  USING (auth.uid() = user_id);

-- 2. Milestones テーブルのポリシー更新
-- 既存のポリシーを削除して新しいポリシーを作成

DROP POLICY IF EXISTS "Users can manage milestones of own goals" ON milestones;
DROP POLICY IF EXISTS "Users can view milestones of public goals" ON milestones;

-- 新しい読み取りポリシー: 目標の所有者のみ閲覧可能
CREATE POLICY "milestones_select_policy" ON milestones
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM goals 
      WHERE goals.id = milestones.goal_id 
      AND goals.user_id = auth.uid()
    )
  );

-- 新しい挿入ポリシー: 目標の所有者のみ作成可能
CREATE POLICY "milestones_insert_policy" ON milestones
  FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM goals 
      WHERE goals.id = milestones.goal_id 
      AND goals.user_id = auth.uid()
    )
  );

-- 新しい更新ポリシー: 目標の所有者のみ更新可能
CREATE POLICY "milestones_update_policy" ON milestones
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM goals 
      WHERE goals.id = milestones.goal_id 
      AND goals.user_id = auth.uid()
    )
  );

-- 新しい削除ポリシー: 目標の所有者のみ削除可能
CREATE POLICY "milestones_delete_policy" ON milestones
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM goals 
      WHERE goals.id = milestones.goal_id 
      AND goals.user_id = auth.uid()
    )
  );