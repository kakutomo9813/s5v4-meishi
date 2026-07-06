# CLAUDE.md — 名刺管理アプリ 開発規約

このファイルは、名刺管理アプリ（ひとり用・ブラウザ完結）の開発ルールを定める。実装・修正・レビュー時は常にこの規約に従うこと。

---

## 1. 技術スタック

| 区分 | 採用技術 |
|---|---|
| マークアップ | HTML5（`index.html` 1枚） |
| スタイル | Tailwind CSS(CDN読み込み) + `styles.css`(補助のみ) |
| スクリプト | JavaScript（vanilla、ES2020+、UIフレームワーク禁止） |
| 永続化 | Supabase（PostgreSQL）テーブル `business_cards` |
| ビルド | Vite（`npm run dev` / `npm run build`）。UIフレームワークは導入しない |
| 外部通信 | Supabase REST API（`@supabase/supabase-js` npmパッケージ経由）のみ許可。それ以外の外部APIは呼ばない |

---

## 2. ディレクトリ構成

```
Desktop/            # このCLAUDE.mdがあるディレクトリ直下にアプリ本体を置く
├── index.html      # マークアップ・Tailwind CDN読み込み・ルートDOM
├── app.js          # 全ロジック（CRUD・描画・イベント・Supabase呼び出し）
├── styles.css      # Tailwindで賄えない補助スタイルのみ
├── package.json    # Vite・@supabase/supabase-js の依存定義
├── .env            # Supabase接続情報（Git管理外）
├── .gitignore      # .env / node_modules / dist を除外
├── CLAUDE.md       # 本ファイル（開発規約）
└── spec.md         # 仕様書
```

- アプリ本体は index.html / app.js / styles.css の3枚で完結させる。ビルド関連（package.json・.env・.gitignore）以外の追加ファイルは作らない。
- 画像・アイコンはインラインSVGかUnicode絵文字で賄う（外部画像ファイル禁止）。

---

## 3. コーディング規約

### 3.1 画面切替方式

- 右ペインは **3モード** を DOM として同時に保持し、`hidden` クラスの付け外しで切り替える。
  - `#pane-empty` — 初期表示（何も選択していない状態）
  - `#pane-detail` — 選択中の名刺を表示
  - `#pane-form` — 新規登録・編集フォーム
- ルーティングライブラリは使わない。モード切替は専用関数 `showPane(name)` に集約する。

### 3.2 ID命名規則

- ペインは `pane-*` プレフィックス（例: `pane-empty`, `pane-detail`, `pane-form`）
- 入力要素は `input-*` プレフィックス（例: `input-name`, `input-company`, `input-email`）
- ボタンは `btn-*` プレフィックス（例: `btn-new`, `btn-save`, `btn-delete`, `btn-edit`, `btn-cancel`）
- 動的生成される名刺カードは `card-${id}` の形式（data属性 `data-card-id` も併用）

### 3.3 JavaScript規約

- **関数は50行以内**。超えたら分割する。
- **ネストは3段階まで**。早期リターン・ガード節で平坦化する。
- **変数宣言は `const` を優先**。再代入が必要なものだけ `let`。`var` は禁止。
- **グローバル汚染禁止**：`app.js` 全体を即時実行関数 `(() => { ... })()` で包む。
- **DOM参照はキャッシュ** する（都度 `getElementById` を呼ばない）。
- **イベントリスナーは集約** する。可能な限りイベントデリゲーションを使う。
- **`any` 相当のゆるい扱い禁止**：引数が来ないケースは早期returnで弾く。

### 3.4 コメント方針

- **「なぜ」を書く**。「何をしているか」は識別子で伝える。
- TODO コメントには必ず理由を書く。
- 無意味なコメント（`// データを保存` など）は書かない。

---

## 4. データ構造

### 4.1 名刺1件のオブジェクト（アプリ内表現）

```js
{
  id: "3f2b1a10-...",            // uuid、Supabaseが自動採番
  name: "山田 太郎",             // 必須
  company: "株式会社サンプル",   // 必須
  title: "営業部長",             // 任意
  email: "taro@example.com",    // 任意
  phone: "03-1234-5678",        // 任意
  memo: "展示会で名刺交換",     // 任意、複数行可
  createdAt: "2026-04-24T09:00:00.000Z" // Supabaseの created_at をコピー、必須
}
```

### 4.2 Supabase

- **テーブル**: `business_cards`（`id`/`name`/`company`/`title`/`email`/`phone`/`memo`/`created_at`）
- **接続情報**: `.env` の `VITE_SUPABASE_URL` / `VITE_SUPABASE_PUBLISHABLE_KEY`（`import.meta.env` 経由で参照）
- **RLS**: 有効。Publishable key（anonロール）に対して select/insert/update/delete を全許可するポリシーを適用済み
- 読み込み: `supabase.from("business_cards").select("*").order("created_at", { ascending: false })`
- 書き込み: `insert` / `update` / `delete` はいずれも完了後に一覧を再取得して描画を更新する
- 並び順は **作成日時の新しい順**（`created_at` の降順）。DB側のORDER BYに委ねる。

---

## 5. デザイン規約

| 要素 | ルール |
|---|---|
| 背景 | 白（`#ffffff`）基調 |
| アクセント | `#c15f3c`（Claudeオレンジ）— ボタン・選択状態・アクセント線 |
| テキスト | グレースケール（`text-gray-900` / `text-gray-600` / `text-gray-400`） |
| フォント | `"游ゴシック", "Yu Gothic", sans-serif` |
| 角丸 | `rounded-lg`（8px）で統一 |
| 影 | `shadow-sm` までに抑える。`shadow-lg` 以上は使わない |
| ボタン | プライマリはオレンジ背景・白文字、セカンダリは白背景・グレー枠線 |
| レイアウト | 左340px固定 + 右flex-1 の2カラム。`flex` で組む |
| 選択中カード | 左にオレンジの縦ライン + 薄いオレンジ背景 |

---

## 6. やってはいけないこと

- Vite以外のバンドラ（webpack / parcel / esbuild など）の導入
- React / Vue / Svelte などの **UIフレームワーク禁止**
- サーバーサイド（Node.js / Express / Next.js API など）の導入禁止
- Supabase 以外の外部DB・クラウドストレージ・外部API呼び出し
- Supabaseの認証情報（URL・Publishable key）をソースやGit管理下に直書きすること（`.env` で管理し `.gitignore` で除外する）
- 外部画像ファイルのダウンロード・同梱
- モバイル対応のためのCSS追加（PC表示のみで十分）
- OCR・画像解析関連のライブラリ導入
