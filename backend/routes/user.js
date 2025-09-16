// ユーザー情報管理API
const express = require("express");
const router = express.Router();
const database = require("../database/db");

// ユーザー情報取得
router.get("/profile", (req, res) => {
  // セッションからユーザーIDを取得（実際のアプリではセッション管理が必要）
  const userId = req.session?.user?.id;

  if (!userId) {
    return res.status(401).json({ error: "ログインが必要です" });
  }

  const db = database.getConnection();
  const sql = `
    SELECT customer_id, username, name, email, birthday, gender, age, created_at
    FROM customers 
    WHERE customer_id = ?
  `;

  db.get(sql, [userId], (err, row) => {
    if (err) {
      console.error("ユーザー情報取得エラー:", err);
      return res.status(500).json({ error: "サーバーエラー" });
    }

    if (!row) {
      return res.status(404).json({ error: "ユーザーが見つかりません" });
    }

    // パスワードなどの機密情報を除外してレスポンス
    const userInfo = {
      id: row.customer_id,
      username: row.username,
      name: row.name,
      email: row.email,
      birthdate: row.birthday,
      gender: row.gender,
      age: row.age,
      memberSince: row.created_at,
    };

    res.json(userInfo);
  });
});

// ユーザー情報更新
router.put("/profile", (req, res) => {
  const userId = req.session?.user?.id;

  if (!userId) {
    return res.status(401).json({ error: "ログインが必要です" });
  }

  const { name, email, birthday, gender } = req.body;

  // 年齢を生年月日から計算
  const calculateAge = (birthdate) => {
    const today = new Date();
    const birth = new Date(birthdate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();

    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birth.getDate())
    ) {
      age--;
    }

    return age;
  };

  const age = calculateAge(birthday);
  const db = database.getConnection();

  const sql = `
    UPDATE customers 
    SET name = ?, email = ?, birthday = ?, gender = ?, age = ?
    WHERE customer_id = ?
  `;

  db.run(sql, [name, email, birthday, gender, age, userId], function (err) {
    if (err) {
      console.error("ユーザー情報更新エラー:", err);
      return res.status(500).json({ error: "更新に失敗しました" });
    }

    res.json({ message: "ユーザー情報が更新されました" });
  });
});

module.exports = router;
