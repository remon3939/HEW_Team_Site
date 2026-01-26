import React, { useState, useEffect } from "react";
import "./ProductList.css";
import { getProducts, searchProducts, Product } from "../services/api";
import {
  getProductsFromLocalStorage,
  convertLocalProductToProduct,
} from "../utils/localStorage";
import { getFavorites, toggleFavorite, isFavorite } from "../utils/favorites";
import { StarIcon, StarFilledIcon } from "./Icons";

// Product型はapi.tsからインポートしているので、ここでは定義しない

interface ProductListProps {
  searchQuery: string;
  category: "goods" | "code"; 
  onProductClick?: (productId: number | string) => void;
}

const ProductList: React.FC<ProductListProps> = ({
  searchQuery,
  category, 
  onProductClick,
}) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState("created_at");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [showFavoritesOnly, setShowFavoritesOnly] = useState(false);
  const [favorites, setFavorites] = useState<(number | string)[]>([]);
  const [minPrice, setMinPrice] = useState<string>("");
  const [maxPrice, setMaxPrice] = useState<string>("");

  useEffect(() => {
    // お気に入りリストを更新
    setFavorites(getFavorites());
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    } else {
      loadProducts();
    }
  },  [sortBy, sortOrder, searchQuery, showFavoritesOnly, minPrice, maxPrice, category]);

  const loadProducts = async () => {
    setLoading(true);
    try {
      // バックエンドから商品を取得
      let apiProducts: Product[] = [];
      try {
        apiProducts = await getProducts(sortBy, sortOrder, category);
      } catch (error) {
        console.warn("バックエンドからの商品取得に失敗しました:", error);
      }

      // ローカルストレージから商品を取得
      const localProducts = getProductsFromLocalStorage();
      const filteredLocalProducts = localProducts.filter(
        (p: any) => (p.category ?? "goods") === category
      );
      const convertedLocalProducts = filteredLocalProducts.map((local) => ({
        ...convertLocalProductToProduct(local),
        originalId: local.id, // 元のローカルIDを保持
      }));

      // 両方をマージ
      let allProducts = [...apiProducts, ...convertedLocalProducts];

      // お気に入りのみ表示する場合、フィルタリング
      if (showFavoritesOnly) {
        const favoriteIds = getFavorites();
        allProducts = allProducts.filter((product) => {
          const productId = (product as any).originalId || product.id;
          return favoriteIds.includes(productId);
        });
      }

      // 価格フィルタリング
      allProducts = filterByPrice(allProducts);

      // 並び替え
      const sortedProducts = sortProducts(allProducts, sortBy, sortOrder);
      setProducts(sortedProducts);
    } catch (error) {
      console.error("商品の読み込みに失敗しました:", error);
      // エラーが発生してもローカルストレージの商品は表示
      const localProducts = getProductsFromLocalStorage();
      // categoryないデータはgoods扱い
      const filteredLocalProducts = localProducts.filter(
        (p: any) => (p.category ?? "goods") === category
      ); 
      const convertedLocalProducts = filteredLocalProducts.map((local) => ({
        ...convertLocalProductToProduct(local),
        originalId: local.id, // 元のローカルIDを保持
      }));

      // お気に入りのみ表示する場合、フィルタリング
      let filteredProducts = convertedLocalProducts;
      if (showFavoritesOnly) {
        const favoriteIds = getFavorites();
        filteredProducts = convertedLocalProducts.filter((product) => {
          const productId = (product as any).originalId || product.id;
          return favoriteIds.includes(productId);
        });
      }

      // 価格フィルタリング
      filteredProducts = filterByPrice(
        filteredProducts
      ) as typeof filteredProducts;

      const sortedProducts = sortProducts(filteredProducts, sortBy, sortOrder);
      setProducts(sortedProducts);
    } finally {
      setLoading(false);
    }
  };

  const performSearch = async (query: string) => {
    setLoading(true);
    try {
      // バックエンドから検索
      let apiProducts: Product[] = [];
      try {
        apiProducts = await searchProducts(query, sortBy, sortOrder, category);
      } catch (error) {
        console.warn("バックエンドからの検索に失敗しました:", error);
      }

      // ローカルストレージから検索
      const localProducts = getProductsFromLocalStorage();
      const filteredLocal = localProducts
      .filter((p: any) => (p.category ?? "goods") === category)
      .filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.description.toLowerCase().includes(query.toLowerCase())
      );
      const convertedLocalProducts = filteredLocal.map((local) => ({
        ...convertLocalProductToProduct(local),
        originalId: local.id, // 元のローカルIDを保持
      }));

      // 両方をマージ
      let allProducts = [...apiProducts, ...convertedLocalProducts];

      // お気に入りのみ表示する場合、フィルタリング
      if (showFavoritesOnly) {
        const favoriteIds = getFavorites();
        allProducts = allProducts.filter((product) => {
          const productId = (product as any).originalId || product.id;
          return favoriteIds.includes(productId);
        });
      }

      // 価格フィルタリング
      allProducts = filterByPrice(allProducts);

      // 並び替え
      const sortedProducts = sortProducts(allProducts, sortBy, sortOrder);
      setProducts(sortedProducts);
    } catch (error) {
      console.error("検索に失敗しました:", error);
      // エラーが発生してもローカルストレージの商品は検索
      const localProducts = getProductsFromLocalStorage();
      const filteredLocal = localProducts
        .filter((p: any) => (p.category ?? "goods") === category)
        .filter(
          (p) =>
            p.name.toLowerCase().includes(query.toLowerCase()) ||
            p.description.toLowerCase().includes(query.toLowerCase())
        );

      const convertedLocalProducts = filteredLocal.map((local) => ({
        ...convertLocalProductToProduct(local),
        originalId: local.id, // 元のローカルIDを保持
      }));
      // お気に入りのみ表示する場合、フィルタリング
      let filteredProducts = convertedLocalProducts;
      if (showFavoritesOnly) {
        const favoriteIds = getFavorites();
        filteredProducts = convertedLocalProducts.filter((product) => {
          const productId = (product as any).originalId || product.id;
          return favoriteIds.includes(productId);
        });
      }

      // 価格フィルタリング
      filteredProducts = filterByPrice(
        filteredProducts
      ) as typeof filteredProducts;

      const sortedProducts = sortProducts(filteredProducts, sortBy, sortOrder);
      setProducts(sortedProducts);
    } finally {
      setLoading(false);
    }
  };

  const filterByPrice = (
    products: (Product & { originalId?: string })[]
  ): (Product & { originalId?: string })[] => {
    return products.filter((product) => {
      const price = product.price;
      const min = minPrice.trim() ? parseFloat(minPrice) : null;
      const max = maxPrice.trim() ? parseFloat(maxPrice) : null;

      if (min !== null && isNaN(min)) return true; // 無効な値の場合はフィルタリングしない
      if (max !== null && isNaN(max)) return true; // 無効な値の場合はフィルタリングしない

      if (min !== null && price < min) return false;
      if (max !== null && price > max) return false;
      return true;
    });
  };

  const sortProducts = (
    products: Product[],
    sortBy: string,
    sortOrder: "asc" | "desc"
  ): Product[] => {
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

      if (aValue < bValue) {
        return sortOrder === "asc" ? -1 : 1;
      }
      if (aValue > bValue) {
        return sortOrder === "asc" ? 1 : -1;
      }
      return 0;
    });

    return sorted;
  };

  const handleFavoriteClick = (
    e: React.MouseEvent,
    productId: number | string
  ) => {
    e.stopPropagation(); // 商品カードのクリックイベントを防ぐ
    toggleFavorite(productId);
    setFavorites(getFavorites()); // お気に入りリストを更新
    // 商品リストを再読み込み
    if (searchQuery.trim()) {
      performSearch(searchQuery);
    } else {
      loadProducts();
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
          <div className="filter-panel">
            <div className="filter-panel-header">
              <h3>絞り込み</h3>
            </div>
            <div className="filter-section">
              <label htmlFor="min-price" className="filter-label">
                価格（下限）
              </label>
              <input
                id="min-price"
                type="text"
                className="filter-input"
                placeholder="最小価格"
                value={minPrice}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "" || /^\d*\.?\d*$/.test(value)) {
                    setMinPrice(value);
                  }
                }}
              />
            </div>
            <div className="filter-section">
              <label htmlFor="max-price" className="filter-label">
                価格（上限）
              </label>
              <input
                id="max-price"
                type="text"
                className="filter-input"
                placeholder="最大価格"
                value={maxPrice}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value === "" || /^\d*\.?\d*$/.test(value)) {
                    setMaxPrice(value);
                  }
                }}
              />
            </div>
            <div className="filter-actions">
              <button
                className="filter-clear-button"
                onClick={() => {
                  setMinPrice("");
                  setMaxPrice("");
                }}
              >
                クリア
              </button>
            </div>
          </div>
          <div className="filter-divider"></div>
          <div className="product-content">
            <div className="sort-container">
              <label htmlFor="sort-select">並び替え: </label>
              <select
                id="sort-select"
                className="sort-select"
                onChange={handleSortChange}
                value={
                  showFavoritesOnly ? "favorites" : `${sortBy}_${sortOrder}`
                }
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
        <div className="filter-panel">
          <div className="filter-panel-header">
            <h3>絞り込み</h3>
          </div>
          <div className="filter-section">
            <label htmlFor="min-price" className="filter-label">
              価格（下限）
            </label>
            <input
              id="min-price"
              type="text"
              className="filter-input"
              placeholder="最小価格"
              value={minPrice}
              onChange={(e) => {
                const value = e.target.value;
                // 数値、小数点、空文字のみ許可
                if (value === "" || /^\d*\.?\d*$/.test(value)) {
                  setMinPrice(value);
                }
              }}
            />
          </div>
          <div className="filter-section">
            <label htmlFor="max-price" className="filter-label">
              価格（上限）
            </label>
            <input
              id="max-price"
              type="text"
              className="filter-input"
              placeholder="最大価格"
              value={maxPrice}
              onChange={(e) => {
                const value = e.target.value;
                // 数値、小数点、空文字のみ許可
                if (value === "" || /^\d*\.?\d*$/.test(value)) {
                  setMaxPrice(value);
                }
              }}
            />
          </div>
          <div className="filter-actions">
            <button
              className="filter-clear-button"
              onClick={() => {
                setMinPrice("");
                setMaxPrice("");
              }}
            >
              クリア
            </button>
          </div>
        </div>
        <div className="filter-divider"></div>
        <div className="product-content">
          <div className="sort-container">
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
              <div className="empty-card">
                商品がありません。出品ボタンから商品を追加してください。
              </div>
            </div>
          ) : (
            <div className="products-grid">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="product-card"
                  onClick={() => {
                    if (onProductClick) {
                      // ローカルストレージの商品はoriginalIdを使用、APIの商品はidを使用
                      const productId =
                        (product as any).originalId || product.id;
                      onProductClick(productId);
                    }
                  }}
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
                      className={`favorite-button ${
                        isFavorite((product as any).originalId || product.id)
                          ? "favorite-active"
                          : ""
                      }`}
                      onClick={(e) =>
                        handleFavoriteClick(
                          e,
                          (product as any).originalId || product.id
                        )
                      }
                      aria-label="お気に入り"
                    >
                      {isFavorite((product as any).originalId || product.id) ? (
                        <StarFilledIcon size={24} />
                      ) : (
                        <StarIcon size={24} />
                      )}
                    </button>
                  </div>
                  <div className="product-info">
                    <h3 className="product-name">{product.name}</h3>
                    <p className="product-price">
                      ¥{product.price.toLocaleString()}
                    </p>
                    {product.description && (
                      <p className="product-description">
                        {product.description}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductList;
