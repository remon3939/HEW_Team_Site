import React from "react";
import "./OrderPage.css";
import { Product } from "../services/api";

interface OrderPageProps {
  product: Product;
  onClose: () => void;
  onBack: () => void;
}

const OrderPage: React.FC<OrderPageProps> = ({ product, onClose, onBack }) => {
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
            <p>注文フォームは後で実装します</p>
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
