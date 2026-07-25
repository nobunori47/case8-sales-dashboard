# LUMINA AI売上分析ダッシュボード

[![CI](https://github.com/nobunori47/case8-sales-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/nobunori47/case8-sales-dashboard/actions/workflows/ci.yml)

アパレルEC「LUMINA」向けの、AI搭載 売上分析ダッシュボードです。CSVをアップロードするだけで、売上・粗利・リピート率などのKPIを自動集計し、Claude APIによる月次分析コメント(結論・注目ポイント・懸念点・優先度つきアクション提案)を生成します。

月次レポート作成にかかっていた作業時間(約3時間)を、数分に短縮することを目的としています。

## スクリーンショット

| 初期画面(CSVアップロード導線) | CSVアップロード後(KPI/グラフ/ランキング) | AI分析コメント表示 |
| --- | --- | --- |
| ![初期画面](docs/screenshots/01-dashboard-home.png) | ![CSVアップロード後](docs/screenshots/02-csv-upload.png) | ![AI分析コメント](docs/screenshots/03-ai-analysis.png) |

## 機能一覧

- **CSVアップロード** — ドラッグ&ドロップ or ファイル選択。列不足・数値不正などはアップロード前に検証し、行番号つきでエラー内容を表示
- **KPIカード** — 売上・粗利・リピート率を前月比つきで表示(売上は最重要指標として強調表示)
- **月次推移グラフ** — 売上・粗利の推移を折れ線+エリアで表示(Recharts)
- **カテゴリ別ランキング / SKU Top10** — 売上金額ベースの降順ランキング
- **AI分析コメント** — Claude APIによる「結論→理由(注目ポイント・懸念点)→推奨アクション」形式の分析コメントをJSON構造化出力で生成
- **月次データの蓄積** — CSVをアップロードするたびに`sales_transactions`へ蓄積し、月次推移や前月比較を可能にする
- レスポンシブ対応(PC優先、モバイルでも閲覧可能)

## 技術構成

| 領域 | 技術 |
| --- | --- |
| フロントエンド / API | Next.js 16 (App Router, Turbopack) / React 19 / TypeScript |
| スタイリング | Tailwind CSS v4 |
| グラフ描画 | Recharts |
| データベース | Supabase (PostgreSQL) |
| AI分析 | Claude API (`claude-opus-4-8`, 構造化出力) |
| CSVパース | PapaParse |
| テスト | Vitest |
| CI/CD | GitHub Actions (TypeCheck → Lint → Test → Build → Vercelデプロイ) |
| ホスティング | Vercel |

## システム構成図

```mermaid
flowchart LR
    User[ユーザー]

    subgraph Vercel[Next.js on Vercel]
        UI[ダッシュボードUI\napp/page.tsx]
        UploadAPI[/api/upload/]
        DashboardAPI[/api/dashboard/]
        AnalysisAPI[/api/analysis/]
    end

    Supabase[(Supabase\ncsv_imports / sales_transactions / ai_analyses)]
    Claude[Claude API\nclaude-opus-4-8]

    User -->|CSVアップロード| UI
    UI --> UploadAPI
    UI --> DashboardAPI
    UI --> AnalysisAPI

    UploadAPI -->|検証・保存| Supabase
    DashboardAPI -->|集計元データ取得| Supabase
    AnalysisAPI -->|集計データ取得/分析結果保存| Supabase
    AnalysisAPI -->|構造化出力(JSON Schema)| Claude
```

## セットアップ方法

### 1. 依存パッケージのインストール

```bash
npm install
```

### 2. Supabaseプロジェクトの作成

1. [supabase.com](https://supabase.com) にログインし、「New Project」を作成(リージョンは `ap-northeast-1` 推奨)
2. プロジェクト作成完了後、左メニュー **Project Settings → API** を開き、以下をコントロールパネルからコピー(この場でメモ・共有・コミットはしない)
   - **Project URL** → `SUPABASE_URL` に対応
   - **service_role key**(`anon key`ではない点に注意) → `SUPABASE_SERVICE_ROLE_KEY` に対応
3. 左メニュー **SQL Editor** を開き、[`docs/supabase-schema.sql`](docs/supabase-schema.sql) の内容をそのまま貼り付けて実行し、`csv_imports` / `sales_transactions` / `ai_analyses` の3テーブルを作成する
   - このアプリはservice role keyでのみアクセスするため、RLS(Row Level Security)の設定は不要です

### 3. Claude APIキーの取得

[platform.claude.com](https://platform.claude.com) の Console から API キーを発行し、`ANTHROPIC_API_KEY` に対応する値として控えておく(同様にコミットしない)。

### 4. 環境変数の設定(ローカル開発用)

`.env.local.example` をコピーして `.env.local` を作成し、上記で取得した値を設定してください。**`.env.local` は `.gitignore` 済みでGitに含まれません。**

```bash
cp .env.local.example .env.local
```

| 変数名 | 説明 |
| --- | --- |
| `SUPABASE_URL` | SupabaseプロジェクトのURL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabaseのservice role key(サーバー側のみで使用) |
| `ANTHROPIC_API_KEY` | Claude APIキー |

> ⚠️ これらの値をコード・README・Issue・コミットメッセージなど、Gitで管理される場所に書き込まないでください。値は `.env.local`(ローカル)またはVercelの環境変数設定(本番、次項)にのみ保存します。

### 5. 開発サーバー起動

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) で確認できます。CSVフォーマットは [`docs/csv-format.md`](docs/csv-format.md) を参照してください。

### 6. 本番環境(Vercel)への環境変数設定

本番デプロイはVercelのGitHub連携により `main` ブランチへのpushで自動反映されます(詳細は下記CI/CDを参照)。データ機能を本番で動かすには、Vercel側にも環境変数の設定が必要です。

**方法A: Vercelダッシュボードから設定(推奨)**

1. [vercel.com](https://vercel.com) の対象プロジェクト → **Settings → Environment Variables** を開く
2. `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` / `ANTHROPIC_API_KEY` の3つを、それぞれ **Production** 環境に対して追加(値はダッシュボード上で直接入力し、他の場所には貼り付けない)
3. 保存後、**Deployments** タブから最新デプロイを **Redeploy**(または次回pushで自動反映)

**方法B: Vercel CLIから設定**

ローカルのターミナルで対話的に実行してください(値の入力を求められます。この値をチャットやコード上に貼り付ける必要はありません)。

```bash
vercel env add SUPABASE_URL production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add ANTHROPIC_API_KEY production
vercel --prod   # 再デプロイして反映
```

設定状況は `vercel env ls production` で確認できます(値は表示されず、変数名のみ一覧表示されます)。

### テスト・ビルド

```bash
npm run typecheck  # 型チェック
npm run lint       # ESLint
npm run test        # Vitest(KPI計算ロジック・CSVバリデーション・AI分析結果のスナップショットテスト)
npm run build       # 本番ビルド
```

## CI/CD

`.github/workflows/ci.yml` により、`main`ブランチへのpush・pull request双方で以下を自動実行します。

1. TypeCheck (`tsc --noEmit`)
2. Lint (ESLint)
3. Test (Vitest — KPI/CSV/AI分析結果のスナップショットテスト)
4. Build (`next build`)

デプロイはVercelのGitHub連携により、`main`ブランチへのpushで自動的に本番反映されます(Vercel側のGitHub App経由。GitHub Actions側ではデプロイを行いません)。

**本番URL**: https://case8-sales-dashboard.vercel.app

> 本番環境で全機能(CSVアップロード・KPI表示・AI分析)を動作させるには、Vercelプロジェクトの環境変数に `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` / `ANTHROPIC_API_KEY` を設定してください(現時点は未設定のため、データ取得系APIはエラーになります)。設定手順は上記「6. 本番環境(Vercel)への環境変数設定」、必要な作業の全体像は [`docs/production-checklist.md`](docs/production-checklist.md) を参照してください。

## 設計ドキュメント

- [`docs/step2-design.md`](docs/step2-design.md) — Step2設計書(確定要件・MVP範囲・画面構成案・KPI計算式)
- [`docs/csv-format.md`](docs/csv-format.md) — CSVフォーマット仕様・バリデーションルール
- [`docs/supabase-schema.sql`](docs/supabase-schema.sql) — DBスキーマ定義
- [`docs/production-checklist.md`](docs/production-checklist.md) — 本番環境セットアップ チェックリスト

## 今後の拡張予定(Phase 2)

- **Shopify連携** — CSV手動アップロードから自動データ取り込みへ
- **異常検知アラート** — 売上急落・在庫異常などの自動通知
- **PDF自動配信** — 月次レポートを自動生成しメール等で配信
- **多店舗対応** — 複数店舗・複数ブランドの横断分析
- **リピート率定義の切替** — 過去月データの蓄積が進んだ後、「期間内リピート」から「既存顧客の再訪率」への切替オプション
