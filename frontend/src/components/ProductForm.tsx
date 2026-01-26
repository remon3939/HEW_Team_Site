import React, { useState } from "react";
import "./ProductForm.css";
import { createProduct } from "../services/api";
import { saveProductToLocalStorage } from "../utils/localStorage";

interface ProductFormProps {
  onClose: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ onClose }) => {
  const [formData, setFormData] = useState({
    name: "",
    price: "",
    description: "",
    image: null as File | null,
  });

  // カテゴリ（仮）
  const [category, setCategory] = useState<"goods" | "code">("goods");

  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setFormData((prev) => ({
        ...prev,
        image: file,
      }));

      const reader = new FileReader();
      reader.onloadend = () => {
        setPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("商品名を入力してください");
      return;
    }

    if (!formData.price || parseFloat(formData.price) <= 0) {
      setError("有効な価格を入力してください");
      return;
    }

    setLoading(true);
    try {
      // ★仮：選んだカテゴリ確認
      console.log("フォームの選択カテゴリ:", category);


      // まずローカルストレージに保存
      const localProduct = await saveProductToLocalStorage(
        formData.name,
        formData.price,
        formData.description,
        formData.image,
        category
      );
      console.log("ローカルストレージに保存成功:", localProduct);

      // バックエンドにも送信を試みる（失敗しても続行）
      try {
        const result = await createProduct(formData);
        console.log("バックエンドへの保存成功:", result);
      } catch (apiError: any) {
        console.warn(
          "バックエンドへの保存に失敗しましたが、ローカルストレージには保存されました:",
          apiError
        );
      }

      // フォームをリセット
      setFormData({
        name: "",
        price: "",
        description: "",
        image: null,
      });
      setCategory("goods"); // カテゴリも戻す
      setPreview(null);
      onClose();
    } catch (err: any) {
      console.error("出品エラー:", err);
      const errorMessage = err.message || "出品に失敗しました";
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="form-overlay" onClick={onClose}>
      <div className="form-container" onClick={(e) => e.stopPropagation()}>
        <div className="form-header">
          <h2>商品を出品</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>

        <form onSubmit={handleSubmit} className="product-form">
          {error && <div className="error-message">{error}</div>}

          <div className="form-group">
            <label htmlFor="name">商品名 *</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={handleInputChange}
              required
              placeholder="商品名を入力"
            />
          </div>

          {/* カテゴリ選択（仮ボタン） */}
          <div className="form-group">
            <label>カテゴリ *</label>
            <div style={{ display: "flex", gap: "8px" }}>
              <button
                type="button"
                onClick={() => setCategory("goods")}
                style={{
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  cursor: "pointer",
                  fontWeight: category === "goods" ? "bold" : "normal",
                  opacity: category === "goods" ? 1 : 0.6,
                }}
              >
                雑貨
              </button>
              <button
                type="button"
                onClick={() => setCategory("code")}
                style={{
                  padding: "8px 12px",
                  borderRadius: "8px",
                  border: "1px solid #ccc",
                  cursor: "pointer",
                  fontWeight: category === "code" ? "bold" : "normal",
                  opacity: category === "code" ? 1 : 0.6,
                }}
              >
                コード
              </button>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="price">価格 *</label>
            <input
              type="number"
              id="price"
              name="price"
              value={formData.price}
              onChange={handleInputChange}
              required
              min="1"
              placeholder="価格を入力"
            />
          </div>

          <div className="form-group">
            <label htmlFor="image">商品画像</label>
            <input
              type="file"
              id="image"
              name="image"
              accept="image/*"
              onChange={handleImageChange}
            />
            {preview && (
              <div className="image-preview">
                <img src={preview} alt="プレビュー" />
              </div>
            )}
          </div>

          <div className="form-group">
            <label htmlFor="description">商品説明</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={5}
              placeholder="商品の説明を入力"
            />
          </div>

          <div className="form-actions">
            <button type="button" onClick={onClose} className="cancel-button">
              キャンセル
            </button>
            <button type="submit" className="submit-button" disabled={loading}>
              {loading ? "出品中..." : "出品する"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProductForm;
