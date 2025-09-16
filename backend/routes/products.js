// 商品ルート - 商品一覧・詳細表示処理
const express = require("express");
const database = require("../database/db");
const router = express.Router();

// 全商品一覧の取得
router.get("/", (req, res) => {
  const db = database.getConnection();
  const sql = "SELECT * FROM products WHERE stock > 0 ORDER BY created_at DESC";

  db.all(sql, [], (err, products) => {
    if (err) {
      console.error("商品一覧取得エラー:", err);
      return res.status(500).json({
        error: "商品データの取得に失敗しました",
      });
    }

    res.json(products);
  });
});

// 人気商品の取得（全商品表示）
router.get("/featured", (req, res) => {
  const db = database.getConnection();
  const sql = "SELECT * FROM products WHERE stock > 0 ORDER BY product_id ASC";

  db.all(sql, [], (err, products) => {
    if (err) {
      console.error("人気商品取得エラー:", err);
      return res.status(500).json({
        error: "人気商品データの取得に失敗しました",
      });
    }

    res.json(products);
  });
});

// 特定商品の詳細取得
router.get("/:id", (req, res) => {
  const productId = req.params.id;
  const db = database.getConnection();
  const sql = "SELECT * FROM products WHERE product_id = ?";

  db.get(sql, [productId], (err, product) => {
    if (err) {
      console.error("商品詳細取得エラー:", err);
      return res.status(500).json({
        error: "商品詳細データの取得に失敗しました",
      });
    }

    if (!product) {
      return res.status(404).json({
        error: "商品が見つかりません",
      });
    }

    res.json(product);
  });
});

// カテゴリ別商品一覧の取得
router.get("/category/:category", (req, res) => {
  const category = req.params.category;
  const db = database.getConnection();
  const sql =
    "SELECT * FROM products WHERE category = ? AND stock > 0 ORDER BY name";

  db.all(sql, [category], (err, products) => {
    if (err) {
      console.error("カテゴリ別商品取得エラー:", err);
      return res.status(500).json({
        error: "カテゴリ商品データの取得に失敗しました",
      });
    }

    res.json(products);
  });
});

// 商品検索
router.get("/search/:keyword", (req, res) => {
  const keyword = req.params.keyword;
  const db = database.getConnection();
  const sql = `
        SELECT * FROM products 
        WHERE (name LIKE ? OR description LIKE ?) 
        AND stock > 0 
        ORDER BY name
    `;

  const searchTerm = `%${keyword}%`;

  db.all(sql, [searchTerm, searchTerm], (err, products) => {
    if (err) {
      console.error("商品検索エラー:", err);
      return res.status(500).json({
        error: "商品検索に失敗しました",
      });
    }

    res.json(products);
  });
});

// 全カテゴリの取得
router.get("/meta/categories", (req, res) => {
  const db = database.getConnection();
  const sql = "SELECT DISTINCT category FROM products ORDER BY category";

  db.all(sql, [], (err, categories) => {
    if (err) {
      console.error("カテゴリ一覧取得エラー:", err);
      return res.status(500).json({
        error: "カテゴリデータの取得に失敗しました",
      });
    }

    // カテゴリ名のみの配列として返す
    const categoryNames = categories.map((cat) => cat.category);
    res.json(categoryNames);
  });
});

// 在庫チェック（内部用）
function checkStock(productId, quantity, callback) {
  const db = database.getConnection();
  const sql = "SELECT stock FROM products WHERE product_id = ?";

  db.get(sql, [productId], (err, product) => {
    if (err) {
      return callback(err, false);
    }

    if (!product) {
      return callback(new Error("商品が見つかりません"), false);
    }

    const hasStock = product.stock >= quantity;
    callback(null, hasStock, product.stock);
  });
}

// 在庫更新（内部用）
function updateStock(productId, quantity, callback) {
  const db = database.getConnection();
  const sql = "UPDATE products SET stock = stock - ? WHERE product_id = ?";

  db.run(sql, [quantity, productId], function (err) {
    if (err) {
      return callback(err);
    }

    callback(null, this.changes);
  });
}

module.exports = router;
module.exports.checkStock = checkStock;
module.exports.updateStock = updateStock;
