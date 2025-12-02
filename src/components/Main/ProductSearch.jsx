import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

/**
 * ProductSearch
 * - Fake Store API から商品一覧を取得
 * - 入力でタイトルをフィルタ
 * - 商品クリックで /detail/:id に遷移
 */

function ProductSearch() {
  const [products, setProducts] = useState([]);
  const [q, setQ] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const res = await fetch("https://fakestoreapi.com/products");
        const data = await res.json();
        setProducts(data);
      } catch (e) {
        console.error("fetch error", e);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filtered = products.filter((p) =>
    p.title.toLowerCase().includes(q.trim().toLowerCase())
  );

  return (
    <div>
      <div style={{ marginBottom: 12 }}>
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="商品名で検索"
          style={{ padding: 8, width: "60%" }}
        />
      </div>

      {loading ? (
        <div>読み込み中…</div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12 }}>
          {filtered.map((p) => (
            <div
              key={p.id}
              onClick={() => navigate(`/detail/${p.id}`)}
              style={{
                border: "1px solid #ddd",
                borderRadius: 8,
                padding: 10,
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                background: "#fff",
              }}
            >
              <img src={p.image} alt={p.title} style={{ width: 120, height: 120, objectFit: "contain", marginBottom: 8 }} />
              <div style={{ fontSize: 14, fontWeight: 600, textAlign: "center" }}>{p.title}</div>
              <div style={{ marginTop: 6, color: "#666" }}>¥{Math.round(p.price)}</div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default ProductSearch;
