// メインJavaScriptファイル - カフェショップシステム

// グローバル変数
let cart = []; // ショッピングカート
let currentUser = null; // ログイン中のユーザー

// ページ読み込み時の初期化
document.addEventListener("DOMContentLoaded", function () {
  // ローカルストレージからカート情報を読み込み
  loadCartFromStorage();

  // ユーザー認証状態を確認
  checkAuthStatus();

  // ページに応じた初期化処理
  initializePage();
});

// ページ別初期化
function initializePage() {
  const path = window.location.pathname;
  const page = path.split("/").pop();

  switch (page) {
    case "index.html":
    case "":
      loadFeaturedProducts();
      break;
    case "products.html":
      loadAllProducts();
      break;
    case "cart.html":
      displayCart();
      break;
    case "profile.html":
      loadUserProfile();
      break;
  }
}

// 認証関連関数
function showLogin() {
  document.getElementById("login-form").classList.remove("hidden");
  document.getElementById("register-form").classList.add("hidden");
  document.querySelector(".tab-button").classList.add("active");
  document.querySelectorAll(".tab-button")[1].classList.remove("active");
}

function showRegister() {
  document.getElementById("login-form").classList.add("hidden");
  document.getElementById("register-form").classList.remove("hidden");
  document.querySelector(".tab-button").classList.remove("active");
  document.querySelectorAll(".tab-button")[1].classList.add("active");
}

function checkAuthStatus() {
  const user = localStorage.getItem("currentUser");
  if (user) {
    currentUser = JSON.parse(user);
    updateNavigationForLoggedInUser();
  }
}

function updateNavigationForLoggedInUser() {
  // ナビゲーションメニューの更新
  const authLink = document.querySelector('a[href="auth.html"]');
  if (authLink) {
    authLink.textContent = "マイページ";
    authLink.href = "profile.html";
  }
}

// 商品関連関数
function loadFeaturedProducts() {
  // 人気商品を読み込んで表示
  fetch("/api/products/featured")
    .then((response) => response.json())
    .then((products) => {
      displayProducts(products, "#featured-products-grid");
    })
    .catch((error) => {
      console.error("人気商品の読み込みエラー:", error);
      // デモ用のダミーデータ
      const dummyProducts = [
        {
          id: 1,
          name: "ブレンドコーヒー",
          description: "香り豊かなブレンドコーヒー",
          price: 450,
          image_url: "/images/coffee1.jpg",
        },
        {
          id: 2,
          name: "カプチーノ",
          description: "ふわふわミルクのカプチーノ",
          price: 520,
          image_url: "/images/coffee2.jpg",
        },
        {
          id: 3,
          name: "チーズケーキ",
          description: "濃厚なチーズケーキ",
          price: 380,
          image_url: "/images/cake1.jpg",
        },
      ];
      displayProducts(dummyProducts, "#featured-products-grid");
    });
}

function loadAllProducts() {
  // 全商品を読み込んで表示
  fetch("/api/products")
    .then((response) => response.json())
    .then((products) => {
      displayProducts(products, "#products-container");
    })
    .catch((error) => {
      console.error("商品の読み込みエラー:", error);
      // デモ用のダミーデータを表示
      displayDemoProducts();
    });
}

function displayProducts(products, container) {
  const productContainer = document.querySelector(container);
  if (!productContainer) return;

  productContainer.innerHTML = "";

  products.forEach((product) => {
    const productCard = createProductCard(product);
    productContainer.appendChild(productCard);
  });
}

function createProductCard(product) {
  const card = document.createElement("div");
  card.className = "product-card";

  card.innerHTML = `
        <div class="product-image" style="background-image: url('${
          product.image_url
        }'); background-size: cover; background-position: center;"></div>
        <div class="product-content">
            <h3 class="product-title">${product.name}</h3>
            <p class="product-description">${product.description || ""}</p>
            <p class="product-price">¥${product.price}</p>
            <button class="btn-primary" onclick="addToCart(${product.id}, '${
    product.name
  }', ${product.price})">
                カートに追加
            </button>
        </div>
    `;

  return card;
}

// ショッピングカート関連関数
function addToCart(productId, productName, productPrice) {
  const existingItem = cart.find((item) => item.id === productId);

  if (existingItem) {
    existingItem.quantity += 1;
  } else {
    cart.push({
      id: productId,
      name: productName,
      price: productPrice,
      quantity: 1,
    });
  }

  saveCartToStorage();
  alert(`${productName}をカートに追加しました！`);
}

function removeFromCart(productId) {
  cart = cart.filter((item) => item.id !== productId);
  saveCartToStorage();
  displayCart();
}

function updateQuantity(productId, newQuantity) {
  const item = cart.find((item) => item.id === productId);
  if (item) {
    if (newQuantity <= 0) {
      removeFromCart(productId);
    } else {
      item.quantity = newQuantity;
      saveCartToStorage();
      displayCart();
    }
  }
}

function displayCart() {
  const cartContainer = document.getElementById("cart-items");
  const totalPriceElement = document.getElementById("total-price");

  if (!cartContainer) return;

  cartContainer.innerHTML = "";
  let totalPrice = 0;

  if (cart.length === 0) {
    cartContainer.innerHTML = "<p>カートは空です。</p>";
  } else {
    cart.forEach((item) => {
      const cartItem = document.createElement("div");
      cartItem.className = "cart-item";
      cartItem.innerHTML = `
                <div>
                    <h3>${item.name}</h3>
                    <p>¥${item.price} × ${item.quantity}</p>
                </div>
                <div>
                    <button onclick="updateQuantity(${item.id}, ${
        item.quantity - 1
      })">-</button>
                    <span>${item.quantity}</span>
                    <button onclick="updateQuantity(${item.id}, ${
        item.quantity + 1
      })">+</button>
                    <button onclick="removeFromCart(${item.id})">削除</button>
                </div>
            `;
      cartContainer.appendChild(cartItem);
      totalPrice += item.price * item.quantity;
    });
  }

  if (totalPriceElement) {
    totalPriceElement.textContent = totalPrice;
  }
}

function checkout() {
  if (cart.length === 0) {
    alert("カートが空です。");
    return;
  }

  if (!currentUser) {
    alert("注文するにはログインが必要です。");
    window.location.href = "auth.html";
    return;
  }

  // 注文処理
  const orderData = {
    items: cart,
    totalAmount: cart.reduce(
      (total, item) => total + item.price * item.quantity,
      0
    ),
  };

  fetch("/api/orders", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(orderData),
  })
    .then((response) => response.json())
    .then((result) => {
      alert("注文が確定されました！");
      cart = [];
      saveCartToStorage();
      displayCart();
    })
    .catch((error) => {
      console.error("注文エラー:", error);
      alert("注文処理中にエラーが発生しました。");
    });
}

// ストレージ関連関数
function saveCartToStorage() {
  localStorage.setItem("cart", JSON.stringify(cart));
}

function loadCartFromStorage() {
  const savedCart = localStorage.getItem("cart");
  if (savedCart) {
    cart = JSON.parse(savedCart);
  }
}

// 検索機能
function searchProducts() {
  const searchTerm = document
    .getElementById("search-input")
    .value.toLowerCase();
  const productCards = document.querySelectorAll(".product-card");

  productCards.forEach((card) => {
    const productName = card
      .querySelector(".product-title")
      .textContent.toLowerCase();
    if (productName.includes(searchTerm)) {
      card.style.display = "block";
    } else {
      card.style.display = "none";
    }
  });
}

// プロフィール関連
function loadUserProfile() {
  if (!currentUser) {
    window.location.href = "auth.html";
    return;
  }

  // ユーザー情報を表示
  const customerInfo = document.getElementById("customer-info");
  if (customerInfo) {
    customerInfo.innerHTML = `
            <p><strong>お名前:</strong> ${currentUser.name}</p>
            <p><strong>ユーザー名:</strong> ${currentUser.username}</p>
            <p><strong>メールアドレス:</strong> ${currentUser.email}</p>
            <p><strong>誕生日:</strong> ${currentUser.birthday}</p>
        `;
  }

  // 誕生日特典をチェック
  checkBirthdaySpecial();

  // 注文履歴を読み込み
  loadOrderHistory();
}

function checkBirthdaySpecial() {
  if (!currentUser || !currentUser.birthday) return;

  const today = new Date();
  const birthday = new Date(currentUser.birthday);
  const isBirthdayMonth = today.getMonth() === birthday.getMonth();

  const birthdaySpecial = document.getElementById("birthday-special");
  if (birthdaySpecial && isBirthdayMonth) {
    birthdaySpecial.innerHTML = `
            <h3>🎉 お誕生日おめでとうございます！</h3>
            <p>今月は特別に全商品10%オフでご利用いただけます！</p>
        `;
    birthdaySpecial.style.display = "block";
  }
}

function loadOrderHistory() {
  // 注文履歴を読み込み（デモ版では簡略化）
  const orderList = document.getElementById("order-list");
  if (orderList) {
    orderList.innerHTML = "<p>注文履歴はまだありません。</p>";
  }
}

function logout() {
  currentUser = null;
  localStorage.removeItem("currentUser");
  window.location.href = "index.html";
}

// デモ用商品データ表示
function displayDemoProducts() {
  const demoProducts = [
    {
      id: 1,
      name: "ブレンドコーヒー",
      price: 450,
      description: "香り豊かなブレンドコーヒー",
    },
    {
      id: 2,
      name: "カプチーノ",
      price: 520,
      description: "ふわふわミルクのカプチーノ",
    },
    {
      id: 3,
      name: "エスプレッソ",
      price: 380,
      description: "濃厚なエスプレッソ",
    },
    {
      id: 4,
      name: "アメリカーノ",
      price: 420,
      description: "すっきりとしたアメリカーノ",
    },
    {
      id: 5,
      name: "チーズケーキ",
      price: 480,
      description: "濃厚なチーズケーキ",
    },
    {
      id: 6,
      name: "チョコレートケーキ",
      price: 520,
      description: "リッチなチョコレートケーキ",
    },
  ];

  displayProducts(demoProducts, "#products-container");
}
