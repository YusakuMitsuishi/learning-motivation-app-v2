-- Records テーブルの更新: Phase 2c 記録機能に必要な修正
-- 既存のテーブル構造から新しい要件に合わせて更新

-- 1. records テーブルのカラム修正
ALTER TABLE records 
  -- materials カラムを material_name に変更
  RENAME COLUMN materials TO material_name;

-- 2. 新しいカラムを追加
ALTER TABLE records 
  ADD COLUMN IF NOT EXISTS material_url TEXT;

-- 3. progress_rate のデータ型を DECIMAL に変更（より正確な進捗管理のため）
ALTER TABLE records 
  ALTER COLUMN progress_rate TYPE DECIMAL(5,2);

-- 4. duration_minutes の制約を追加
ALTER TABLE records 
  ADD CONSTRAINT check_duration_minutes CHECK (duration_minutes >= 0);

-- 5. milestones テーブルの修正

-- target_value を DECIMAL に変更（小数点対応）
ALTER TABLE milestones 
  ALTER COLUMN target_value TYPE DECIMAL(10,2);

-- 新しいカラムを追加
ALTER TABLE milestones 
  ADD COLUMN IF NOT EXISTS current_value DECIMAL(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS order_index INTEGER NOT NULL DEFAULT 0;

-- 6. インデックスの追加（パフォーマンス向上）
CREATE INDEX IF NOT EXISTS idx_milestones_goal_id ON milestones(goal_id);
CREATE INDEX IF NOT EXISTS idx_milestones_due_date ON milestones(due_date);
CREATE INDEX IF NOT EXISTS idx_milestones_order_index ON milestones(goal_id, order_index);
CREATE INDEX IF NOT EXISTS idx_milestones_is_completed ON milestones(is_completed);

-- 7. 更新トリガーの追加（milestones テーブル用）
CREATE OR REPLACE FUNCTION update_milestones_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  -- 完了状態が変わった場合、completed_at を更新
  IF NEW.is_completed != OLD.is_completed THEN
    IF NEW.is_completed THEN
      NEW.completed_at = NOW();
    ELSE
      NEW.completed_at = NULL;
    END IF;
  END IF;
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 既存のトリガーを削除してから作成
DROP TRIGGER IF EXISTS trigger_update_milestones_updated_at ON milestones;
CREATE TRIGGER trigger_update_milestones_updated_at
  BEFORE UPDATE ON milestones
  FOR EACH ROW
  EXECUTE FUNCTION update_milestones_updated_at();

-- 8. records テーブル用の更新トリガー
CREATE OR REPLACE FUNCTION update_records_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- 既存のトリガーを削除してから作成
DROP TRIGGER IF EXISTS trigger_update_records_updated_at ON records;
CREATE TRIGGER trigger_update_records_updated_at
  BEFORE UPDATE ON records
  FOR EACH ROW
  EXECUTE FUNCTION update_records_updated_at();