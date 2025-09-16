// 認証ルート - ログイン・新規登録処理
const express = require("express");
const bcrypt = require("bcrypt");
const database = require("../database/db");
const router = express.Router();

// 新規登録
router.post("/register", async (req, res) => {
  try {
    const { username, password, name, email, birthday, gender, age } = req.body;

    // 入力データの検証
    if (!username || !password || !name || !email) {
      return res.status(400).json({
        error: "必須項目が入力されていません",
      });
    }

    // パスワードのハッシュ化（簡略版 - 本番環境では強化する）
    const hashedPassword = await bcrypt.hash(password, 10);

    // データベースに顧客情報を登録
    const db = database.getConnection();
    const sql = `
            INSERT INTO customers (username, password, name, email, birthday, gender, age)
            VALUES (?, ?, ?, ?, ?, ?, ?)
        `;

    db.run(
      sql,
      [username, hashedPassword, name, email, birthday, gender, age],
      function (err) {
        if (err) {
          if (err.message.includes("UNIQUE constraint failed")) {
            return res.status(400).json({
              error: "そのユーザー名は既に使用されています",
            });
          }
          console.error("新規登録エラー:", err);
          return res.status(500).json({
            error: "登録処理中にエラーが発生しました",
          });
        }

        // セッションに顧客情報を保存
        req.session.customerId = this.lastID;
        req.session.username = username;

        res.status(201).json({
          message: "登録が完了しました",
          customer: {
            id: this.lastID,
            username: username,
            name: name,
            email: email,
            birthday: birthday,
          },
        });
      }
    );
  } catch (error) {
    console.error("新規登録処理エラー:", error);
    res.status(500).json({
      error: "サーバーエラーが発生しました",
    });
  }
});

// ログイン
router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    // 入力データの検証
    if (!username || !password) {
      return res.status(400).json({
        error: "ユーザー名とパスワードを入力してください",
      });
    }

    // データベースから顧客情報を取得
    const db = database.getConnection();
    const sql = "SELECT * FROM customers WHERE username = ?";

    db.get(sql, [username], async (err, customer) => {
      if (err) {
        console.error("ログイン処理エラー:", err);
        return res.status(500).json({
          error: "サーバーエラーが発生しました",
        });
      }

      if (!customer) {
        return res.status(401).json({
          error: "ユーザー名またはパスワードが間違っています",
        });
      }

      // パスワードの検証
      const isValidPassword = await bcrypt.compare(password, customer.password);
      if (!isValidPassword) {
        return res.status(401).json({
          error: "ユーザー名またはパスワードが間違っています",
        });
      }

      // セッションに顧客情報を保存
      req.session.user = {
        id: customer.customer_id,
        username: customer.username,
        name: customer.name,
        email: customer.email,
      };

      res.json({
        message: "ログインしました",
        customer: {
          id: customer.customer_id,
          username: customer.username,
          name: customer.name,
          email: customer.email,
          birthday: customer.birthday,
          gender: customer.gender,
          age: customer.age,
        },
      });
    });
  } catch (error) {
    console.error("ログイン処理エラー:", error);
    res.status(500).json({
      error: "サーバーエラーが発生しました",
    });
  }
});

// ログアウト
router.post("/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      console.error("ログアウトエラー:", err);
      return res.status(500).json({
        error: "ログアウト処理中にエラーが発生しました",
      });
    }

    res.json({ message: "ログアウトしました" });
  });
});

// 現在のログイン状態を確認
router.get("/status", (req, res) => {
  if (req.session.customerId) {
    // データベースから最新の顧客情報を取得
    const db = database.getConnection();
    const sql =
      "SELECT customer_id, username, name, email, birthday FROM customers WHERE customer_id = ?";

    db.get(sql, [req.session.customerId], (err, customer) => {
      if (err) {
        console.error("認証状態確認エラー:", err);
        return res.status(500).json({
          error: "サーバーエラーが発生しました",
        });
      }

      if (!customer) {
        // セッション情報が無効な場合
        req.session.destroy();
        return res.json({ authenticated: false });
      }

      res.json({
        authenticated: true,
        customer: {
          id: customer.customer_id,
          username: customer.username,
          name: customer.name,
          email: customer.email,
          birthday: customer.birthday,
        },
      });
    });
  } else {
    res.json({ authenticated: false });
  }
});

// 認証が必要なルートのミドルウェア
function requireAuth(req, res, next) {
  if (!req.session.customerId) {
    return res.status(401).json({
      error: "ログインが必要です",
    });
  }
  next();
}

module.exports = router;
