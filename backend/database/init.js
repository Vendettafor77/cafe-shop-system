// データベース初期化スクリプト
const database = require("./db");

console.log("データベース初期化を開始します...");

// データベースが既に初期化されているので、ここでは追加処理のみ
const db = database.getConnection();

// 管理者アカウントの作成（オプション）
const adminData = {
  username: "admin",
  password: "admin123", // 実際の運用では強いパスワードを使用
  name: "管理者",
  email: "admin@cafeshop.com",
  birthday: "1990-01-01",
  gender: "その他",
  age: 30,
};

// 管理者アカウントが存在するかチェック
db.get(
  "SELECT * FROM customers WHERE username = ?",
  [adminData.username],
  (err, row) => {
    if (err) {
      console.error("管理者チェックエラー:", err);
      return;
    }

    if (!row) {
      const bcrypt = require("bcrypt");
      bcrypt.hash(adminData.password, 10, (err, hashedPassword) => {
        if (err) {
          console.error("パスワードハッシュ化エラー:", err);
          return;
        }

        const sql = `
                INSERT INTO customers (username, password, name, email, birthday, gender, age)
                VALUES (?, ?, ?, ?, ?, ?, ?)
            `;

        db.run(
          sql,
          [
            adminData.username,
            hashedPassword,
            adminData.name,
            adminData.email,
            adminData.birthday,
            adminData.gender,
            adminData.age,
          ],
          (err) => {
            if (err) {
              console.error("管理者アカウント作成エラー:", err);
            } else {
              console.log("管理者アカウントが作成されました");
              console.log("ユーザー名: admin");
              console.log("パスワード: admin123");
            }
          }
        );
      });
    } else {
      console.log("管理者アカウントは既に存在します");
    }
  }
);

console.log("データベース初期化が完了しました");

// プロセスを5秒後に終了
setTimeout(() => {
  database.close();
  process.exit(0);
}, 5000);
