import React from "react";
import { useNavigate, useLocation, useParams } from "react-router-dom";
import { getProducts, Product } from "../services/api";
import "./ProfilePage.css";

function SellerProfilePage() {
  const { studentId } = useParams(); // /seller/:studentId
  const navigate = useNavigate();
  const location = useLocation();

  const [items, setItems] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // 商品詳細を開く：URLに ?productId= を付ける（ProfilePageと同じ）
  const openDetail = (id: number) => {
    const params = new URLSearchParams(location.search);
    params.set("productId", String(id));
    navigate(`${location.pathname}?${params.toString()}`);
  };

  React.useEffect(() => {
    (async () => {
      if (!studentId) {
        setError("出品者IDが不正です");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // ★ここは一旦「全部取ってから」owner_studentIdで絞る（バックエンド改修不要）
        const all = await getProducts(undefined, "created_at", "desc");
        const filtered = all.filter((p) => (p as any).owner_studentId === studentId);

        setItems(filtered);
      } catch (e: any) {
        setError(e?.message || "出品一覧の取得に失敗しました");
      } finally {
        setLoading(false);
      }
    })();
  }, [studentId]);

  // 表示用（商品が1個も無い時でも名前出したいので、取れた範囲で拾う）
  const sellerName =
    (items[0] as any)?.owner_displayName || "出品者";
  const sellerStudentId =
    (items[0] as any)?.owner_studentId || studentId || "-";

  return (
    <main className="ProfileMain">
      <div className="ProfileHeader">
        <div className="ProfileAvatar" />
        <div>
          <div className="ProfileName">{sellerName}</div>
          <div style={{ color: "#666", marginTop: 4 }}>
            学籍番号：{sellerStudentId}
          </div>

          <button
            style={{ marginTop: 10 }}
            onClick={() => navigate(-1)}
          >
            戻る
          </button>
        </div>
      </div>

      <hr className="ProfileDivider" />

      <div className="ProfileSectionTitle">出品一覧</div>

      {loading ? (
        <div className="ProfileEmpty">読み込み中…</div>
      ) : error ? (
        <div className="ProfileEmpty">{error}</div>
      ) : items.length === 0 ? (
        <div className="ProfileEmpty">この出品者の出品はまだありません</div>
      ) : (
        <div className="ProfileItemsGrid">
          {items.map((p) => (
            <div
              className="ProfileItemCard"
              key={p.id}
              onClick={() => openDetail(p.id)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") openDetail(p.id);
              }}
              style={{ cursor: "pointer" }}
            >
              <div style={{ width: "100%" }}>
                <div className="ProfileItemImageWrap">
                  {p.image_url ? (
                    <img
                      className="ProfileItemImage"
                      src={p.image_url}
                      alt={p.name}
                    />
                  ) : (
                    <div className="ProfileItemFallback">NO IMAGE</div>
                  )}
                </div>

                <div style={{ marginTop: 10, fontWeight: 700 }}>{p.name}</div>
                <div style={{ marginTop: 6 }}>
                  ¥{Number(p.price || 0).toLocaleString()}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}

export default SellerProfilePage;