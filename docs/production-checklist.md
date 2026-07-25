# 本番環境セットアップ チェックリスト

案件8「AI搭載 売上分析ダッシュボード」(LUMINA様)を、コードが動くだけの状態から実データで動く本番デモへ引き上げるためのチェックリスト。

**方針**: APIキー・シークレットはコード・GitHub・チャット等、Gitやログに残る場所には一切保存しない。値は Supabase / Vercel 各サービスのダッシュボード(または対話的なCLI入力)にのみ入力する。

## 1. Supabase

- [ ] Supabaseプロジェクトを作成した(リージョン: `ap-northeast-1` 推奨)
- [ ] **Project Settings → API** から `Project URL` と `service_role key` を確認した(`anon key`ではないことを確認)
- [ ] **SQL Editor** で [`docs/supabase-schema.sql`](supabase-schema.sql) を実行し、以下3テーブルが作成されていることを **Table Editor** で確認した
  - [ ] `csv_imports`
  - [ ] `sales_transactions`
  - [ ] `ai_analyses`
- [ ] RLS(Row Level Security)は本アプリでは未使用(service role keyのみでアクセスするため)であることを理解している

## 2. Claude API(Anthropic)

- [ ] [platform.claude.com](https://platform.claude.com) でAPIキーを発行した
- [ ] 課金設定・利用上限(月額予算の目安: 提案書ベースで約1,000〜2,000円/月)を確認した

## 3. ローカル環境変数(`.env.local`)

- [ ] `.env.local.example` を `.env.local` にコピーした
- [ ] `SUPABASE_URL` を設定した
- [ ] `SUPABASE_SERVICE_ROLE_KEY` を設定した
- [ ] `ANTHROPIC_API_KEY` を設定した
- [ ] `.env.local` が `git status` に表示されない(`.gitignore`で除外されている)ことを確認した

## 4. Vercel環境変数(本番)

- [ ] Vercelプロジェクトが対象GitHubリポジトリに接続されている(`vercel link`実行時に自動接続、または手動で連携)
- [ ] **Settings → Environment Variables** に以下をProduction環境として設定した
  - [ ] `SUPABASE_URL`
  - [ ] `SUPABASE_SERVICE_ROLE_KEY`
  - [ ] `ANTHROPIC_API_KEY`
- [ ] 環境変数追加後、再デプロイ(`vercel --prod` または次回pushでの自動デプロイ)を実行した
- [ ] `vercel env ls production` で3変数とも登録済みであることを確認した(値は表示されない)

## 5. 動作確認(本番URL)

- [ ] `GET /` が200で、CSVアップロード画面(または既存データがあればダッシュボード)が表示される
- [ ] `GET /api/dashboard` が200を返す(データ0件の場合は空のサマリーが返る。500の場合は環境変数未設定・DBスキーマ未作成を疑う)
- [ ] サンプルCSV([`docs/csv-format.md`](csv-format.md)のサンプル形式)をアップロードし、KPIカード・月次推移グラフ・カテゴリ別ランキング・SKU Top10が表示される
- [ ] 「AI分析を生成」ボタンから実際にClaude APIが呼ばれ、結論・注目ポイント・懸念点・アクション提案が表示される
- [ ] ブラウザのコンソール・Networkタブにエラーが出ていない

## 6. CI/CD確認

- [ ] GitHub Actions(`ci.yml`)がmainブランチで green(TypeCheck / Lint / Test / Build)
- [ ] mainブランチへのpushでVercelが自動的にProductionへデプロイすることを確認した
- [ ] READMEのCIバッジが正常に表示されている

## 7. 公開前の最終確認

- [ ] `git status` がclean(コミットし忘れ・秘密情報の混入がない)
- [ ] README・スクリーンショットが最新の状態
- [ ] TODO/FIXME/デモ用コードが残っていない
