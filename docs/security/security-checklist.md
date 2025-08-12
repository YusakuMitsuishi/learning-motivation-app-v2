# セキュリティチェックリスト

## 🛡️ デプロイ前必須チェック項目

### 1. 環境変数・機密情報管理
- [ ] `.env.local`ファイルがGitにコミットされていない
- [ ] 本番環境の環境変数が正しく設定されている
- [ ] サービスロールキーが安全に保管されている
- [ ] デフォルトパスワードが変更されている

### 2. Supabase設定
- [ ] Row Level Security (RLS) が有効化されている
- [ ] 適切なRLSポリシーが設定されている
- [ ] 匿名アクセスが制限されている
- [ ] 管理者権限が適切に設定されている

### 3. 認証・認可
- [ ] セッション管理が適切に実装されている
- [ ] パスワードの複雑性要件が設定されている
- [ ] 多要素認証の検討（将来）
- [ ] セッションタイムアウトが設定されている

### 4. 入力値検証
- [ ] すべてのフォーム入力にバリデーションが実装されている
- [ ] XSS対策が実装されている
- [ ] SQLインジェクション対策が実装されている
- [ ] ファイルアップロード制限が設定されている

### 5. HTTPSとセキュリティヘッダー
- [ ] HTTPSが有効化されている
- [ ] CSP（Content Security Policy）が設定されている
- [ ] セキュリティヘッダーが適切に設定されている
- [ ] HSTS（HTTP Strict Transport Security）が有効

### 6. エラーハンドリング・ログ
- [ ] エラーメッセージに機密情報が含まれていない
- [ ] セキュリティイベントがログ記録されている
- [ ] 異常なアクセスパターンが監視されている

## 🔍 定期監査項目

### 月次チェック
- [ ] 依存関係の脆弱性スキャン
- [ ] アクセスログの確認
- [ ] 未使用のアカウント削除
- [ ] パスワードポリシーの見直し

### 四半期チェック
- [ ] セキュリティポリシーの見直し
- [ ] 侵入テストの実施
- [ ] バックアップの復旧テスト
- [ ] インシデント対応プランの更新

## 🚨 セキュリティインシデント対応

### 発見時の初期対応
1. **影響範囲の特定**
2. **一時的な対策の実施**
3. **ログの保全**
4. **関係者への報告**

### 根本対策
1. **脆弱性の修正**
2. **再発防止策の実装**
3. **監視体制の強化**
4. **ドキュメントの更新**

## 📝 セキュリティツール

### 推奨ツール
- **依存関係スキャン**: `npm audit`, Snyk
- **コード静的解析**: ESLint security rules
- **脆弱性スキャン**: OWASP ZAP
- **監視**: Sentry, LogRocket

### 本番環境監視
- **WAF**: Cloudflare, AWS WAF
- **DDoS対策**: Cloudflare
- **ログ監視**: AWS CloudWatch, Datadog
- **アラート**: PagerDuty, Slack

## 🔗 参考資料

- [OWASP Top 10](https://owasp.org/Top10/)
- [Supabase Security Guide](https://supabase.com/docs/guides/auth/row-level-security)
- [Next.js Security](https://nextjs.org/docs/app/building-your-application/configuring/content-security-policy)
- [Web Security Guidelines](https://infosec.mozilla.org/guidelines/web_security)