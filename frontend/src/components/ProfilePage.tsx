import React from "react";
import { useNavigate } from "react-router-dom";

import Header from "./Header";
import NavigationBar from "./NavigationBar";
import Sidebar from "./Sidebar";

import "./ProfilePage.css";

// ===== 将来DB/APIから来る想定の型 =====
type Profile = {
  username: string;
  likeCount: number;
  ratingAvg: number; // 例: 4.2
};

type ListedProduct = {
  id: number;
  title: string;
  imageUrl: string; // 例: "/uploads/xxx.png" など
};

function ProfilePage() {
  const navigate = useNavigate();

  // --- UI（サイドバー等） ---
  const [sidebarOpen, setSidebarOpen] = React.useState(false);
  const handleMenuClick = () => setSidebarOpen((v) => !v);
  const handleCloseSidebar = () => setSidebarOpen(false);

  // --- DB前提のプロフィール情報（あとでAPIで置き換える） ---
  const [profile, setProfile] = React.useState<Profile>({
    username: "名前",
    likeCount: 0,
    ratingAvg: 0.0,
  });

  // --- DB前提の出品一覧（あとでAPIで置き換える） ---
  const [products, setProducts] = React.useState<ListedProduct[]>([
    // とりあえずダミー1件（後でAPIの配列に置き換わる）
    {
      id: 1,
      title: "product",
      imageUrl: "/sample-product.png", // 無くてもOK（表示だけ）
    },
  ]);

  // ✅ ここを “後でDB/API” に差し替えるだけで完成する形
  React.useEffect(() => {
    
    const mockProfile: Profile = {
      username: "名前",
      likeCount: 0,
      ratingAvg: 0.0,
    };
    setProfile(mockProfile);

    const mockProducts: ListedProduct[] = [
      { id: 1, title: "product", imageUrl: "/sample-product.png" },
    ];
    setProducts(mockProducts);

    
  }, []);

  const handleListingClick = () => {
    alert("出品（あとで実装OK）");
  };

  // ロゴクリックでホームへ（フェード演出があれば使う）
  const handleLogoClick = () => {
    const play = (window as any).playHomeLogoTransition;
    if (typeof play === "function") play();
    else navigate("/");
  };

  const logoPath = "/Hew_Logo_longver.PNG";

  return (
    <div className="ProfilePageRoot">
      <Header logoPath={logoPath} onLogoClick={handleLogoClick} />
      <NavigationBar
        onMenuClick={handleMenuClick}
        onListingClick={handleListingClick}
      />
      <Sidebar isOpen={sidebarOpen} onClose={handleCloseSidebar} />

      <main className="ProfileMain">

        <div className="ProfileHeader">
          <div className="ProfileAvatar" />
          <div className="ProfileName">{profile.username}</div>
        </div>

        <div className="ProfileStats">
          <div className="ProfileStat">
            <span className="ProfileIconHeart">❤</span>
            <span className="ProfileStatValue">{profile.likeCount}</span>
          </div>

          <div className="ProfileStat">
            <span className="ProfileIconStar">★</span>
            <span className="ProfileStatValue">
              {profile.ratingAvg.toFixed(1)}
            </span>
          </div>
        </div>

        <hr className="ProfileDivider" />

        <section className="ProfileSection">
          <h3 className="ProfileSectionTitle">出品情報</h3>

          <div className="ProfileItemsGrid">
            {products.length === 0 ? (
              <p className="ProfileEmpty">出品がありません。</p>
            ) : (
              products.map((p) => (
                <div key={p.id} className="ProfileItemCard">
                  <div className="ProfileItemImageWrap">
                    <img
                      className="ProfileItemImage"
                      src={p.imageUrl}
                      alt={p.title}
                      onError={(e) => {
                        // 画像が無いときの保険（レイアウト崩れ防止）
                        (e.currentTarget as HTMLImageElement).style.display =
                          "none";
                      }}
                    />
                    <div className="ProfileItemFallback">{p.title}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>
    </div>
  );
}

export default ProfilePage;
