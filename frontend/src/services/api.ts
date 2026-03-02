import axios from "axios";

const API_BASE_URL = "http://localhost:8000/api";

// ==============================
// 共通: Cookie / CSRF
// ==============================

const getCookie = (name: string): string | null => {
  const match = document.cookie
    .split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(`${name}=`));
  if (!match) return null;
  return decodeURIComponent(match.substring(name.length + 1));
};

let csrfReady = false;
const ensureCsrf = async () => {
  if (csrfReady) return;
  await axios.get(`${API_BASE_URL}/auth/csrf/`, { withCredentials: true });
  csrfReady = true;
};

// ==============================
// axios インスタンス
// ==============================

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

api.interceptors.request.use(async (config) => {
  const method = (config.method || "get").toLowerCase();
  const isUnsafe = !["get", "head", "options"].includes(method);

  if (isUnsafe) {
    await ensureCsrf();

    const token = getCookie("csrftoken");
    config.headers = config.headers || {};
    if (token) {
      (config.headers as any)["X-CSRFToken"] = token;
    }
  }

  return config;
});

// ==============================
// 型
// ==============================

export interface Product {
  id: number;
  name: string;
  price: number;
  description: string;
  image_url: string | null;
  created_at: string;

  // === （出品者情報） ===
  owner?: number;
  owner_studentId?: string;
  owner_displayName?: string;

  // === category / code_file ===
  category?: "goods" | "code";
  code_file_url?: string | null;
  code_file?: string | null;

  // === お気に入り ===
  is_favorite?: boolean;
}

export interface CreateProductData {
  name: string;
  price: string;
  description: string;
  image: File | null;

  category: "goods" | "code";
  codeFile: File | null;
}

// === 追加: 注文（取引） ===
export type OrderStatus = "pending" | "accepted" | "rejected";

export interface Order {
  id: number;

  buyer: number;
  buyer_studentId: string;
  buyer_displayName: string;

  product: number;
  product_id: number;
  product_name: string;

  seller_studentId: string;
  seller_displayName: string;

  pickup_dates: string[];

  status: OrderStatus;
  decided_date: string | null;
  seller_message: string;

  created_at: string;
  updated_at: string;
}

// === 追加: 通知 ===
export interface Notification {
  id: number;
  type: "order_request" | "order_accepted" | "order_rejected";
  message: string;
  is_read: boolean;
  created_at: string;

  order: number | null;
  order_id: number | null;

  product_id: number | null;
  product_name: string | null;
}

// ==============================
// 変換
// ==============================

const normalizeProduct = (raw: any): Product => {
  return {
    id: raw.id,
    name: raw.name,
    price: raw.price,
    description: raw.description ?? "",
    image_url: raw.image ?? raw.image_url ?? null,
    created_at: raw.created_at,

    owner: raw.owner,
    owner_studentId: raw.owner_studentId,
    owner_displayName: raw.owner_displayName,

    category: raw.category ?? undefined,
    code_file_url: raw.code_file_url ?? raw.code_file ?? null,
    code_file: raw.code_file ?? null,

    is_favorite: !!raw.is_favorite,
  };
};

// ==============================
// API
// ==============================

export const getProducts = async (
  category?: "goods" | "code",
  ordering?: string,
  order?: "asc" | "desc"
): Promise<Product[]> => {
  const orderPrefix = order === "desc" ? "-" : "";
  const params = new URLSearchParams();

  if (category) params.set("category", category);
  if (ordering) params.set("ordering", `${orderPrefix}${ordering}`);

  const response = await api.get(`/products/?${params.toString()}`);
  const data = response.data.results || response.data;
  return (data as any[]).map(normalizeProduct);
};

export const searchProducts = async (
  query: string,
  ordering?: string,
  order?: "asc" | "desc",
  category?: "goods" | "code"
): Promise<Product[]> => {
  const orderPrefix = order === "desc" ? "-" : "";
  const params = new URLSearchParams();

  params.set("search", query);
  if (ordering) params.set("ordering", `${orderPrefix}${ordering}`);
  if (category) params.set("category", category);

  const response = await api.get(`/products/?${params.toString()}`);
  const data = response.data.results || response.data;
  return (data as any[]).map(normalizeProduct);
};

export const createProduct = async (data: CreateProductData): Promise<Product> => {
  const formData = new FormData();
  formData.append("name", data.name);
  formData.append("price", data.price);
  formData.append("description", data.description || "");
  formData.append("category", data.category);

  if (data.image) {
    formData.append("image", data.image);
  }

  if (data.codeFile) {
    formData.append("code_file", data.codeFile);
  }

  try {
    const response = await api.post(`/products/`, formData, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    return normalizeProduct(response.data);
  } catch (error: any) {
    console.error("商品作成エラー:", error);
    if (error.response) {
      const errorData = error.response.data;
      let errorMessage = "出品に失敗しました";

      if (errorData) {
        if (typeof errorData === "string") {
          if (errorData.includes("<!DOCTYPE html")) {
            errorMessage =
              "サーバー側でエラー(500)が出ています。バックエンドのターミナルの赤いログを確認してください。";
          } else {
            errorMessage = errorData;
          }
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

// ==============================
// download（zip）
// ==============================

export const downloadProduct = async (id: number): Promise<void> => {
  const ok = window.confirm("ダウンロードしますか？");
  if (!ok) return;

  const res = await api.get(`/products/${id}/download/`, {
    responseType: "blob",
  });

  const cd = res.headers["content-disposition"] as string | undefined;
  let filename = `product_${id}.zip`;
  if (cd) {
    const match = cd.match(/filename\*=UTF-8''(.+)|filename="(.+)"/);
    const raw = match?.[1] || match?.[2];
    if (raw) filename = decodeURIComponent(raw);
  }

  const blob = new Blob([res.data], { type: "application/zip" });
  const url = window.URL.createObjectURL(blob);

  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();

  window.URL.revokeObjectURL(url);
};

// ==============================
// お気に入り（DB）
// ==============================

export const getFavorites = async (): Promise<Product[]> => {
  const res = await api.get(`/favorites/`);
  const data = res.data.results || res.data;
  return (data as any[]).map(normalizeProduct);
};

export const addFavorite = async (productId: number): Promise<void> => {
  await api.post(`/favorites/${productId}/`, {});
};

export const removeFavorite = async (productId: number): Promise<void> => {
  await api.delete(`/favorites/${productId}/`);
};

export const toggleFavorite = async (
  productId: number,
  isFavoriteNow: boolean
): Promise<void> => {
  if (isFavoriteNow) {
    await removeFavorite(productId);
  } else {
    await addFavorite(productId);
  }
};

// ==============================
// 注文（受け取り希望日）
// ==============================

// ★変更：バックエンドの OrderSerializer に合わせて、返ってくる型を Order に寄せる
export const submitPickupDates = async (
  productId: number,
  dates: string[]
): Promise<Order> => {
  const res = await api.post(`/products/${productId}/pickup-dates/`, { dates });
  if (!res.data?.ok) throw new Error(res.data?.error || "送信に失敗しました");
  return res.data.order as Order;
};

// ==============================
// 出品者の返事（承認/拒否）
// ==============================

export const decideOrder = async (
  orderId: number,
  payload:
    | { action: "accept"; decided_date: string; seller_message?: string }
    | { action: "decline"; seller_message?: string }
): Promise<Order> => {
  const res = await api.post(`/orders/${orderId}/decision/`, payload);
  if (!res.data?.ok) throw new Error(res.data?.error || "返事に失敗しました");
  return res.data.order as Order;
};

// ==============================
// 注文一覧（購入者/出品者 共通）
// ==============================

export const getOrders = async (params?: {
  role?: "buyer" | "seller";
  status?: "pending" | "accepted" | "rejected";
  product_id?: number;
}): Promise<Order[]> => {
  const qs = new URLSearchParams();

  if (params?.role) qs.set("role", params.role);
  if (params?.status) qs.set("status", params.status);
  if (typeof params?.product_id === "number") qs.set("product_id", String(params.product_id));

  const res = await api.get(`/orders/?${qs.toString()}`);
  const data = res.data.results || res.data;
  return data as Order[];
};

// ==============================
// 通知
// ==============================

export const getNotifications = async (): Promise<Notification[]> => {
  const res = await api.get(`/notifications/`);
  const data = res.data.results || res.data;
  return data as Notification[];
};

export const readNotification = async (notificationId: number): Promise<void> => {
  const res = await api.post(`/notifications/${notificationId}/read/`, {});
  if (!res.data?.ok) throw new Error("既読に失敗しました");
};