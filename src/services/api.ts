import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image_url: string | null;
  created_at: string;
}

export interface CreateProductData {
  name: string;
  price: string;
  description: string;
  image: File | null;
}

export const getProducts = async (
  ordering?: string,
  order?: "asc" | "desc"
): Promise<Product[]> => {
  const orderPrefix = order === "desc" ? "-" : "";
  const orderParam = ordering ? `ordering=${orderPrefix}${ordering}` : "";
  const response = await api.get(`/products/?${orderParam}`);
  return response.data.results || response.data;
};

export const searchProducts = async (
  query: string,
  ordering?: string,
  order?: "asc" | "desc"
): Promise<Product[]> => {
  const orderPrefix = order === "desc" ? "-" : "";
  const orderParam = ordering ? `&ordering=${orderPrefix}${ordering}` : "";
  const response = await api.get(
    `/products/?search=${encodeURIComponent(query)}${orderParam}`
  );
  return response.data.results || response.data;
};

export const createProduct = async (
  data: CreateProductData
): Promise<Product> => {
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("price", data.price);
  formData.append("description", data.description || "");
  if (data.image) {
    formData.append("image", data.image);
  }

  try {
    // FormDataを送信する際は、Content-Typeを手動で設定せず、
    // axiosに自動設定させる（boundaryが正しく設定される）
    const response = await axios.post(`${API_BASE_URL}/products/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    return response.data;
  } catch (error: any) {
    // エラーの詳細をログに出力
    console.error("商品作成エラー:", error);
    if (error.response) {
      // サーバーからのエラーレスポンス
      const errorData = error.response.data;
      let errorMessage = "出品に失敗しました";

      if (errorData) {
        if (typeof errorData === "string") {
          errorMessage = errorData;
        } else if (errorData.detail) {
          errorMessage = errorData.detail;
        } else if (errorData.message) {
          errorMessage = errorData.message;
        } else if (typeof errorData === "object") {
          // フィールドごとのエラーを結合
          const fieldErrors = Object.entries(errorData)
            .map(([field, messages]: [string, any]) => {
              if (Array.isArray(messages)) {
                return `${field}: ${messages.join(", ")}`;
              }
              return `${field}: ${messages}`;
            })
            .join("\n");
          errorMessage = fieldErrors || JSON.stringify(errorData);
        }
      }
      throw new Error(errorMessage);
    } else if (error.request) {
      // リクエストは送信されたが、レスポンスがなかった
      throw new Error(
        "サーバーに接続できませんでした。バックエンドが起動しているか確認してください。"
      );
    } else {
      // リクエストの設定中にエラーが発生
      throw new Error(error.message || "出品に失敗しました");
    }
  }
};

export const getProductById = async (id: number): Promise<Product> => {
  const response = await api.get(`/products/${id}/`);
  return response.data;
};
