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

// バックエンドの生データをフロント用 Product に変換
const normalizeProduct = (raw: any): Product => {
  return {
    id: raw.id,
    name: raw.name,
    price: raw.price,
    description: raw.description ?? "",
    // Django の ImageField は通常 raw.image に URL が入る
    // 以前の image_url 形式にも一応対応
    image_url: raw.image ?? raw.image_url ?? null,
    created_at: raw.created_at,
  };
};

export const getProducts = async (
  ordering?: string,
  order?: "asc" | "desc"
): Promise<Product[]> => {
  const orderPrefix = order === "desc" ? "-" : "";
  const orderParam = ordering ? `ordering=${orderPrefix}${ordering}` : "";
  const response = await api.get(`/products/?${orderParam}`);

  const data = response.data.results || response.data;
  return (data as any[]).map(normalizeProduct);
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

  const data = response.data.results || response.data;
  return (data as any[]).map(normalizeProduct);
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
    const response = await axios.post(`${API_BASE_URL}/products/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });
    // 作成直後のレスポンスも normalize して返す
    return normalizeProduct(response.data);
  } catch (error: any) {
    console.error("商品作成エラー:", error);
    if (error.response) {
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
      throw new Error(
        "サーバーに接続できませんでした。バックエンドが起動しているか確認してください。"
      );
    } else {
      throw new Error(error.message || "出品に失敗しました");
    }
  }
};

export const getProductById = async (id: number): Promise<Product> => {
  const response = await api.get(`/products/${id}/`);
  return normalizeProduct(response.data);
};

export const deleteProduct = async (id: number): Promise<void> => {
  await api.delete(`/products/${id}/`);
};