import React, { useEffect, useState, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";

/**
 * Slideshow
 * - URL の :id を使って Fake Store API から商品を取得
 * - 同カテゴリの商品を追加で取得して画像配列を作る（カテゴリ内の複数画像でスライド表示）
 * - 簡易スライド（自動・手動）
 */

function Slideshow() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [images, setImages] = useState([]);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const timerRef = useRef(null);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await fetch(`https://fakestoreapi.com/products/${id}`);
        const p = await res.json();
        setProduct(p);

        // 同カテゴリの他商品を取り、画像一覧にする（ユニーク）
        const catRes = await fetch(`https://fakestoreapi.com/products/category/${encodeURIComponent(p.category)}`);
        const catItems = await catRes.json();
        const imgs = Array.from(new Set([p.image, ...catItems.map(ci => ci.image)]));
        setImages(imgs);
        setIndex(0);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, [id]);

  useEffect(() => {
    // 自動再生（3秒ごと）
    if (images.length <= 1) return;
    timerRef.current = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, 3000);
    return () => clearInterval(timerRef.current);
  }, [images]);

  const prev = () => {
    clearInterval(timerRef.current);
    setIndex((i) => (i - 1 + images.length) % images.length);
  };
  const next = () => {
    clearInterval(timerRef.current);
    setIndex((i) => (i + 1) % images.length);
  };

  if (loading) return <div>読み込み中…</div>;
  if (!product) return <div>商品が見つかりません。</div>;

  return (
    <div>
      <button onClick={() => navigate(-1)} style={{ marginBottom: 12 }}>← 戻る</button>

      <div style={{ display: "flex", gap: 20 }}>
        <div style={{ minWidth: 420, textAlign: "center" }}>
          <div style={{ border: "1px solid #ddd", borderRadius: 8, padding: 12 }}>
            {images.length > 0 ? (
              <>
                <img
                  src={images[index]}
                  alt={`slide-${index}`}
                  style={{ width: 380, height: 380, objectFit: "contain" }}
                />
                <div style={{ marginTop: 8 }}>
                  <button onClick={prev} style={{ marginRight: 8 }}>◀</button>
                  <button onClick={next}>▶</button>
                </div>
                <div style={{ marginTop: 8, color: "#666" }}>
                  {index + 1} / {images.length}
                </div>
              </>
            ) : (
              <div>画像がありません</div>
            )}
          </div>
        </div>

        <div style={{ flex: 1 }}>
          <h2>{product.title}</h2>
          <p style={{ fontWeight: 700 }}>¥{Math.round(product.price)}</p>
          <p>{product.description}</p>
          <p style={{ color: "#666" }}>カテゴリ: {product.category}</p>
        </div>
      </div>
    </div>
  );
}

export default Slideshow;
