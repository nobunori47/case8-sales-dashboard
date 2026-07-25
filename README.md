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

### 2. 環境変数の設定

`.env.local.example` をコピーして `.env.local` を作成し、値を設定してください。

```bash
cp .env.local.example .env.local
```

| 変数名 | 説明 |
| --- | --- |
| `SUPABASE_URL` | SupabaseプロジェクトのURL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabaseのservice role key(サーバー側のみで使用) |
| `ANTHROPIC_API_KEY` | Claude APIキー |

### 3. Supabaseのテーブル作成

[`docs/supabase-schema.sql`](docs/supabase-schema.sql) をSupabaseのSQL Editorで実行し、`csv_imports` / `sales_transactions` / `ai_analyses` テーブルを作成してください。

### 4. 開発サーバー起動

```bash
npm run dev
```

[http://localhost:3000](http://localhost:3000) で確認できます。CSVフォーマットは [`docs/csv-format.md`](docs/csv-format.md) を参照してください。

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

> 本番環境で全機能(CSVアップロード・KPI表示・AI分析)を動作させるには、Vercelプロジェクトの環境変数に `SUPABASE_URL` / `SUPABASE_SERVICE_ROLE_KEY` / `ANTHROPIC_API_KEY` を設定してください(現時点は未設定のため、データ取得系APIはエラーになります)。

## 設計ドキュメント

- [`docs/step2-design.md`](docs/step2-design.md) — Step2設計書(確定要件・MVP範囲・画面構成案・KPI計算式)
- [`docs/csv-format.md`](docs/csv-format.md) — CSVフォーマット仕様・バリデーションルール
- [`docs/supabase-schema.sql`](docs/supabase-schema.sql) — DBスキーマ定義

## 今後の拡張予定(Phase 2)

- **Shopify連携** — CSV手動アップロードから自動データ取り込みへ
- **異常検知アラート** — 売上急落・在庫異常などの自動通知
- **PDF自動配信** — 月次レポートを自動生成しメール等で配信
- **多店舗対応** — 複数店舗・複数ブランドの横断分析
- **リピート率定義の切替** — 過去月データの蓄積が進んだ後、「期間内リピート」から「既存顧客の再訪率」への切替オプション
