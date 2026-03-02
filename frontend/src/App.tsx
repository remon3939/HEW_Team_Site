import React from "react";
import "./App.css";
import Header from "./components/Header";
import ProductList from "./components/ProductList";
import ProductForm from "./components/ProductForm";
import ProductDetail from "./components/ProductDetail";
import OrderPage from "./components/OrderPage";
import { Product } from "./services/api";
import ProfilePage from "./components/ProfilePage";
import SellerProfilePage from "./components/SellerProfilePage"; // ★追加
import ContactPage from "./components/ContactPage";

// === 追加：通知/取引ページ ===
import NotificationsPage from "./components/NotificationsPage";
import OrderDecisionPage from "./components/OrderDecisionPage";

import {
  Routes,
  Route,
  useNavigate,
  useLocation,
  Navigate,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

function AppInner() {
  const { user, loading } = useAuth();
  const currentUserStudentId = user?.studentId || null;

  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [showProductForm, setShowProductForm] = React.useState(false);
  const [selectedProductId, setSelectedProductId] = React.useState<
    number | string | null
  >(null);

  // === OrderPage はモーダルで使う ===
  const [orderProduct, setOrderProduct] = React.useState<Product | null>(null);

  const [previousProductId, setPreviousProductId] = React.useState<
    number | string | null
  >(null);
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [searchQuery, setSearchQuery] = React.useState("");

  // ====== URLの ?productId= を操作する共通関数 ======
  const setProductIdInUrl = React.useCallback(
    (productId: number | string | null, replace = false) => {
      const params = new URLSearchParams(location.search);

      if (productId === null || productId === undefined || productId === "") {
        params.delete("productId");
      } else {
        params.set("productId", String(productId));
      }

      const qs = params.toString();
      const nextUrl = qs ? `${location.pathname}?${qs}` : location.pathname;

      navigate(nextUrl, { replace });
    },
    [location.pathname, location.search, navigate]
  );

  // URL → state 同期（戻る/リロード/直リンク対応）
  React.useEffect(() => {
    const params = new URLSearchParams(location.search);
    const pid = params.get("productId");

    if (!pid) {
      setSelectedProductId(null);
      return;
    }

    const asNum = Number(pid);
    setSelectedProductId(Number.isNaN(asNum) ? pid : asNum);
  }, [location.search]);

  const handleMenuClick = () => setSidebarOpen(!sidebarOpen);
  const handleCloseSidebar = () => setSidebarOpen(false);

  const handleListingClick = () => {
    if (!currentUserStudentId) {
      alert("ログインが必要です");
      navigate("/login");
      return;
    }
    setShowProductForm(true);
  };

  const handleCloseForm = () => {
    setShowProductForm(false);
    setRefreshKey((prev) => prev + 1);
  };

  const handleProductClick = (productId: number | string) => {
    setProductIdInUrl(productId);
  };

  const handleCloseProductDetail = () => {
    setProductIdInUrl(null);
  };

  const handleProductDelete = (_deletedProductId: number | string) => {
    setProductIdInUrl(null, true);
    setRefreshKey((prev) => prev + 1);
  };

  // === 購入ボタン：OrderPageモーダルを開く ===
  const handlePurchase = (product: Product) => {
    if (!currentUserStudentId) {
      alert("ログインが必要です");
      navigate("/login");
      return;
    }

    if (
      (product as any)?.owner_studentId &&
      (product as any).owner_studentId === currentUserStudentId
    ) {
      return;
    }

    setPreviousProductId(selectedProductId);
    setOrderProduct(product);

    // 注文画面へ行くときは詳細を閉じる
    setProductIdInUrl(null, true);
  };

  const handleCloseOrderPage = () => setOrderProduct(null);

  const handleBackFromOrder = () => {
    setOrderProduct(null);
    if (previousProductId) {
      setProductIdInUrl(previousProductId);
      setPreviousProductId(null);
    }
  };

  const handleSearchChange = (query: string) => setSearchQuery(query);

  const handleLogoClick = () => {
    setSearchQuery("");
    setRefreshKey((prev) => prev + 1);

    const searchInput = document.getElementById(
      "search-input"
    ) as HTMLInputElement;
    if (searchInput) searchInput.value = "";

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const logoPath = "/Hew_Logo_longver.PNG";

  return (
    <div className="App">
      <Header
        onSearchChange={handleSearchChange}
        logoPath={logoPath}
        onLogoClick={handleLogoClick}
        onSellClick={handleListingClick}
      />

      <Routes>
        <Route
          path="/goods"
          element={
            <ProductList
              key={`goods-${refreshKey}`}
              searchQuery={searchQuery}
              onProductClick={handleProductClick}
              category="goods"
            />
          }
        />
        <Route
          path="/code"
          element={
            <ProductList
              key={`code-${refreshKey}`}
              searchQuery={searchQuery}
              onProductClick={handleProductClick}
              category="code"
            />
          }
        />

        <Route
          path="/favorites"
          element={
            <ProductList
              key={`favorites-${refreshKey}`}
              searchQuery={searchQuery}
              onProductClick={handleProductClick}
              favoritesOnly={true}
            />
          }
        />

        <Route path="/" element={<Navigate to="/goods" replace />} />

        <Route
          path="/profile"
          element={
            loading ? (
              <div style={{ padding: 16 }}>確認中…</div>
            ) : currentUserStudentId ? (
              <ProfilePage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* 通知ページ */}
        <Route
          path="/notifications"
          element={
            loading ? (
              <div style={{ padding: 16 }}>確認中…</div>
            ) : currentUserStudentId ? (
              <NotificationsPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* 出品者が承認/拒否するページ */}
        <Route
          path="/orders/:orderId/decision"
          element={
            loading ? (
              <div style={{ padding: 16 }}>確認中…</div>
            ) : currentUserStudentId ? (
              <OrderDecisionPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* 出品者プロフィール */}
        <Route
          path="/seller/:studentId"
          element={
            loading ? (
              <div style={{ padding: 16 }}>確認中…</div>
            ) : (
              <SellerProfilePage />
            ) // ★変更：ここはログイン必須にしない（商品一覧から飛べるようにする）
          }
        />

        {/* お問い合わせ（ログイン必須） */}
        <Route
          path="/contact"
          element={
            loading ? (
              <div style={{ padding: 16 }}>確認中…</div>
            ) : currentUserStudentId ? (
              <ContactPage />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />
      </Routes>

      {showProductForm && <ProductForm onClose={handleCloseForm} />}

      {selectedProductId && (
        <ProductDetail
          productId={selectedProductId}
          onClose={handleCloseProductDetail}
          onPurchase={handlePurchase}
          onDelete={handleProductDelete}
          currentUserStudentId={currentUserStudentId}
        />
      )}

      {/* OrderPage（モーダル） */}
      {orderProduct && (
        <OrderPage
          product={orderProduct}
          onClose={handleCloseOrderPage}
          onBack={handleBackFromOrder}
        />
      )}
    </div>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppInner />
    </AuthProvider>
  );
}

export default App;
