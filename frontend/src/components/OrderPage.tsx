import React from "react";
import "./OrderPage.css";
import { Product, submitPickupDates } from "../services/api";

interface OrderPageProps {
  product: Product;
  onClose: () => void;
  onBack: () => void;
}

const OrderPage: React.FC<OrderPageProps> = ({ product, onClose, onBack }) => {
  const [dateInput, setDateInput] = React.useState<string>("");
  const [selectedDates, setSelectedDates] = React.useState<string[]>([]);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const addDate = () => {
    if (!dateInput) return;
    setSelectedDates((prev) => {
      const set = new Set(prev);
      set.add(dateInput);
      return Array.from(set).sort();
    });
  };

  const removeDate = (d: string) => {
    setSelectedDates((prev) => prev.filter((x) => x !== d));
  };

  const handleSubmit = async () => {
    if (selectedDates.length === 0) {
      window.alert("受け取れる日にちを1つ以上選択してください");
      return;
    }

    try {
      setIsSubmitting(true);
      await submitPickupDates(product.id, selectedDates);
      window.alert("受け取り希望日を送信しました");
      onClose();
    } catch (e: any) {
      window.alert(e?.message || "送信に失敗しました");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="order-page-overlay" onClick={onClose}>
      <div
        className="order-page-container"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="order-page-header">
          <h2>注文ページ</h2>
          <button className="close-order-button" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="order-page-content">
          <div className="order-product-info">
            <h3>注文商品</h3>
            {product.image_url && (
              <img
                src={product.image_url}
                alt={product.name}
                className="order-product-image"
              />
            )}
            <p className="order-product-name">{product.name}</p>
            <p className="order-product-price">
              ¥{product.price.toLocaleString()}
            </p>
          </div>
          <div className="order-form-placeholder">
            <p className="order-pickup-title">受け取れる日にちを選択してください</p>

            <div className="order-date-row">
              <input
                type="date"
                value={dateInput}
                onChange={(e) => setDateInput(e.target.value)}
                className="order-date-input"
              />
              <button
                type="button"
                className="order-date-add"
                onClick={addDate}
                disabled={!dateInput}
              >
                追加
              </button>
            </div>

            {selectedDates.length > 0 ? (
              <div className="order-date-selected">
                {selectedDates.map((d) => (
                  <span key={d} className="order-date-chip">
                    {d}
                    <button
                      type="button"
                      className="order-date-remove"
                      onClick={() => removeDate(d)}
                      aria-label={`${d} を削除`}
                    >
                      ×
                    </button>
                  </span>
                ))}
              </div>
            ) : (
              <p className="order-date-hint">まだ日付が選択されていません</p>
            )}

            <button
              type="button"
              className="order-submit"
              onClick={handleSubmit}
              disabled={isSubmitting || selectedDates.length === 0}
            >
              {isSubmitting ? "送信中..." : "日にちを送信"}
            </button>
          </div>
        </div>
        <div className="order-page-footer">
          <button className="back-button" onClick={onBack}>
            戻る
          </button>
        </div>
      </div>
    </div>
  );
};

export default OrderPage;
