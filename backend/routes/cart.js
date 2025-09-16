// カート・注文ルート - ショッピングカート・注文処理
const express = require("express");
const database = require("../database/db");
const { checkStock, updateStock } = require("./products");
const router = express.Router();

// 認証チェックミドルウェア
function requireAuth(req, res, next) {
  if (!req.session.user?.id) {
    return res.status(401).json({
      error: "ログインが必要です",
    });
  }
  next();
}

// 注文作成
router.post("/orders", requireAuth, (req, res) => {
  const { items, totalAmount } = req.body;
  const customerId = req.session.user.id;

  if (!items || items.length === 0) {
    return res.status(400).json({
      error: "カートが空です",
    });
  }

  const db = database.getConnection();

  // トランザクション開始（簡略版）
  db.serialize(() => {
    // 在庫チェック
    let stockCheckPromises = [];
    let hasStockError = false;

    // 各商品の在庫をチェック
    items.forEach((item) => {
      checkStock(item.id, item.quantity, (err, hasStock) => {
        if (err || !hasStock) {
          hasStockError = true;
          return res.status(400).json({
            error: `商品「${item.name}」の在庫が不足しています`,
          });
        }
      });
    });

    if (hasStockError) return;

    // 注文レコードの作成
    const orderSql = `
            INSERT INTO orders (customer_id, total_amount, status)
            VALUES (?, ?, 'confirmed')
        `;

    db.run(orderSql, [customerId, totalAmount], function (err) {
      if (err) {
        console.error("注文作成エラー:", err);
        return res.status(500).json({
          error: "注文処理中にエラーが発生しました",
        });
      }

      const orderId = this.lastID;

      // 注文詳細の作成と在庫更新
      const itemSql = `
                INSERT INTO order_items (order_id, product_id, quantity, price)
                VALUES (?, ?, ?, ?)
            `;

      let processedItems = 0;
      items.forEach((item) => {
        // 注文詳細を追加
        db.run(
          itemSql,
          [orderId, item.id, item.quantity, item.price],
          (err) => {
            if (err) {
              console.error("注文詳細作成エラー:", err);
              return res.status(500).json({
                error: "注文詳細処理中にエラーが発生しました",
              });
            }

            // 在庫を更新
            updateStock(item.id, item.quantity, (err) => {
              if (err) {
                console.error("在庫更新エラー:", err);
                return res.status(500).json({
                  error: "在庫更新中にエラーが発生しました",
                });
              }

              processedItems++;

              // 全アイテムの処理が完了した場合
              if (processedItems === items.length) {
                res.json({
                  message: "注文が確定されました",
                  orderId: orderId,
                  totalAmount: totalAmount,
                });
              }
            });
          }
        );
      });
    });
  });
});

// 注文履歴の取得
router.get("/orders", requireAuth, (req, res) => {
  const customerId = req.session.user.id;
  const db = database.getConnection();

  const sql = `
        SELECT 
            o.order_id,
            o.total_amount,
            o.status,
            o.created_at,
            GROUP_CONCAT(p.name || ' x' || oi.quantity) as items
        FROM orders o
        JOIN order_items oi ON o.order_id = oi.order_id
        JOIN products p ON oi.product_id = p.product_id
        WHERE o.customer_id = ?
        GROUP BY o.order_id
        ORDER BY o.created_at DESC
    `;

  db.all(sql, [customerId], (err, orders) => {
    if (err) {
      console.error("注文履歴取得エラー:", err);
      return res.status(500).json({
        error: "注文履歴の取得に失敗しました",
      });
    }

    res.json(orders);
  });
});

// 特定注文の詳細取得
router.get("/orders/:orderId", requireAuth, (req, res) => {
  const orderId = req.params.orderId;
  const customerId = req.session.user.id;
  const db = database.getConnection();

  // 注文基本情報を取得
  const orderSql = `
        SELECT * FROM orders 
        WHERE order_id = ? AND customer_id = ?
    `;

  db.get(orderSql, [orderId, customerId], (err, order) => {
    if (err) {
      console.error("注文詳細取得エラー:", err);
      return res.status(500).json({
        error: "注文詳細の取得に失敗しました",
      });
    }

    if (!order) {
      return res.status(404).json({
        error: "注文が見つかりません",
      });
    }

    // 注文アイテムを取得
    const itemsSql = `
            SELECT 
                oi.quantity,
                oi.price,
                p.name,
                p.description
            FROM order_items oi
            JOIN products p ON oi.product_id = p.product_id
            WHERE oi.order_id = ?
        `;

    db.all(itemsSql, [orderId], (err, items) => {
      if (err) {
        console.error("注文アイテム取得エラー:", err);
        return res.status(500).json({
          error: "注文アイテムの取得に失敗しました",
        });
      }

      res.json({
        order: order,
        items: items,
      });
    });
  });
});

// 誕生日特典チェック
router.get("/birthday-special", requireAuth, (req, res) => {
  const customerId = req.session.user.id;
  const db = database.getConnection();

  const sql = "SELECT birthday FROM customers WHERE customer_id = ?";

  db.get(sql, [customerId], (err, customer) => {
    if (err) {
      console.error("誕生日特典チェックエラー:", err);
      return res.status(500).json({
        error: "特典チェックに失敗しました",
      });
    }

    if (!customer || !customer.birthday) {
      return res.json({ hasSpecial: false });
    }

    const today = new Date();
    const birthday = new Date(customer.birthday);
    const isBirthdayMonth = today.getMonth() === birthday.getMonth();

    res.json({
      hasSpecial: isBirthdayMonth,
      discount: isBirthdayMonth ? 0.1 : 0, // 10%割引
      message: isBirthdayMonth
        ? "お誕生月おめでとうございます！全商品10%オフです！"
        : null,
    });
  });
});

// カート内商品の在庫確認
router.post("/check-stock", (req, res) => {
  const { items } = req.body;

  if (!items || items.length === 0) {
    return res.status(400).json({
      error: "チェックする商品がありません",
    });
  }

  let stockResults = [];
  let processedItems = 0;

  items.forEach((item) => {
    checkStock(item.id, item.quantity, (err, hasStock, availableStock) => {
      if (err) {
        console.error("在庫チェックエラー:", err);
        return res.status(500).json({
          error: "在庫チェックに失敗しました",
        });
      }

      stockResults.push({
        productId: item.id,
        requestedQuantity: item.quantity,
        hasStock: hasStock,
        availableStock: availableStock,
      });

      processedItems++;

      if (processedItems === items.length) {
        res.json({ stockResults: stockResults });
      }
    });
  });
});

module.exports = router;
