// メインサーバーファイル - カフェショップシステム
const express = require("express");
const session = require("express-session");
const bodyParser = require("body-parser");
const path = require("path");

// ルートファイルのインポート
const authRoutes = require("./routes/auth");
const productRoutes = require("./routes/products");
const cartRoutes = require("./routes/cart");
const userRoutes = require("./routes/user");
const orderRoutes = require("./routes/orders");

// Expressアプリケーションの作成
const app = express();
const PORT = process.env.PORT || 3000;

// ミドルウェアの設定
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// セッション設定
app.use(
  session({
    secret: "cafe-shop-secret-key",
    resave: false,
    saveUninitialized: false,
    cookie: {
      secure: false, // HTTPS環境ではtrueに設定
      maxAge: 24 * 60 * 60 * 1000, // 24時間
    },
  })
);

// 静的ファイルの提供
app.use(express.static(path.join(__dirname, "../frontend")));

// APIルートの設定
app.use("/api/auth", authRoutes);
app.use("/api/products", productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/user", userRoutes);
app.use("/api/orders", orderRoutes);

// ルートページ - Apple風デザインのindex.htmlを提供
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../frontend/index.html"));
});

// 404エラーハンドリング
app.use((req, res) => {
  res.status(404).json({ error: "ページが見つかりません" });
});

// エラーハンドリング
app.use((err, req, res, next) => {
  console.error("サーバーエラー:", err.stack);
  res.status(500).json({ error: "サーバー内部エラーが発生しました" });
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`カフェショップサーバーが起動しました: http://localhost:${PORT}`);
});

module.exports = app;
