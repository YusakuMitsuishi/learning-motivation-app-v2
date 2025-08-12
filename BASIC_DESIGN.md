# 学習・運動継続支援アプリ基本設計書

## 1. システム概要

### 1.1 アプリケーション構成

- **フロントエンド**: React + Next.js 14 (App Router) + TypeScript
- **バックエンド**: Supabase (PostgreSQL + Auth + Realtime)
- **ホスティング**: Vercel
- **認証**: Supabase Auth (GitHub OAuth + メール認証)
- **UI**: Tailwind CSS + Shadcn/ui

### 1.2 アーキテクチャ方針

- **JAMstack アーキテクチャ**: 高速・スケーラブル・セキュア
- **モバイルファースト**: レスポンシブデザイン
- **リアルタイム通信**: Supabase Realtime（タイムライン特化）
- **型安全性**: TypeScript + Zod バリデーション

## 2. データベース設計

### 2.1 ER 図概要

```
[Users] 1---* [Goals] 1---* [Milestones]
   |           |
   |           1
   |           *
   |        [Records] *---* [Likes]
   |           |             |
   |           1             1
   |           *             *
   |        [Comments]    [Users]
   |
   1---* [UserBadges] *---1 [Badges]
   |
   1---* [Awards]
   |
   1---* [Reports]
```

### 2.2 テーブル設計詳細

#### 2.2.1 users テーブル

```sql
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
```

#### 2.2.2 categories テーブル

```sql
CREATE TABLE categories (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  type VARCHAR(20) CHECK (type IN ('learning', 'exercise')),
  is_predefined BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 2.2.3 goals テーブル

```sql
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
```

#### 2.2.4 milestones テーブル

```sql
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
```

#### 2.2.5 records テーブル

```sql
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
```

#### 2.2.6 likes テーブル

```sql
CREATE TABLE likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  record_id UUID REFERENCES records(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, record_id)
);
```

#### 2.2.7 comments テーブル

```sql
CREATE TABLE comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  record_id UUID REFERENCES records(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

#### 2.2.8 badges テーブル

```sql
CREATE TABLE badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(100) NOT NULL,
  description TEXT,
  icon_url TEXT,
  condition_type VARCHAR(50), -- 'consecutive_days', 'total_records', etc.
  condition_value INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 2.2.9 user_badges テーブル

```sql
CREATE TABLE user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  badge_id UUID REFERENCES badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, badge_id)
);
```

#### 2.2.10 awards テーブル

```sql
CREATE TABLE awards (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  record_id UUID REFERENCES records(id) ON DELETE CASCADE,
  award_type VARCHAR(50) NOT NULL, -- 'daily_effort', 'time_spent'
  award_date DATE NOT NULL,
  score INTEGER, -- いいね数や時間数など
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 2.2.11 goal_likes テーブル

```sql
CREATE TABLE goal_likes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  goal_id UUID REFERENCES goals(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(user_id, goal_id)
);
```

#### 2.2.12 reports テーブル

```sql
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
```

#### 2.2.13 ng_words テーブル

```sql
CREATE TABLE ng_words (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  word VARCHAR(100) NOT NULL,
  severity VARCHAR(20) DEFAULT 'medium', -- 'low', 'medium', 'high'
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP DEFAULT NOW()
);
```

#### 2.2.14 admin_settings テーブル

```sql
CREATE TABLE admin_settings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  key VARCHAR(100) NOT NULL UNIQUE,
  value JSONB NOT NULL,
  description TEXT,
  updated_at TIMESTAMP DEFAULT NOW(),
  updated_by UUID REFERENCES users(id)
);
```

### 2.3 インデックス設計

```sql
-- パフォーマンス向上のためのインデックス
CREATE INDEX idx_records_user_id_date ON records(user_id, record_date DESC);
CREATE INDEX idx_records_public_created ON records(is_public, created_at DESC);
CREATE INDEX idx_goals_user_public ON goals(user_id, is_public);
CREATE INDEX idx_likes_record_id ON likes(record_id);
CREATE INDEX idx_comments_record_id ON comments(record_id);
CREATE INDEX idx_user_badges_user_id ON user_badges(user_id);
```

### 2.4 Row Level Security (RLS) ポリシー

```sql
-- Users
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view all public profiles" ON users
  FOR SELECT USING (true);
CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

-- Goals
ALTER TABLE goals ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public goals are viewable by everyone" ON goals
  FOR SELECT USING (is_public = true OR user_id = auth.uid());
CREATE POLICY "Users can manage own goals" ON goals
  FOR ALL USING (user_id = auth.uid());

-- Records
ALTER TABLE records ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public records are viewable by everyone" ON records
  FOR SELECT USING (is_public = true OR user_id = auth.uid());
CREATE POLICY "Users can manage own records" ON records
  FOR ALL USING (user_id = auth.uid());
```

## 3. 画面設計・画面遷移

### 3.1 画面一覧

#### 3.1.1 認証関連

- **ログイン画面** (`/login`)
- **プロフィール設定画面** (`/profile/setup`)
- **プロフィール編集画面** (`/profile/edit`)

#### 3.1.2 メイン機能

- **ダッシュボード** (`/dashboard`) - トップページ・表彰表示
- **タイムライン** (`/timeline`) - 公開記録一覧
- **記録作成** (`/record/new`) - 日々の記録投稿
- **記録編集** (`/record/[id]/edit`)
- **記録詳細** (`/record/[id]`) - コメント・いいね表示

#### 3.1.3 目標管理

- **目標一覧** (`/goals`) - 自分の目標管理
- **目標作成** (`/goals/new`)
- **目標編集** (`/goals/[id]/edit`)
- **目標詳細** (`/goals/[id]`) - マイルストーン表示
- **目標検索** (`/goals/explore`) - 他ユーザーの公開目標

#### 3.1.4 統計・分析

- **継続統計** (`/stats`) - カレンダー・グラフ表示
- **バッジ一覧** (`/badges`) - 獲得バッジ・未獲得バッジ
- **ランキング** (`/ranking`) - 各種ランキング表示

#### 3.1.5 管理機能

- **管理ダッシュボード** (`/admin`) - 管理者専用
- **モデレーション** (`/admin/moderation`) - 報告管理
- **システム設定** (`/admin/settings`) - 広告設定等

### 3.2 画面遷移図

```mermaid
graph TD
    A[ログイン画面] --> B[プロフィール設定]
    B --> C[ダッシュボード]

    C --> D[タイムライン]
    C --> E[記録作成]
    C --> F[目標一覧]
    C --> G[継続統計]

    D --> H[記録詳細]
    H --> I[コメント投稿]

    E --> J[Amazon検索]
    E --> C

    F --> K[目標作成]
    F --> L[目標詳細]
    K --> F
    L --> M[マイルストーン編集]

    F --> N[目標検索]
    N --> O[テンプレート利用]
    O --> K

    G --> P[バッジ一覧]
    G --> Q[ランキング]

    C --> R[プロフィール編集]
```

### 3.3 コンポーネント設計

#### 3.3.1 共通コンポーネント

- **Header**: ナビゲーション・ユーザーメニュー
- **Footer**: 基本情報・リンク
- **Sidebar**: サイドナビゲーション（デスクトップ）
- **Loading**: ローディング表示
- **Error**: エラー表示
- **Modal**: モーダルダイアログ

#### 3.3.2 記録関連コンポーネント

- **RecordCard**: 記録表示カード
- **RecordForm**: 記録入力フォーム
- **LikeButton**: いいねボタン
- **CommentList**: コメント一覧
- **CommentForm**: コメント入力フォーム

#### 3.3.3 目標関連コンポーネント

- **GoalCard**: 目標表示カード
- **GoalForm**: 目標入力フォーム
- **MilestoneList**: マイルストーン一覧
- **ProgressBar**: 進捗バー

#### 3.3.4 統計・表示コンポーネント

- **Calendar**: カレンダー表示
- **StatsChart**: 統計グラフ
- **BadgeList**: バッジ一覧
- **RankingList**: ランキング表示
- **AwardDisplay**: 表彰表示

## 4. API 設計

### 4.1 認証 API

```typescript
// Next.js API Routes + Supabase Auth
POST / api / auth / callback; // OAuth callback
POST / api / auth / logout; // ログアウト
GET / api / auth / user; // 現在のユーザー情報取得
PUT / api / auth / user; // ユーザー情報更新
```

### 4.2 目標管理 API

```typescript
// 目標CRUD
GET / api / goals; // 目標一覧取得
POST / api / goals; // 目標作成
GET / api / goals / [id]; // 目標詳細取得
PUT / api / goals / [id]; // 目標更新
DELETE / api / goals / [id]; // 目標削除

// 目標検索・テンプレート
GET / api / goals / public; // 公開目標一覧
GET / api / goals / search; // 目標検索
POST / api / goals / [id] / like; // 「ボクもやってみる」
```

### 4.3 記録管理 API

```typescript
// 記録CRUD
GET / api / records; // 記録一覧取得
POST / api / records; // 記録作成
GET / api / records / [id]; // 記録詳細取得
PUT / api / records / [id]; // 記録更新
DELETE / api / records / [id]; // 記録削除

// タイムライン
GET / api / timeline; // 公開記録タイムライン
GET / api / timeline / realtime; // リアルタイム更新用
```

### 4.4 インタラクション API

```typescript
// いいね機能
POST / api / records / [id] / like; // いいね追加
DELETE / api / records / [id] / like; // いいね削除
GET / api / records / [id] / likes; // いいね一覧

// コメント機能
GET / api / records / [id] / comments; // コメント一覧
POST / api / records / [id] / comments; // コメント投稿
PUT / api / comments / [id]; // コメント編集
DELETE / api / comments / [id]; // コメント削除
```

### 4.5 Amazon 連携 API

```typescript
GET /api/amazon/search?q={query}  // 商品検索
GET /api/amazon/product/[id]      // 商品詳細取得
```

### 4.6 統計・バッジ API

```typescript
GET / api / stats / user; // ユーザー統計
GET / api / badges; // バッジ一覧
GET / api / badges / user; // ユーザーバッジ
GET / api / ranking; // ランキング
GET / api / awards / daily; // 日次表彰
```

### 4.7 管理 API

```typescript
GET / api / admin / stats; // 管理統計
GET / api / admin / reports; // 報告一覧
PUT / api / admin / reports / [id]; // 報告処理
GET / api / admin / settings; // 設定取得
PUT / api / admin / settings; // 設定更新
```

## 5. レスポンシブデザイン仕様

### 5.1 ブレークポイント

```css
/* Tailwind CSS ブレークポイント */
sm: 640px   /* スマートフォン（縦） */
md: 768px   /* タブレット */
lg: 1024px  /* デスクトップ（小） */
xl: 1280px  /* デスクトップ（大） */
```

### 5.2 レイアウト仕様

#### 5.2.1 モバイル（～ 768px）

- **シングルカラムレイアウト**
- **ボトムナビゲーション**（固定）
- **フルワイド表示**
- **タッチフレンドリーなボタンサイズ**（44px 以上）

#### 5.2.2 タブレット（768px ～ 1024px）

- **2 カラムレイアウト**（一部画面）
- **サイドナビゲーション**（収納可能）
- **カードレイアウト**の活用

#### 5.2.3 デスクトップ（1024px ～）

- **3 カラムレイアウト**
- **固定サイドナビゲーション**
- **ホバーエフェクト**の活用
- **キーボードショートカット**対応

## 6. パフォーマンス設計

### 6.1 最適化戦略

- **Next.js App Router**: SSR/SSG + クライアントサイドルーティング
- **画像最適化**: Next.js Image + WebP 対応
- **コード分割**: 動的インポート + React.lazy
- **キャッシュ戦略**: React Query + Supabase キャッシュ

### 6.2 リアルタイム更新

- **Supabase Realtime**: タイムライン専用
- **ポーリング**: その他の更新（30 秒間隔）
- **楽観的更新**: いいね・コメント

### 6.3 データベース最適化

- **適切なインデックス**: クエリパフォーマンス向上
- **ページネーション**: 大量データ対応
- **N+1 問題対策**: JOIN クエリ最適化

## 7. セキュリティ設計

### 7.1 認証・認可

- **Supabase Auth**: JWT + RLS
- **CSRF 対策**: Next.js 標準対応
- **XSS 対策**: サニタイゼーション

### 7.2 データ保護

- **Row Level Security**: テーブル単位でアクセス制御
- **入力バリデーション**: Zod スキーマ
- **ファイルアップロード**: 制限・検証

### 7.3 モデレーション

- **自動フィルタリング**: NG ワード・スパム検出
- **ユーザー報告機能**: コミュニティベース
- **管理者権限**: 階層化された権限管理

## 8. 今後の拡張予定

### 8.1 PWA 対応

- **Service Worker**: オフライン機能
- **Web App Manifest**: インストール可能
- **Push Notification**: 通知機能

### 8.2 AI 機能

- **目標推奨**: 機械学習ベース
- **進捗予測**: データ分析
- **コンテンツ推奨**: 協調フィルタリング

### 8.3 ソーシャル機能拡張

- **グループ機能**: チーム学習
- **メンタリング**: 経験者サポート
- **イベント機能**: オンライン勉強会

## 9. 開発・運用方針

### 9.1 開発プロセス

- **アジャイル開発**: スプリント単位
- **継続的インテグレーション**: GitHub Actions
- **自動テスト**: Jest + Playwright

### 9.2 監視・分析

- **エラー監視**: Sentry
- **パフォーマンス監視**: Vercel Analytics
- **ユーザー行動分析**: Google Analytics 4

### 9.3 スケーリング戦略

- **水平スケーリング**: Vercel + Supabase
- **CDN 活用**: 静的アセット配信
- **データベース最適化**: 読み書き分離（将来）
