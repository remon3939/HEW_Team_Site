import React from "react";
import "./App.css";
import Header from "./components/Header";
import NavigationBar from "./components/NavigationBar";
import Sidebar from "./components/Sidebar";
import ProductList from "./components/ProductList";
import ProductForm from "./components/ProductForm";
import ProductDetail from "./components/ProductDetail";
import OrderPage from "./components/OrderPage";
import { Product } from "./services/api";
import { Routes, Route, Navigate } from "react-router-dom";


function App() {
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const [showProductForm, setShowProductForm] = React.useState(false);
  const [selectedProductId, setSelectedProductId] = React.useState<
    number | string | null
  >(null);
  const [orderProduct, setOrderProduct] = React.useState<Product | null>(null);
  const [previousProductId, setPreviousProductId] = React.useState<
    number | string | null
  >(null);
  const [refreshKey, setRefreshKey] = React.useState(0);
  const [searchQuery, setSearchQuery] = React.useState("");

  const handleMenuClick = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const handleCloseSidebar = () => {
    setSidebarOpen(false);
  };

  const handleListingClick = () => {
    setShowProductForm(true);
  };

  const handleCloseForm = () => {
    setShowProductForm(false);
    setRefreshKey((prev) => prev + 1);
  };

  const handleProductClick = (productId: number | string) => {
    setSelectedProductId(productId);
  };

  const handleCloseProductDetail = () => {
    setSelectedProductId(null);
  };

  const handleProductDelete = (deletedProductId: number | string) => {
    // 商品を削除した後、商品一覧をリフレッシュ
    setSelectedProductId(null);
    setRefreshKey((prev) => prev + 1);
  };

  const handlePurchase = (product: Product) => {
    // 現在の商品IDを保存
    setPreviousProductId(selectedProductId);
    setOrderProduct(product);
    setSelectedProductId(null); // 商品詳細を閉じる
  };

  const handleCloseOrderPage = () => {
    setOrderProduct(null);
  };

  const handleBackFromOrder = () => {
    // 注文ページから戻る時、商品詳細を再度開く
    setOrderProduct(null);
    if (previousProductId) {
      setSelectedProductId(previousProductId);
      setPreviousProductId(null);
    }
  };

  const handleSearchChange = (query: string) => {
    setSearchQuery(query);
  };

  const handleLogoClick = () => {
    // ホームに戻る：検索クエリをクリア、商品一覧をリフレッシュ、ページトップにスクロール
    setSearchQuery("");
    setRefreshKey((prev) => prev + 1);
    // 検索バーの入力もクリア
    const searchInput = document.getElementById(
      "search-input"
    ) as HTMLInputElement;
    if (searchInput) {
      searchInput.value = "";
    }
    // ページトップにスクロール
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // ロゴ画像のパスを設定（publicフォルダ内の画像は / から始まるパスで指定）
  const logoPath = "/Hew_Logo_longver.PNG";

  return (
    <div className="App">
      <Header
        onSearchChange={handleSearchChange}
        logoPath={logoPath}
        onLogoClick={handleLogoClick}
        onSellClick={handleListingClick}
      />
      <NavigationBar
        onMenuClick={handleMenuClick}
        onListingClick={handleListingClick}
      />
      <Sidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />
      {/* <ProductList
        key={refreshKey}
        searchQuery={searchQuery}
        onProductClick={handleProductClick}
      /> */}

      <Routes>
        <Route
          path="/goods"
          element={
            <ProductList
              key={`goods-${refreshKey}`}
              category="goods"
              searchQuery={searchQuery}
              onProductClick={handleProductClick}
            />
          }
        />
        <Route
          path="/code"
          element={
            <ProductList
              key={`code-${refreshKey}`}
              category="code"
              searchQuery={searchQuery}
              onProductClick={handleProductClick}
            />
          }
        />
        {/* 最初に開いたときは雑貨へ */}
        <Route path="/" element={<Navigate to="/goods" replace />} />
      </Routes>
      
      {showProductForm && <ProductForm onClose={handleCloseForm} />}
      {selectedProductId && (
        <ProductDetail
          productId={selectedProductId}
          onClose={handleCloseProductDetail}
          onPurchase={handlePurchase}
          onDelete={handleProductDelete}
        />
      )}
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

export default App;