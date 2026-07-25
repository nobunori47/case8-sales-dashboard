# LUMINA AI売上分析ダッシュボード

[![CI](https://github.com/nobunori47/case8-sales-dashboard/actions/workflows/ci.yml/badge.svg)](https://github.com/nobunori47/case8-sales-dashboard/actions/workflows/ci.yml)
[![Demo](https://img.shields.io/badge/demo-live-1a2e5c)](https://case8-sales-dashboard.vercel.app)

**CSVをアップロードするだけで、売上KPIの自動集計とAIによる経営コメント生成までを数十秒で完了するSaaS型ダッシュボード。**
要件定義・DB設計・API設計・AI連携(構造化出力)・CI/CD・本番デプロイまで一気通貫で実装した個人開発プロジェクトです。

**🔗 本番デモ**: https://case8-sales-dashboard.vercel.app

---

## 1. プロジェクト概要

アパレルEC「LUMINA」(社長・マーケ部長・営業5名が閲覧)向けに、月次の売上データを経営判断に使える形へ自動変換するAI搭載ダッシュボードです。

CSVアップロード → KPI自動集計 → AIによる分析コメント生成、という一連の流れをノーコードで完結させ、経営層・非エンジニアでも数値の意味を数十秒で理解できる状態を目指して設計しました。

## 2. 解決する業務課題(Before)

- 月次レポート作成(Excelでのグラフ作成・数値集計・コメント執筆)に**毎回約3時間**かかっていた
- 「トップスが好調」「粗利が下がっている」といった気づきが**担当者の感覚頼み**になっており、根拠を示しにくかった
- 数値は見えても、**次に何をすべきか**まで落とし込む作業は結局人手で行っていた

## 3. 提供価値(After)

- 月次レポート作成: **3時間 → 数十秒〜数分**(CSVアップロードからAI分析完了まで)
- 売上・粗利・リピート率が**前月比つき**で自動算出され、感覚ではなく数値で状況を把握できる
- AIが「結論 → 理由(注目ポイント・懸念点) → 優先度つき推奨アクション」の順で言語化し、**そのまま経営会議に使える**形で出力
- 専門用語を避けたUI設計により、**AI・データ分析に詳しくない人でも**迷わず使える

## 4. 主な機能一覧

- **CSVアップロード** — ドラッグ&ドロップ or ファイル選択。列不足・数値不正などはアップロード前に全行検証し、行番号つきでエラー内容を表示
- **KPIカード** — 売上・粗利・リピート率を前月比つきで表示(売上は最重要指標として強調表示)
- **月次推移グラフ** — 売上・粗利の推移を折れ線+エリアで表示(Recharts)
- **カテゴリ別ランキング / SKU Top10** — 売上金額ベースの降順ランキング
- **AI分析コメント生成** — Claude APIによる「結論→理由→推奨アクション」形式の分析コメントをJSON構造化出力で生成
- **分析履歴の保存** — 生成したAI分析結果を月ごとに`ai_analyses`へ保存し、再訪問時も再取得可能
- **月次データの蓄積** — CSVをアップロードするたびに`sales_transactions`へ蓄積し、月次推移や前月比較を可能にする
- レスポンシブ対応(PC優先、モバイルでも閲覧可能)

## 5. システム構成図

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

## 6. 技術スタック

| 領域 | 技術 |
| --- | --- |
| フロントエンド / API | Next.js 16 (App Router, Turbopack) / React 19 / TypeScript |
| スタイリング | Tailwind CSS v4 |
| グラフ描画 | Recharts |
| データベース | Supabase (PostgreSQL) |
| AI分析 | Claude API (`claude-opus-4-8`, 構造化出力) |
| CSVパース | PapaParse |
| テスト | Vitest(KPI計算ロジック・CSVバリデーション・AI分析結果のスナップショットテスト) |
| CI/CD | GitHub Actions (TypeCheck → Lint → Test → Build) |
| ホスティング / デプロイ | Vercel(GitHub連携によるmainブランチ自動デプロイ) |

## 7. AI活用ポイント

- **構造化出力(JSON Schema)**: Claude APIの`output_config.format`にJSON Schemaを指定し、`summary` / `highlights[]` / `concerns[]` / `actions[]`(優先度つき)を型として保証。プロンプトエンジニアリングだけに頼らず、パース失敗しにくい設計
- **集計済み数値を渡すプロンプト設計**: CSVの生データではなく、サーバー側で計算済みのKPI・ランキングをプロンプトに渡すことで、AIの解釈揺れとトークンコストを抑制
- **二重検証**: APIレスポンスをAPI側の型定義に加えて`lib/analysis.ts`で構造検証(必須項目・型・優先度の値域)してからDB保存する多層防御
- **非エンジニア向けの出力設計**: 「結論→理由→推奨アクション」の順に固定し、専門用語を避けたプロンプト・UI表示にすることで、AIに詳しくない読み手でも理解できるコメントを生成
- **回帰防止**: AI分析結果のパース・検証ロジックをVitestのスナップショットテストでCIに組み込み、出力形式の変化を検知

## 8. セキュリティ設計

- **APIキー・シークレットはコードに一切含めない**設計。`.env.local`は`.gitignore`済みでGit管理外、本番はVercelの環境変数(暗号化・値非表示)にのみ保存
- **Supabaseはservice role keyのみでサーバーサイドからアクセス**。`server-only`パッケージでクライアントバンドルへの混入をビルド時に防止し、ブラウザに公開されるSupabaseキー(anon key含む)は存在しない
- 全DBアクセスは自社API Route経由のみのため、**RLS(Row Level Security)は不要**(未設定であることを意図的な設計として明記)
- CSVアップロードは全行を事前検証してから一括挿入し、不正な数値・欠損列によるデータ汚染を防止
- APIキーが誤って外部に露出した場合は、直ちに無効化・再発行し、コード・Git全履歴に混入していないかを確認する運用を実施

## 9. スクリーンショット

| 初期画面(CSVアップロード導線) | CSVアップロード後(KPI/グラフ/ランキング) | AI分析コメント表示 |
| --- | --- | --- |
| ![初期画面](docs/screenshots/01-dashboard-home.png) | ![CSVアップロード後](docs/screenshots/02-csv-upload.png) | ![AI分析コメント](docs/screenshots/03-ai-analysis.png) |

## 10. デモURL

**https://case8-sales-dashboard.vercel.app**

サンプルCSVをアップロードすると、KPI集計とAI分析コメント生成までその場で体験できます(CSVフォーマットは [`docs/csv-format.md`](docs/csv-format.md) を参照)。`main`ブランチへのpushでVercelが自動的に本番へデプロイします。

## 11. 今後の拡張案(Phase 2)

- **Shopify連携** — CSV手動アップロードから自動データ取り込みへ
- **異常検知アラート** — 売上急落・在庫異常などの自動通知
- **PDF自動配信** — 月次レポートを自動生成しメール等で配信
- **多店舗対応** — 複数店舗・複数ブランドの横断分析
- **リピート率定義の切替** — 過去月データの蓄積が進んだ後、「期間内リピート」から「既存顧客の再訪率」への切替オプション

---

## セットアップ方法(開発者向け)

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

[http://localhost:3000](http://localhost:3000) で確認できます。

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

## 設計ドキュメント

- [`docs/step2-design.md`](docs/step2-design.md) — Step2設計書(確定要件・MVP範囲・画面構成案・KPI計算式)
- [`docs/csv-format.md`](docs/csv-format.md) — CSVフォーマット仕様・バリデーションルール
- [`docs/supabase-schema.sql`](docs/supabase-schema.sql) — DBスキーマ定義
- [`docs/production-checklist.md`](docs/production-checklist.md) — 本番環境セットアップ チェックリスト
