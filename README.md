# ☕ カフェショップシステム

完全機能型のオンラインカフェ Web アプリケーション

## 🌟 主な機能

- 🔐 **ユーザー認証** - 登録・ログイン・年齢自動計算
- 🎠 **商品カルーセル** - 8商品を3商品ずつ表示、矢印ナビゲーション
- 🛒 **ショッピングカート** - 商品追加・数量変更・配送費なし
- 👤 **ユーザープロフィール** - 注文履歴・統計情報表示
- 💾 **データ永続化** - SQLite データベース

## 🛠 技術構成

- **フロントエンド**: Vue 3 + Apple Design System
- **バックエンド**: Node.js + Express.js
- **データベース**: SQLite
- **認証**: セッションベース + LocalStorage

## 🚀 クイックスタート

### 1. 環境要件
- Node.js (v16以上)
- モダンなWebブラウザ

### 2. インストール・起動
```bash
# 依存関係のインストール
npm install

# 開発サーバー起動
npm run dev
```

### 3. アクセス
ブラウザで `http://localhost:3000` を開く

## 📁 プロジェクト構造

```
cafe-shop-system/
├── frontend/                 # フロントエンド
│   ├── index.html           # メインページ（商品カルーセル）
│   ├── auth.html            # ログイン・登録ページ
│   ├── products.html        # 商品一覧ページ
│   ├── cart.html            # ショッピングカートページ
│   ├── profile.html         # ユーザープロフィールページ
│   ├── debug.html           # API デバッグページ
│   ├── css/style.css        # スタイルシート
│   └── js/main.js           # JavaScript
├── backend/                 # バックエンド
│   ├── server.js            # メインサーバー
│   ├── routes/              # API ルート
│   │   ├── auth.js          # 認証API
│   │   ├── products.js      # 商品API
│   │   ├── cart.js          # カートAPI
│   │   ├── user.js          # ユーザーAPI
│   │   └── orders.js        # 注文API
│   └── database/            # データベース
│       ├── db.js            # DB接続・初期化
│       ├── init.js          # 初期データ投入
│       └── cafe_shop.db     # SQLiteファイル
├── package.json             # プロジェクト設定
└── README.md               # このファイル
```

## 🎯 Demo体験フロー

### 1. 新規ユーザー登録
1. 右上「ログイン」→「新規登録」をクリック
2. 必要情報を入力（生年月日→年齢自動計算）
3. 登録完了後、自動ログイン

### 2. 商品カルーセル操作
1. トップページで左右矢印をクリック
2. 8商品を3ページに分けて表示
3. 各商品の「カートに追加」をテスト

### 3. ショッピング体験
1. カート内容確認・数量変更
2. 注文確定（配送費なし）
3. マイページで注文履歴確認

## 🔧 開発用コマンド

```bash
# 開発サーバー起動（自動再起動）
npm run dev

# 本番用サーバー起動
npm start

# データベース初期化（必要時のみ）
npm run db:init
```

## 🎨 デザインシステム

Apple風ミニマルデザインを採用

### カラーパレット
```css
--background: #faeee7;  /* 背景色 */
--main: #fffffe;        /* メイン背景 */
--headline: #33272a;    /* 見出し */
--paragraph: #594a4e;   /* 本文 */
--button: #ff8ba7;      /* ボタン */
--highlight: #ff8ba7;   /* ハイライト */
--secondary: #ffc6c7;   /* セカンダリ */
```

## 📊 データベース仕様

### 主要テーブル
- **products** - 商品情報（8種類の初期データ）
- **customers** - 顧客情報
- **orders** - 注文履歴
- **order_items** - 注文詳細

## 🔍 API エンドポイント

### 認証
- `POST /api/auth/register` - 新規登録
- `POST /api/auth/login` - ログイン
- `POST /api/auth/logout` - ログアウト

### 商品
- `GET /api/products` - 全商品取得
- `GET /api/products/featured` - おすすめ商品取得
- `GET /api/products/:id` - 商品詳細取得

### カート・注文
- `GET /api/cart` - カート内容取得
- `POST /api/cart/add` - カートに追加
- `POST /api/orders` - 注文確定

### ユーザー
- `GET /api/user/profile` - プロフィール取得
- `GET /api/user/orders` - 注文履歴取得

## 🛡️ セキュリティ機能

- パスワードハッシュ化（bcrypt）
- セッションベース認証
- CSRF対策
- 入力バリデーション

## 🌐 レスポンシブ対応

- **デスクトップ**: フル機能
- **タブレット**: 最適化レイアウト
- **スマートフォン**: モバイルファースト

## 🔧 トラブルシューティング

### ポート3000が使用中
```bash
lsof -i :3000
kill [プロセスID]
```

### 依存関係エラー
```bash
rm -rf node_modules package-lock.json
npm install
```

### データベースリセット
```bash
rm backend/database/cafe_shop.db
npm run dev  # 自動で再作成
```

## 📝 学習要素

- **MVC アーキテクチャ** - 分離設計
- **RESTful API** - 標準的なAPI設計
- **SPA開発** - Vue.js によるリアクティブUI
- **データベース設計** - 正規化・リレーション
- **認証システム** - セッション管理
- **レスポンシブデザイン** - モバイル対応

## 🚀 今後の拡張案

- オンライン決済システム統合
- 商品画像アップロード機能
- 管理者ダッシュボード
- リアルタイム通知システム
- PostgreSQL移行対応

## 📞 サポート

問題や質問がある場合は、以下のデバッグページを活用してください：
- **http://localhost:3000/debug.html** - API動作確認

---

**開発環境での動作確認済み**  
作成日: 2025年9月16日
