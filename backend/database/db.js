// データベース接続設定 - SQLite/PostgreSQL対応
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

// データベース接続の作成
class Database {
  constructor() {
    // 開発環境ではSQLite、本番環境ではPostgreSQLを使用
    if (process.env.NODE_ENV === "production" && process.env.DATABASE_URL) {
      // 本番環境用PostgreSQL設定（後で追加）
      console.log("PostgreSQLデータベースに接続中...");
      // TODO: PostgreSQL接続の実装
    } else {
      // 開発環境用SQLite設定
      const dbPath = path.join(__dirname, "cafe_shop.db");
      this.db = new sqlite3.Database(dbPath, (err) => {
        if (err) {
          console.error("データベース接続エラー:", err.message);
        } else {
          console.log("SQLiteデータベースに接続しました");
          this.initializeTables();
        }
      });
    }
  }

  // テーブルの初期化
  initializeTables() {
    // 顧客テーブルの作成
    this.db.run(`
            CREATE TABLE IF NOT EXISTS customers (
                customer_id INTEGER PRIMARY KEY AUTOINCREMENT,
                username VARCHAR(50) UNIQUE NOT NULL,
                password VARCHAR(255) NOT NULL,
                name VARCHAR(100) NOT NULL,
                email VARCHAR(100) NOT NULL,
                birthday DATE,
                gender VARCHAR(10),
                age INTEGER,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // 商品テーブルの作成
    this.db.run(`
            CREATE TABLE IF NOT EXISTS products (
                product_id INTEGER PRIMARY KEY AUTOINCREMENT,
                name VARCHAR(100) NOT NULL,
                description TEXT,
                price DECIMAL(10,2) NOT NULL,
                image_url VARCHAR(255),
                category VARCHAR(50),
                stock INTEGER DEFAULT 0,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `);

    // 注文テーブルの作成
    this.db.run(`
            CREATE TABLE IF NOT EXISTS orders (
                order_id INTEGER PRIMARY KEY AUTOINCREMENT,
                customer_id INTEGER,
                total_amount DECIMAL(10,2) NOT NULL,
                status VARCHAR(20) DEFAULT 'pending',
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (customer_id) REFERENCES customers (customer_id)
            )
        `);

    // 注文詳細テーブルの作成
    this.db.run(`
            CREATE TABLE IF NOT EXISTS order_items (
                item_id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_id INTEGER,
                product_id INTEGER,
                quantity INTEGER NOT NULL,
                price DECIMAL(10,2) NOT NULL,
                FOREIGN KEY (order_id) REFERENCES orders (order_id),
                FOREIGN KEY (product_id) REFERENCES products (product_id)
            )
        `);

    console.log("データベーステーブルが初期化されました");

    // 初期データの投入（少し遅らせて実行）
    setTimeout(() => {
      this.insertInitialData();
    }, 100);
  }

  // 初期データの投入
  insertInitialData() {
    // 商品データの投入
    const products = [
      [
        "ブレンドコーヒー",
        "香り豊かなブレンドコーヒー",
        450,
        "/images/coffee1.jpg",
        "ドリンク",
        50,
      ],
      [
        "カプチーノ",
        "ふわふわミルクのカプチーノ",
        520,
        "/images/coffee2.jpg",
        "ドリンク",
        30,
      ],
      [
        "エスプレッソ",
        "濃厚なエスプレッソ",
        380,
        "/images/coffee3.jpg",
        "ドリンク",
        40,
      ],
      [
        "アメリカーノ",
        "すっきりとしたアメリカーノ",
        420,
        "/images/coffee4.jpg",
        "ドリンク",
        35,
      ],
      [
        "チーズケーキ",
        "濃厚なチーズケーキ",
        480,
        "/images/cake1.jpg",
        "デザート",
        20,
      ],
      [
        "チョコレートケーキ",
        "リッチなチョコレートケーキ",
        520,
        "/images/cake2.jpg",
        "デザート",
        15,
      ],
      [
        "クロワッサン",
        "バターが香るクロワッサン",
        280,
        "/images/bread1.jpg",
        "パン",
        25,
      ],
      [
        "サンドイッチ",
        "ハムとレタスのサンドイッチ",
        380,
        "/images/sandwich1.jpg",
        "軽食",
        20,
      ],
    ];

    // 既存の商品があるかチェック
    this.db.get("SELECT COUNT(*) as count FROM products", (err, row) => {
      if (err) {
        console.error("商品カウントエラー:", err);
        return;
      }

      // 商品がない場合のみ初期データを投入
      if (row.count === 0) {
        const stmt = this.db.prepare(`
                    INSERT INTO products (name, description, price, image_url, category, stock)
                    VALUES (?, ?, ?, ?, ?, ?)
                `);

        products.forEach((product) => {
          stmt.run(product);
        });

        stmt.finalize();
        console.log("初期商品データが投入されました");
      } else {
        console.log(`既存商品データ ${row.count} 件を確認しました`);
      }
    });
  }

  // データベース接続の取得
  getConnection() {
    return this.db;
  }

  // データベース接続を閉じる
  close() {
    if (this.db) {
      this.db.close((err) => {
        if (err) {
          console.error("データベース接続終了エラー:", err.message);
        } else {
          console.log("データベース接続が終了しました");
        }
      });
    }
  }
}

// シングルトンインスタンスの作成
const database = new Database();

module.exports = database;
