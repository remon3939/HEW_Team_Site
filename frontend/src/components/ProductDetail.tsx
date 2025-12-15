import React, { useState, useEffect } from "react";
import "./ProductDetail.css";
import { getProductById, deleteProduct, Product } from "../services/api";

interface ProductDetailProps {
  productId: number | string;
  onClose: () => void;
  onPurchase?: (product: Product) => void;
  // 削除後に一覧を更新したいとき用（親コンポーネントから渡す）
  onDelete?: (productId: number) => void;
}

const ProductDetail: React.FC<ProductDetailProps> = ({
  productId,
  onClose,
  onPurchase,
  onDelete,
}) => {
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const loadProduct = async () => {
    setLoading(true);
    setError("");
    try {
      console.log(
        "商品詳細読み込み開始, productId:",
        productId,
        "type:",
        typeof productId
      );

      const idNum = Number(productId);
      if (Number.isNaN(idNum)) {
        setError("商品IDが不正です");
        setProduct(null);
        return;
      }

      console.log("APIから読み込み");
      const data = await getProductById(idNum);
      setProduct(data);
    } catch (err: any) {
      console.error("商品読み込みエラー:", err);
      setError("商品の読み込みに失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!product) return;


    setIsDeleting(true);
    try {
      const idNum = Number(product.id);
      await deleteProduct(idNum);

      // 一覧側に知らせたい場合
      if (onDelete) {
        onDelete(idNum);
      }

      setShowDeleteConfirm(false);
      onClose();
    } catch (err) {
      console.error("商品の削除に失敗しました:", err);
      setError("商品の削除に失敗しました");
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="product-detail-overlay" onClick={onClose}>
        <div
          className="product-detail-container"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="product-detail-loading">読み込み中...</div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="product-detail-overlay" onClick={onClose}>
        <div
          className="product-detail-container"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="product-detail-error">
            <p>{error || "商品が見つかりませんでした"}</p>
            <button onClick={onClose} className="close-detail-button">
              閉じる
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="product-detail-overlay" onClick={onClose}>
      <div
        className="product-detail-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="product-detail-header">
          <h2>商品詳細</h2>
          <button className="close-detail-button" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="product-detail-content">
          {product.image_url && (
            <div className="product-detail-image-container">
              <img
                src={product.image_url}
                alt={product.name}
                className="product-detail-image"
              />
            </div>
          )}
          <div className="product-detail-info">
            <h1 className="product-detail-name">{product.name}</h1>
            <p className="product-detail-price">
              ¥{product.price.toLocaleString()}
            </p>
            {product.description && (
              <div className="product-detail-description">
                <h3>商品説明</h3>
                <p>{product.description}</p>
              </div>
            )}
            <div className="product-detail-meta">
              <p>
                出品日:{" "}
                {new Date(product.created_at).toLocaleDateString("ja-JP")}
              </p>
            </div>
            <div className="product-detail-actions">
              {onPurchase && (
                <button
                  className="purchase-button"
                  onClick={() => onPurchase(product)}
                >
                  購入する
                </button>
              )}
              {onDelete && (
                <button
                  className="delete-button"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isDeleting}
                >
                  {isDeleting ? "削除中..." : "削除"}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
      {showDeleteConfirm && (
        <div
          className="delete-confirm-overlay"
          onClick={() => setShowDeleteConfirm(false)}
        >
          <div
            className="delete-confirm-dialog"
            onClick={(e) => e.stopPropagation()}
          >
            <h3>商品を削除しますか？</h3>
            <p>この操作は取り消せません。</p>
            <div className="delete-confirm-actions">
              <button
                className="cancel-delete-button"
                onClick={() => setShowDeleteConfirm(false)}
              >
                キャンセル
              </button>
              <button
                className="confirm-delete-button"
                onClick={handleDelete}
                disabled={isDeleting}
              >
                {isDeleting ? "削除中..." : "削除する"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;