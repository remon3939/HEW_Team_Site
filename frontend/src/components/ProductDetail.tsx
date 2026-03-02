import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom"; // ★追加
import "./ProductDetail.css";
import {
  getProductById,
  deleteProduct,
  Product,
  downloadProduct,
} from "../services/api";

interface ProductDetailProps {
  productId: number | string;
  onClose: () => void;
  onPurchase?: (product: Product) => void;
  onDelete?: (productId: number) => void;
  currentUserStudentId?: string | null;
}

const ProductDetail: React.FC<ProductDetailProps> = ({
  productId,
  onClose,
  onPurchase,
  onDelete,
  currentUserStudentId,
}) => {
  const navigate = useNavigate(); // ★追加

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    loadProduct();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [productId]);

  const loadProduct = async () => {
    setLoading(true);
    setError("");
    try {
      const idNum = Number(productId);
      if (Number.isNaN(idNum)) {
        setError("商品IDが不正です");
        setProduct(null);
        return;
      }

      const data = await getProductById(idNum);
      setProduct(data);
    } catch (err) {
      setError("商品の読み込みに失敗しました");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!product) return;

    const ok = window.confirm("ダウンロードしますか？");
    if (!ok) return;

    setIsDownloading(true);
    try {
      await downloadProduct(Number(product.id));
    } catch (err: any) {
      setError(err?.message || "ダウンロードに失敗しました");
    } finally {
      setIsDownloading(false);
    }
  };

  const handleDelete = async () => {
    if (!product) return;

    const canDelete =
      !!currentUserStudentId &&
      (product as any).owner_studentId === currentUserStudentId;
    if (!canDelete) return;

    setIsDeleting(true);
    try {
      await deleteProduct(Number(product.id));
      onDelete?.(Number(product.id));
      setShowDeleteConfirm(false);
      onClose();
    } catch {
      setError("商品の削除に失敗しました");
    } finally {
      setIsDeleting(false);
    }
  };

  if (loading) {
    return null;
  }

  if (error || !product) {
    return null;
  }

  const canDelete =
    !!currentUserStudentId &&
    (product as any).owner_studentId === currentUserStudentId;

  const isCodeProduct = (product as any).category === "code";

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
          {(product as any).image_url && (
            <div className="product-detail-image-container">
              <img src={(product as any).image_url} alt={product.name} className="product-detail-image" />
              </div>
          )}
          <div className="product-detail-info">
            <h1 className="product-detail-name">{product.name}</h1>

            {product.price > 0 && (
              <p className="product-detail-price">
                ¥{product.price.toLocaleString()}
              </p>
            )}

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

              {/* ★ここが本題：出品者プロフィールへ */}
              {(product as any).owner_displayName &&
                (product as any).owner_studentId && (
                  <p>
                    出品者:{" "}
                    <button
                      type="button"
                      onClick={() =>
                        navigate(
                          `/seller/${(product as any).owner_studentId}`
                        )
                      }
                      style={{
                        background: "none",
                        border: "none",
                        padding: 0,
                        color: "#0066cc",
                        cursor: "pointer",
                        textDecoration: "underline",
                        font: "inherit",
                      }}
                    >
                      {(product as any).owner_displayName}
                    </button>
                  </p>
                )}
            </div>

            <div className="product-detail-actions">
              {!canDelete && (
                <>
                  {isCodeProduct ? (
                    <button
                      className="purchase-button"
                      onClick={handleDownload}
                      disabled={isDownloading}
                    >
                      {isDownloading
                        ? "ダウンロード中..."
                        : "ダウンロード"}
                    </button>
                  ) : (
                    onPurchase && (
                      <button
                        className="purchase-button"
                        onClick={() => onPurchase(product)}
                      >
                        購入する
                      </button>
                    )
                  )}
                </>
              )}

              {canDelete && (
                <button
                  className="delete-button"
                  onClick={() => setShowDeleteConfirm(true)}
                  disabled={isDeleting}
                >
                  削除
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
            <button onClick={handleDelete}>削除する</button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;