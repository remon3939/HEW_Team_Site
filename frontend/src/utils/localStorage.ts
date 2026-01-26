import { Product } from "../services/api";

const STORAGE_KEY = "ecsite_products";

export interface LocalProduct extends Omit<Product, "id" | "image_url"> {
  id: string; // ローカルストレージ用のID（"local_" + timestamp）
  image_base64: string | null; // Base64エンコードされた画像
  isLocal: true; // ローカルストレージから読み込んだ商品かどうか
}

export const saveProductToLocalStorage = async (
  name: string,
  price: string,
  description: string,
  image: File | null,
  category: "goods" | "code"
): Promise<LocalProduct> => {
  // 画像をBase64に変換
  let imageBase64: string | null = null;
  if (image) {
    imageBase64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        resolve(reader.result as string);
      };
      reader.onerror = reject;
      reader.readAsDataURL(image);
    });
  }

  // ローカル商品を作成
  const localProduct: LocalProduct = {
    id: `local_${Date.now()}`,
    category,// 追加
    name,
    price: parseInt(price, 10),
    description: description || "",
    image_base64: imageBase64,
    isLocal: true,
    created_at: new Date().toISOString(),
  };

  // ローカルストレージから既存の商品を取得
  const existingProducts = getProductsFromLocalStorage();

  // 新しい商品を追加
  existingProducts.push(localProduct);

  // ローカルストレージに保存
  localStorage.setItem(STORAGE_KEY, JSON.stringify(existingProducts));

  return localProduct;
};

export const getProductsFromLocalStorage = (): LocalProduct[] => {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      return [];
    }
    return JSON.parse(data) as LocalProduct[];
  } catch (error) {
    console.error("ローカルストレージからの読み込みエラー:", error);
    return [];
  }
};

export const getProductFromLocalStorage = (id: string): LocalProduct | null => {
  const products = getProductsFromLocalStorage();
  return products.find((p) => p.id === id) || null;
};

export const deleteProductFromLocalStorage = (id: string): void => {
  const products = getProductsFromLocalStorage();
  const filtered = products.filter((p) => p.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
};

// ローカル商品を通常のProduct形式に変換（image_base64をimage_urlに変換）
export const convertLocalProductToProduct = (
  localProduct: LocalProduct
): Product => {
  return {
    id: parseInt(localProduct.id.replace("local_", ""), 10) || 0,
    category: (localProduct as any).category ?? "goods", 
    name: localProduct.name,
    price: localProduct.price,
    description: localProduct.description,
    image_url: localProduct.image_base64,
    created_at: localProduct.created_at,
  };
};
