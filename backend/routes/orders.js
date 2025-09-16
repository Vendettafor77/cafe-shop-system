// 注文管理API
const express = require("express");
const router = express.Router();
const database = require("../database/db");

// 注文履歴取得
router.get("/history", (req, res) => {
  const userId = req.session?.user?.id;

  if (!userId) {
    return res.status(401).json({ error: "ログインが必要です" });
  }

  const db = database.getConnection();

  // 注文履歴と注文詳細を結合して取得
  const sql = `
    SELECT 
      o.order_id,
      o.total_amount,
      o.status,
      o.created_at,
      oi.product_id,
      oi.quantity,
      oi.price,
      p.name as product_name,
      p.category
    FROM orders o
    LEFT JOIN order_items oi ON o.order_id = oi.order_id
    LEFT JOIN products p ON oi.product_id = p.product_id
    WHERE o.customer_id = ?
    ORDER BY o.created_at DESC
  `;

  db.all(sql, [userId], (err, rows) => {
    if (err) {
      console.error("注文履歴取得エラー:", err);
      return res.status(500).json({ error: "サーバーエラー" });
    }

    // 注文データを整理
    const ordersMap = new Map();

    rows.forEach((row) => {
      const orderId = row.order_id;

      if (!ordersMap.has(orderId)) {
        ordersMap.set(orderId, {
          id: orderId,
          date: row.created_at.split(" ")[0], // 日付部分のみ
          total: row.total_amount,
          status: row.status,
          items: [],
        });
      }

      // 商品情報を追加（商品がある場合のみ）
      if (row.product_id) {
        ordersMap.get(orderId).items.push({
          id: row.product_id,
          name: row.product_name,
          price: row.price,
          quantity: row.quantity,
          category: row.category,
        });
      }
    });

    // Map を配列に変換
    const orders = Array.from(ordersMap.values());

    res.json(orders);
  });
});

// 新規注文作成
router.post("/create", (req, res) => {
  const userId = req.session?.user?.id;

  if (!userId) {
    return res.status(401).json({ error: "ログインが必要です" });
  }

  const { items, totalAmount } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({ error: "注文商品が指定されていません" });
  }

  const db = database.getConnection();

  // トランザクション開始
  db.serialize(() => {
    // 注文テーブルに挿入
    const orderSql = `
      INSERT INTO orders (customer_id, total_amount, status)
      VALUES (?, ?, 'pending')
    `;

    db.run(orderSql, [userId, totalAmount], function (err) {
      if (err) {
        console.error("注文作成エラー:", err);
        return res.status(500).json({ error: "注文作成に失敗しました" });
      }

      const orderId = this.lastID;

      // 注文詳細テーブルに挿入
      const itemSql = `
        INSERT INTO order_items (order_id, product_id, quantity, price)
        VALUES (?, ?, ?, ?)
      `;

      const stmt = db.prepare(itemSql);
      let completed = 0;
      let hasError = false;

      items.forEach((item) => {
        stmt.run([orderId, item.id, item.quantity, item.price], (err) => {
          if (err && !hasError) {
            hasError = true;
            console.error("注文詳細挿入エラー:", err);
            return res
              .status(500)
              .json({ error: "注文詳細の保存に失敗しました" });
          }

          completed++;
          if (completed === items.length && !hasError) {
            stmt.finalize();
            res.json({
              message: "注文が完了しました",
              orderId: orderId,
            });
          }
        });
      });
    });
  });
});

module.exports = router;
