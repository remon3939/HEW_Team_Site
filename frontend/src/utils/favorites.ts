const FAVORITES_STORAGE_KEY = "ecsite_favorites";

// お気に入り商品IDのリストを取得
export const getFavorites = (): (number | string)[] => {
  try {
    const data = localStorage.getItem(FAVORITES_STORAGE_KEY);
    if (!data) {
      return [];
    }
    return JSON.parse(data);
  } catch (error) {
    console.error("お気に入りの読み込みエラー:", error);
    return [];
  }
};

// お気に入りに追加
export const addToFavorites = (productId: number | string): void => {
  const favorites = getFavorites();
  if (!favorites.includes(productId)) {
    favorites.push(productId);
    localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(favorites));
  }
};

// お気に入りから削除
export const removeFromFavorites = (productId: number | string): void => {
  const favorites = getFavorites();
  const filtered = favorites.filter((id) => id !== productId);
  localStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(filtered));
};

// お気に入りかどうかを確認
export const isFavorite = (productId: number | string): boolean => {
  const favorites = getFavorites();
  return favorites.includes(productId);
};

// お気に入りを切り替え
export const toggleFavorite = (productId: number | string): boolean => {
  if (isFavorite(productId)) {
    removeFromFavorites(productId);
    return false;
  } else {
    addToFavorites(productId);
    return true;
  }
};
