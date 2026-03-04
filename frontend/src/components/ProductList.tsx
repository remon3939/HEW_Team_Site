import React, { useState, useEffect } from "react";
import "./ProductList.css";

// === 変更ここから ===
// ローカル保存の favorites は使わない（DBにする）
// import { getProducts, searchProducts, Product } from "../services/api";
// import { getFavorites, toggleFavorite, isFavorite } from "../utils/favorites";

// ★変更: getFavorites も services/api から読む（DB）
import {
  getProducts,
  searchProducts,
  getFavorites, // ★追加
  Product,
  toggleFavorite,
} from "../services/api";
// === 変更ここまで ===

import { StarIcon, StarFilledIcon } from "./Icons";

interface ProductListProps {
  searchQuery: string;
  onProductClick?: (productId: number | string) => void;

  category?: "goods" | "code";

  // /favorites ページ用（お気に入りだけ表示）
  favoritesOnly?: boolean;

  onSellClick?: () => void;  
}

const ProductList: React.FC<ProductListProps> = ({
  searchQuery,
  onProductClick,
  category = "goods",
  favoritesOnly = false,
  onSellClick,  
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  // UIの「お気に入り」表示（一覧の中で絞る用）
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);

  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");

  useEffect(() => {
    loadProducts();
  }, [sortBy, sortOrder, searchQuery, showFavoritesOnly, minPrice, maxPrice, category, favoritesOnly]);


  const loadProducts = async () => {
    setLoading(true);
    try {
      let apiProducts: Product[] = [];

      try {
        if (favoritesOnly) {
          // === 変更ここから ===
          // const { getFavorites } = await import("../services/api");
          // apiProducts = await getFavorites();
          apiProducts = await getFavorites(); // ★変更
          // === 変更ここまで ===
        } else {
          apiProducts = await getProducts(category, sortBy, sortOrder);
        }
      } catch (error) {
        console.warn("バックエンドからの商品取得に失敗しました:", error);
      }

      let allProducts = [...apiProducts];

      if (showFavoritesOnly) {
        allProducts = allProducts.filter((p) => !!p.is_favorite);
      }

      allProducts = filterByPrice(allProducts);

      const q = searchQuery.trim().toLowerCase();
      if (q) {
        allProducts = allProducts.filter((p) =>
          (p.name ?? "").toLowerCase().includes(q)
        );
      }

      const sortedProducts = sortProducts(allProducts, sortBy, sortOrder);
      setProducts(sortedProducts);
    } catch (error) {
      console.error("商品の読み込みに失敗しました:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async (query: string) => {
    setLoading(true);
    try {
      let apiProducts: Product[] = [];

      try {
        if (favoritesOnly) {
          // === 変更ここから ===
          // const { getFavorites } = await import("../services/api");
          // const favs = await getFavorites();
          const favs = await getFavorites(); // ★変更
          // === 変更ここまで ===

          const t = query.toLowerCase();
          apiProducts = favs.filter((p) => {
            return (
              (p.name || "").toLowerCase().includes(t) ||
              (p.description || "").toLowerCase().includes(t)
            );
          });
        } else {
          apiProducts = await searchProducts(query, sortBy, sortOrder, category);
        }
      } catch (error) {
        console.warn("バックエンドからの検索に失敗しました:", error);
      }

      let allProducts = [...apiProducts];

      if (showFavoritesOnly) {
        allProducts = allProducts.filter((p) => !!p.is_favorite);
      }

      allProducts = filterByPrice(allProducts);

      const sortedProducts = sortProducts(allProducts, sortBy, sortOrder);
      setProducts(sortedProducts);
    } catch (error) {
      console.error("検索に失敗しました:", error);
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const filterByPrice = (products: Product[]): Product[] => {
    return products.filter((product) => {
      const price = product.price;
      const min = minPrice.trim() ? parseFloat(minPrice) : null;
      const max = maxPrice.trim() ? parseFloat(maxPrice) : null;

      if (min !== null && isNaN(min)) return true;
      if (max !== null && isNaN(max)) return true;

      if (min !== null && price < min) return false;
      if (max !== null && price > max) return false;
      return true;
    });
  };

  const sortProducts = (products: Product[], sortBy: string, sortOrder: "asc" | "desc"): Product[] => {
    const sorted = [...products].sort((a, b) => {
      let aValue: any;
      let bValue: any;

      if (sortBy === "created_at") {
        aValue = new Date(a.created_at).getTime();
        bValue = new Date(b.created_at).getTime();
      } else if (sortBy === "price") {
        aValue = a.price;
        bValue = b.price;
      } else if (sortBy === "name") {
        aValue = a.name.toLowerCase();
        bValue = b.name.toLowerCase();
      } else {
        return 0;
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return sorted;
  };

  const handleFavoriteClick = async (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();

    try {
      await toggleFavorite(Number(product.id), !!product.is_favorite);

      if (searchQuery.trim()) {
        await performSearch(searchQuery);
      } else {
        await loadProducts();
      }
    } catch (err) {
      console.error("お気に入りの更新に失敗しました:", err);
      alert("お気に入りの更新に失敗しました（ログインしてる？）");
    }
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value === "favorites") {
      setShowFavoritesOnly(true);
      setSortBy("created_at");
      setSortOrder("desc");
    } else {
      setShowFavoritesOnly(false);
      if (value === "created_at_desc") {
        setSortBy("created_at");
        setSortOrder("desc");
      } else if (value === "created_at_asc") {
        setSortBy("created_at");
        setSortOrder("asc");
      } else if (value === "price_desc") {
        setSortBy("price");
        setSortOrder("desc");
      } else if (value === "price_asc") {
        setSortBy("price");
        setSortOrder("asc");
      } else if (value === "name_asc") {
        setSortBy("name");
        setSortOrder("asc");
      } else if (value === "name_desc") {
        setSortBy("name");
        setSortOrder("desc");
      }
    }
  };

  if (loading) {
    return (
      <div className="product-list-container">
        <div className="product-list-layout">
          {isFilterOpen && (
          <div
            className="filter-overlay"
            onPointerDown={() => setIsFilterOpen(false)}
            />
          )}
          <div
            className={`filter-panel ${isFilterOpen ? "mobile-open" : ""}`}
            onPointerDown={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true">
            <button
              className="mobile-close-button"
              onClick={() => setIsFilterOpen(false)}
            >
              ×
            </button>
            <div className="filter-panel-header">
              <h3>絞り込み</h3>
            </div>

            <div className="filter-section">
              <label htmlFor="min-price" className="filter-label">価格（下限）</label>
              <input
                id="min-price"
                type="text"
                className="filter-input"
                placeholder="最小価格"
                value={minPrice}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "" || /^\d*\.?\d*$/.test(value)) setMinPrice(value);
                }}
              />
            </div>

            <div className="filter-section">
              <label htmlFor="max-price" className="filter-label">価格（上限）</label>
              <input
                id="max-price"
                type="text"
                className="filter-input"
                placeholder="最大価格"
                value={maxPrice}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "" || /^\d*\.?\d*$/.test(value)) setMaxPrice(value);
                }}
              />
            </div>

            <div className="filter-actions">
              <button className="filter-clear-button" onClick={() => { setMinPrice(""); setMaxPrice(""); }}>
                クリア
              </button>
            </div>
          </div>

          <div className="filter-divider"></div>

          <div className="product-content">
            <div className="sort-container">
              <button
                className="filter-toggle-button"
                onClick={() => setIsFilterOpen((prev) => !prev)}
              >
                絞り込み
              </button>
              <label htmlFor="sort-select">並び替え: </label>
              <select
                id="sort-select"
                className="sort-select"
                onChange={handleSortChange}
                value={showFavoritesOnly ? "favorites" : `${sortBy}_${sortOrder}`}
              >
                <option value="created_at_desc">新着順</option>
                <option value="created_at_asc">古い順</option>
                <option value="price_desc">価格が高い順</option>
                <option value="price_asc">価格が安い順</option>
                <option value="name_asc">名前順（あいうえお）</option>
                <option value="name_desc">名前順（逆順）</option>
                <option value="favorites">お気に入り</option>
              </select>
            </div>
            <div className="loading">読み込み中...</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product-list-container">
      <div className="product-list-layout">
        {isFilterOpen && (
          <div
            className="filter-overlay"
            onPointerDown={() => setIsFilterOpen(false)}
          />
        )}
        <div
          className={`filter-panel ${isFilterOpen ? "mobile-open" : ""}`}
          onPointerDown={(e) => e.stopPropagation()}
          role="dialog"
          aria-modal="true">
            <button
              className="mobile-close-button"
              onClick={() => setIsFilterOpen(false)}
            >
              ×
            </button>
          <div className="filter-panel-header">
            <h3>絞り込み</h3>
          </div>

          <div className="filter-section">
            <label htmlFor="min-price" className="filter-label">価格（下限）</label>
            <input
              id="min-price"
              type="text"
              className="filter-input"
              placeholder="最小価格"
              value={minPrice}
              onChange={(e) => {
                const value = e.target.value;
                if (value === "" || /^\d*\.?\d*$/.test(value)) setMinPrice(value);
              }}
            />
          </div>

          <div className="filter-section">
            <label htmlFor="max-price" className="filter-label">価格（上限）</label>
            <input
              id="max-price"
              type="text"
              className="filter-input"
              placeholder="最大価格"
              value={maxPrice}
              onChange={(e) => {
                const value = e.target.value;
                if (value === "" || /^\d*\.?\d*$/.test(value)) setMaxPrice(value);
              }}
            />
          </div>

          <div className="filter-actions">
            <button className="filter-clear-button" onClick={() => { setMinPrice(""); setMaxPrice(""); }}>
              クリア
            </button>
          </div>
        </div>

        <div className="filter-divider"></div>

        <div className="product-content">
          <div className="sort-container">
            <button
              className="filter-toggle-button"
              onClick={() => setIsFilterOpen((prev) => !prev)}
            >
              絞り込み
            </button>
            <label htmlFor="sort-select">並び替え: </label>
            <select
              id="sort-select"
              className="sort-select"
              onChange={handleSortChange}
              value={showFavoritesOnly ? "favorites" : `${sortBy}_${sortOrder}`}
            >
              <option value="created_at_desc">新着順</option>
              <option value="created_at_asc">古い順</option>
              <option value="price_desc">価格が高い順</option>
              <option value="price_asc">価格が安い順</option>
              <option value="name_asc">名前順（あいうえお）</option>
              <option value="name_desc">名前順（逆順）</option>
              <option value="favorites">お気に入り</option>
            </select>
          </div>

          {products.length === 0 ? (
            <div className="empty-state">
              <div className="empty-card">商品がありません。出品ボタンから商品を追加してください。</div>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="product-card"
                  onClick={() => onProductClick?.(product.id)}
                >
                  <div className="product-image-container">
                    {product.image_url && (
                      <img
                        src={product.image_url}
                        alt={product.name}
                        className="product-image"
                      />
                    )}

                    <button
                      className={`favorite-button ${product.is_favorite ? "favorite-active" : ""}`}
                      onClick={(e) => handleFavoriteClick(e, product)}
                      aria-label="お気に入り"
                    >
                      {product.is_favorite ? <StarFilledIcon size={24} /> : <StarIcon size={24} />}
                    </button>
                  </div>

                  <div className="product-info">
                    <h3 className="product-name">{product.name}</h3>
                    {product.owner_displayName && (
                      <p className="product-seller">出品者: {product.owner_displayName}</p>
                    )}
                    <p className="product-price">¥{product.price.toLocaleString()}</p>
                    {product.description && <p className="product-description">{product.description}</p>}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
        <button
          className="sellButton"
          onClick={() => {
            if (onSellClick) onSellClick();
          }}
        >
          出品
        </button>
    </div>
  );
};



export default ProductList;