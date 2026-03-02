import React, { useEffect, useMemo, useState } from "react";
import "./ProductForm.css";
import { createProduct } from "../services/api";

interface ProductFormProps {
  onClose: () => void;
}

const ProductForm: React.FC<ProductFormProps> = ({ onClose }) => {
  // === 追加: 今いるURLから category を自動決定（B案） ===
  const category = useMemo<"goods" | "code">(() => {
    const path = window.location.pathname;
    return path.startsWith("/code") ? "code" : "goods";
  }, []);

  const [formData, setFormData] = useState({
    name: "",
    price: "", // goodsは入力、codeは自動で"0"を入れる
    description: "",
    image: null as File | null,
  });

  // === 追加: code用 zip ===
  const [codeFile, setCodeFile] = useState<File | null>(null);

  const [preview, setPreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // === 追加: /code の時は price を常に "0" に固定 ===
  useEffect(() => {
    if (category === "code") {
      setFormData((prev) => ({ ...prev, price: "0" }));
    }
  }, [category]);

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

  // === 追加: zip選択 ===
  const handleCodeFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0] ?? null;
    setCodeFile(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!formData.name.trim()) {
      setError("商品名を入力してください");
      return;
    }

    // === 変更: goodsだけ価格チェック。codeは0固定なのでチェック不要 ===
    if (category === "goods") {
      if (!formData.price || parseFloat(formData.price) <= 0) {
        setError("有効な価格を入力してください");
        return;
      }
    }

    // === 追加: codeはzip必須 ===
    if (category === "code") {
      if (!codeFile) {
        setError("zip（コードファイル）を選択してください");
        return;
      }
    }

    setLoading(true);
    try {
      // === 変更: createProduct に category と codeFile を渡す ===
      // （api.ts側で受け取れる形になってる前提。もしまだなら次で api.ts を直す）
      await createProduct({
        ...formData,
        // === 追加 ===
        category,
        // === 追加: codeのときだけ送る。goodsはnullでOK ===
        codeFile: category === "code" ? codeFile : null,
        // === 念のため: codeは0固定 ===
        price: category === "code" ? "0" : formData.price,
      } as any);

      // フォームをリセット
      setFormData({
        name: "",
        price: category === "code" ? "0" : "",
        description: "",
        image: null,
      });
      setCodeFile(null); // === 追加 ===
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

  // === 追加: タイトルをカテゴリで変える（今スクショがそうなってるなら一致させるだけ） ===
  const title = category === "code" ? "コードを出品" : "商品を出品";

  return (
    <div className="form-overlay" onClick={onClose}>
      <div className="form-container" onClick={(e) => e.stopPropagation()}>
        <div className="form-header">
          <h2>{title}</h2>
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

          {/* === 変更: /goods のときだけ価格を表示 === */}
          {category === "goods" && (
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
          )}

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

          {/* === 追加: /code のときだけ zip を表示 === */}
          {category === "code" && (
            <div className="form-group">
              <label htmlFor="codeFile">zip（コードファイル） *</label>
              <input
                type="file"
                id="codeFile"
                name="codeFile"
                accept=".zip,application/zip,application/x-zip-compressed"
                onChange={handleCodeFileChange}
              />
            </div>
          )}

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