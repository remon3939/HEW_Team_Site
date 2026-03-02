import React from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { getFavorites, Product } from "../services/api";
import "./ProfilePage.css";

function ProfilePage() {
  const { user } = useAuth();

  const [favorites, setFavorites] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  const navigate = useNavigate();
  const location = useLocation();

  // 商品詳細を開く：URLに ?productId= を付ける
  const openDetail = (id: number) => {
    const params = new URLSearchParams(location.search);
    params.set("productId", String(id));
    navigate(`${location.pathname}?${params.toString()}`);
  };

  React.useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        setError(null);
        const items = await getFavorites(); // DBのお気に入り（マイリスト）
        setFavorites(items);
      } catch (e: any) {
        setError(e?.message || "マイリスト取得に失敗しました");
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <main className="ProfileMain">
      <div className="ProfileHeader">
        <div className="ProfileAvatar" />
        <div>
          <div className="ProfileName">{user?.displayName || "ユーザー"}</div>
          <div style={{ color: "#666", marginTop: 4 }}>
            学籍番号：{user?.studentId || "-"}
          </div>
        </div>
      </div>

      <hr className="ProfileDivider" />

      <div className="ProfileSectionTitle">マイリスト（お気に入り）</div>

      {loading ? (
        <div className="ProfileEmpty">読み込み中…</div>
      ) : error ? (
        <div className="ProfileEmpty">{error}</div>
      ) : favorites.length === 0 ? (
        <div className="ProfileEmpty">マイリストはまだありません</div>
      ) : (
        <div className="ProfileItemsGrid">
          {favorites.map((p) => (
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

export default ProfilePage;
