# manezin

HP制作事業(`ccc-hp/仕様書.md` 参照)の顧客管理ツール。営業フローから契約・制作進捗・運用までを1つのアプリで管理する。

- Next.js 16 (App Router) + TypeScript + Tailwind CSS v4
- Supabase (Postgres + Auth + RLS)
- Vercel デプロイ前提

## 機能

- 顧客 CRUD(基本情報・SNS・連絡先・メモ)とステータス管理
- 接触履歴(チャネル別の送受信ログ・次アクション)
- 契約・請求情報(Light / Standard / Premium、なし / Essential / Pro、金額プリセット)
- 制作タスク(フェーズ・期限・ステータス)
- ダッシュボード(ステータス別件数、今月の契約売上、運用月額合計、期限近いタスク)

## セットアップ

### 1. 依存をインストール

```powershell
cd manezin
npm install
```

### 2. Supabase プロジェクトを作成

1. <https://supabase.com> でプロジェクトを作成
2. SQL Editor で `supabase/migrations/0001_init.sql` の中身を貼り付けて実行
3. Authentication → Users で自分用のメール+パスワードユーザーを作成(「Auto Confirm User」をオン)
4. Authentication → Providers → Email で「Confirm email」をオフにしてもよい(自分のみ利用のため)

### 3. 環境変数

`.env.local.example` を `.env.local` にコピーして値を埋める。

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=xxxxxxxx
```

両方とも Supabase ダッシュボードの Project Settings → API から取得。

### 4. 起動

```powershell
npm run dev
```

<http://localhost:3000> を開き、上記で作ったユーザーでログイン。

## Vercel デプロイ

1. GitHub にこのリポジトリを push
2. <https://vercel.com> で New Project → リポジトリを選択
3. Environment Variables に `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_ANON_KEY` を設定
4. Deploy

## ディレクトリ構成

```
manezin/
  supabase/
    migrations/0001_init.sql   テーブル + RLS
  src/
    app/
      page.tsx                 → /dashboard へリダイレクト
      login/                   ログイン画面
      (app)/
        layout.tsx             サイドナビ付きレイアウト(認証必須)
        dashboard/             KPI ダッシュボード
        customers/             顧客一覧 / 新規 / 詳細 / 編集
          [id]/
            page.tsx           タブ: 基本情報 / 接触履歴 / 契約 / タスク
            *-actions.ts       Server Actions
            *-panel.tsx        各タブのクライアントUI
        tasks/                 全顧客横断タスク一覧
    lib/
      supabase/                client / server / middleware factory
      constants.ts             ステータス・プラン列挙
      types.ts                 型定義
      schemas.ts               Zod バリデーション
      utils.ts                 cn / フォーマッタ
    components/
      status-badge.tsx
    middleware.ts              認証ガード
```

## 仕様書との対応

| 仕様書の用語 | 実装箇所 |
|---|---|
| Light / Standard / Premium | `lib/constants.ts` の `PRODUCTION_PLAN` |
| 着手金・残金プリセット | `PRODUCTION_PLAN_PRESET` |
| なし / Essential / Pro 月額 | `OPERATION_PLAN_PRESET` |
| 未接触 / 初回DM送付 / 返信あり / 商談中 / 受注 / 失注 | `CUSTOMER_STATUS` |
| ヒアリング / デザイン / 実装 / 確認 / 公開 / 運用 | `TASK_PHASE` |

## 動作確認手順

1. ログイン → ダッシュボードに遷移
2. 顧客一覧 → 新規顧客を1件登録(氏名と自治体のみで OK)
3. 詳細画面に遷移 → タブ「接触履歴」で1件追加
4. タブ「契約」で Standard × Essential を選択 → 金額が自動入力されることを確認 → 保存
5. タブ「タスク」で「キービジュアル決め」等を登録 → `/tasks` でも表示されること
6. ダッシュボードに戻り、ステータス別件数と月額合計が更新されていることを確認
7. ログアウト → `/login` 以外にアクセスして自動リダイレクトされることを確認

## 既知の事項

- Next.js 16 で `middleware.ts` は `proxy.ts` への改名が推奨されている(deprecation warning が出るが動作には影響なし)。
- 認証はメール+パスワードのみ。ユーザー追加は Supabase ダッシュボードから手動で行う(1人運用前提)。
