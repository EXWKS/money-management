家計簿・KPI可視化Webアプリ 技術要件メモ

概要

Nuxt を用いて、ローカル環境のみで動作する家計簿・KPI可視化Webアプリを構築する。

本アプリは単なる家計簿ではなく、

* 支出管理
* 貯金推移分析
* KPI分析
* 目標達成可視化

を目的とした「分析型家計簿アプリ」とする。

サーバーは使用せず、ブラウザ内ストレージおよび CSV Import / Export によってデータを管理する。

⸻

技術スタック

フレームワーク

Nuxt 4

用途：

* SPA構築
* ルーティング
* コンポーネント管理
* 状態管理連携

理由：

* Vueベースで開発しやすい
* TypeScriptとの相性が良い
* 将来的なPWA化などにも対応しやすい

⸻

言語

TypeScript

用途：

* 型安全なデータ管理
* CSV Import Validation
* KPI計算ロジック安全化

理由：

* 金額・カテゴリ・日付などの型事故防止
* リファクタ耐性向上
* IDE補完強化

⸻

UI / スタイリング

Nuxt UI

用途：

* フォーム
* モーダル
* テーブル
* Tabs
* Card
* Button

理由：

* Tailwindベース
* Nuxtとの統合が容易
* ダッシュボードUIを高速に構築可能

⸻

Tailwind CSS

用途：

* レイアウト
* レスポンシブ対応
* ダークモード対応（将来）

理由：

* Utility Firstで高速開発可能
* コンポーネント単位で保守しやすい

⸻

状態管理

Pinia

用途：

* 取引データ管理
* KPI状態管理
* カテゴリ状態管理

管理対象例：

* transactions
* categories
* goals
* filters

理由：

* Nuxt公式推奨
* TypeScript対応が強力
* 小〜中規模アプリに適している

⸻

データ保存

IndexedDB + Dexie.js

用途：

* 取引データ保存
* KPI保存
* カテゴリ保存

理由：

* localStorageより大量データに強い
* 検索・更新性能が高い
* CSV Import時にも扱いやすい

⸻

グラフ・可視化

Chart.js + vue-chartjs

用途：

* カテゴリ別支出グラフ
* 月別推移グラフ
* 貯金推移グラフ
* KPI達成率表示

想定グラフ：

* 円グラフ
* 棒グラフ
* 折れ線グラフ

理由：

* Vueとの相性が良い
* 実装コストが低い
* 家計簿用途に十分な機能

⸻

CSV機能

Papa Parse

用途：

* CSV Import
* CSV Export
* CSV Validation前処理

理由：

* ブラウザ完結可能
* 日本語CSVにも比較的強い
* parse / unparse 両対応

⸻

Zod

用途：

* CSV Validation
* 不正データ検知
* 型検証

検証対象例：

* 金額が数値か
* 日付形式が正しいか
* 必須項目が存在するか

理由：

* TypeScriptとの相性が良い
* Validationロジックを簡潔に書ける

⸻

日付処理

dayjs

用途：

* 月別集計
* 年別集計
* KPI期限計算
* 期間フィルタ

理由：

* 軽量
* Moment.jsよりモダン
* APIがシンプル

⸻

テーブル・帳票入力

TanStack Table (Vue)

用途：

* Excel風入力画面
* レコード編集
* ソート
* フィルタ

理由：

* 柔軟性が高い
* Vue対応
* カスタマイズしやすい

⸻

Utility

VueUse

用途：

* Local state utility
* File操作
* Watch utility
* Debounce
* Resize handling

理由：

* Vue Composition APIとの相性が良い
* Nuxt Module対応

⸻

想定画面構成

1. ダッシュボード画面

用途：

* KPI可視化
* グラフ表示
* 支出分析

表示内容：

* カテゴリ別支出
* 月別推移
* 貯金推移
* KPI達成率
* オントラック判定

⸻

2. 入力シート画面

用途：

* 日々の収支入力

機能：

* レコード追加
* 編集
* 削除
* CSV Import
* CSV Export

⸻

3. 設定画面

用途：

* カテゴリ管理
* KPI設定

設定項目：

* 目標貯金額
* 目標期限
* 初期貯金額
* 月次予算

⸻

データモデル（案）

Transaction

type Transaction = {
  id: string
  date: string
  type: 'income' | 'expense'
  categoryId: string
  amount: number
  memo?: string
  paymentMethod?: string
  fixedCost: boolean
}

⸻

Category

type Category = {
  id: string
  name: string
  color: string
  type: 'income' | 'expense'
}

⸻

Goal

type Goal = {
  targetSaving: number
  targetDate: string
  initialSaving: number
  monthlyBudget: number
}

⸻

ディレクトリ構成（案）

app/
  pages/
    index.vue
    transactions.vue
    settings.vue
  components/
    dashboard/
    transactions/
    settings/
  stores/
    transactions.ts
    categories.ts
    goals.ts
  composables/
    useFinanceSummary.ts
    useCsvImport.ts
    useCsvExport.ts
  db/
    schema.ts
  types/
    finance.ts

⸻

初期導入ライブラリ

npm install @pinia/nuxt pinia
npm install @nuxt/ui
npm install dexie
npm install chart.js vue-chartjs
npm install papaparse
npm install zod
npm install dayjs
npm install @vueuse/nuxt @vueuse/core
npm install @tanstack/vue-table

⸻

開発方針

MVP優先

まずは以下を優先実装する。

1. 取引入力
2. ローカル保存
3. ダッシュボード表示
4. KPI表示
5. CSV Export
6. CSV Import

⸻

将来的な拡張候補

* PWA化
* モバイル最適化
* IndexedDB暗号化
* Google Driveバックアップ
* 複数口座対応
* 資産（株・投資信託）管理
* AI支出分析
* 自動カテゴリ分類
* カレンダービュー
* 定期支出自動生成