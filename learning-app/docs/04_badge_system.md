# Phase 4: バッジシステム実装計画

## 概要

ユーザーの継続的な学習・運動活動を称えるバッジシステムを実装し、モチベーション向上とゲーミフィケーション要素を提供する。

## 機能要件

### 4.1 バッジの種類と獲得条件

#### 4.1.1 継続系バッジ
- **始めの一歩**: 初回記録投稿
- **3日坊主**: 3日連続記録
- **1週間継続**: 7日連続記録  
- **2週間継続**: 14日連続記録
- **1ヶ月継続**: 30日連続記録
- **100日継続**: 100日連続記録
- **1年継続**: 365日連続記録

#### 4.1.2 記録数系バッジ
- **スタートダッシュ**: 10件の記録投稿
- **コツコツ努力家**: 50件の記録投稿
- **継続の達人**: 100件の記録投稿
- **記録マスター**: 500件の記録投稿
- **レジェンド**: 1000件の記録投稿

#### 4.1.3 時間系バッジ
- **集中力**: 1日3時間以上の記録
- **努力家**: 累計100時間の記録
- **時間の達人**: 累計500時間の記録
- **時間マスター**: 累計1000時間の記録

#### 4.1.4 ソーシャル系バッジ
- **応援上手**: 100回「がんばってるね」を押す
- **人気者**: 100回「がんばってるね」をもらう
- **コメンター**: 50回コメントを投稿
- **コミュニケーター**: 100回コメントをもらう

#### 4.1.5 特別バッジ
- **早起き鳥**: 6時前の記録を10回投稿
- **夜更かし**: 22時以降の記録を10回投稿
- **週末戦士**: 土日の記録を20回投稿
- **完璧主義者**: 進捗率100%の記録を20回投稿

## データベース設計

### 4.1 badges テーブル
```sql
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
```

### 4.2 user_badges テーブル
```sql
CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ DEFAULT NOW(),
  is_displayed BOOLEAN DEFAULT true, -- プロフィールに表示するか
  UNIQUE(user_id, badge_id)
);
```

### 4.3 初期バッジデータ
```sql
INSERT INTO badges (name, description, icon, color, category, condition_type, condition_value, rarity, sort_order) VALUES
-- 継続系
('始めの一歩', '初回記録投稿おめでとう！', 'star', 'yellow', 'continuity', 'first_record', 1, 'common', 1),
('3日坊主', '3日連続記録達成！', 'calendar', 'green', 'continuity', 'consecutive_days', 3, 'common', 2),
('1週間継続', '1週間の継続記録達成！', 'calendar-check', 'blue', 'continuity', 'consecutive_days', 7, 'rare', 3),
('2週間継続', '2週間の継続記録達成！', 'calendar-days', 'purple', 'continuity', 'consecutive_days', 14, 'rare', 4),
('1ヶ月継続', '30日連続記録の大台達成！', 'trophy', 'orange', 'continuity', 'consecutive_days', 30, 'epic', 5),
('100日継続', '100日継続の偉業達成！', 'crown', 'gold', 'continuity', 'consecutive_days', 100, 'legendary', 6),

-- 記録数系
('スタートダッシュ', '10件の記録投稿達成！', 'zap', 'blue', 'count', 'total_records', 10, 'common', 10),
('コツコツ努力家', '50件の記録投稿達成！', 'target', 'green', 'count', 'total_records', 50, 'rare', 11),
('継続の達人', '100件の記録投稿達成！', 'award', 'purple', 'count', 'total_records', 100, 'epic', 12),
('記録マスター', '500件の記録投稿達成！', 'medal', 'orange', 'count', 'total_records', 500, 'legendary', 13),

-- 時間系
('集中力', '1日3時間以上の記録達成！', 'clock', 'blue', 'time', 'daily_hours', 180, 'common', 20),
('努力家', '累計100時間の記録達成！', 'timer', 'green', 'time', 'total_hours', 6000, 'rare', 21),
('時間の達人', '累計500時間の記録達成！', 'clock-4', 'purple', 'time', 'total_hours', 30000, 'epic', 22),

-- ソーシャル系
('応援上手', '100回「がんばってるね」を押しました！', 'heart', 'red', 'social', 'likes_given', 100, 'rare', 30),
('人気者', '100回「がんばってるね」をもらいました！', 'thumbs-up', 'pink', 'social', 'likes_received', 100, 'rare', 31),
('コメンター', '50回コメントを投稿しました！', 'message-circle', 'blue', 'social', 'comments_given', 50, 'rare', 32);
```

## バッジ獲得ロジック

### 4.1 バッジチェック関数
- 新しい記録投稿時にトリガー
- いいね・コメント時にトリガー
- 日次バッチ処理でチェック

### 4.2 獲得条件チェック
```typescript
interface BadgeCondition {
  consecutive_days: number    // 連続記録日数
  total_records: number      // 総記録数
  total_hours: number        // 総時間（分）
  daily_hours: number        // 1日の時間（分）
  likes_given: number        // 押した「がんばってるね」数
  likes_received: number     // もらった「がんばってるね」数
  comments_given: number     // 投稿したコメント数
  comments_received: number  // もらったコメント数
  first_record: boolean      // 初回記録
}
```

## UI設計

### 4.1 バッジ表示場所
- **プロフィールページ**: 獲得バッジ一覧（選択した3つを強調表示）
- **ダッシュボード**: 最近獲得したバッジ
- **バッジ一覧ページ**: 全バッジと獲得状況
- **記録投稿後**: 新規獲得バッジの通知

### 4.2 バッジデザイン
```tsx
// バッジコンポーネント
<Badge 
  name="始めの一歩"
  icon="star"
  color="yellow"
  rarity="common"
  earned={true}
  earnedAt="2024-01-01"
/>
```

### 4.3 レアリティカラー
- **Common**: グレー系
- **Rare**: ブルー系  
- **Epic**: パープル系
- **Legendary**: ゴールド系

## 実装フェーズ

### Phase 4a: データベース設計（高）
1. badges、user_badges テーブル作成
2. 初期バッジデータ投入
3. バッジ獲得チェック関数

### Phase 4b: バッジ獲得ロジック（高）
1. 記録投稿時のバッジチェック
2. ソーシャル活動時のバッジチェック
3. 日次バッチ処理

### Phase 4c: バッジ表示UI（中）
1. バッジコンポーネント作成
2. プロフィールページに表示
3. ダッシュボードに表示

### Phase 4d: バッジ一覧ページ（中）
1. 全バッジリスト表示
2. 獲得/未獲得状態表示
3. バッジ詳細モーダル

### Phase 4e: 拡張機能（低）
1. バッジ獲得通知
2. プロフィール表示バッジ選択
3. バッジランキング

## パフォーマンス考慮

### 4.1 バッジチェック最適化
- 条件に該当するバッジのみチェック
- バッチ処理での効率的なクエリ
- キャッシュ活用

### 4.2 表示最適化
- 獲得済みバッジの事前ロード
- 画像最適化
- 遅延ロード

## ゲーミフィケーション効果

### 4.1 モチベーション向上
- 短期目標（3日継続）から長期目標（100日継続）
- 達成感と承認欲求の満足
- コミュニティでの地位向上

### 4.2 継続促進
- 次のバッジへの期待感
- 進捗の可視化
- 成果の蓄積感

---

**実装スケジュール**
- Phase 4a: 1-2日
- Phase 4b: 2-3日  
- Phase 4c: 2-3日
- Phase 4d: 1-2日
- Phase 4e: 追加要望に応じて

**合計期間**: 約1週間