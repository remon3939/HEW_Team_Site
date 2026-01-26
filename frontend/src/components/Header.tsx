import "./Header.css";
import Menu from "./Menu";
import SearchBar from "./SearchBar";
import { useNavigate, Link } from "react-router-dom";

interface HeaderProps {
  onSearchChange?: (query: string) => void;
  logoPath?: string;
  onLogoClick?: () => void;
  onSellClick?: () => void;
}

function Header({
  onSearchChange,
  logoPath,
  onLogoClick,
  onSellClick,
}: HeaderProps) {
  const navigate = useNavigate();

  /**
   * ロゴクリック時：
   * 1. 全画面ロゴフェード演出を再生
   * 2. ホーム（/）に戻る
   */
  const handleLogoClick = () => {
    const play = (window as any).playHomeLogoTransition;

    if (typeof play === "function") {
      play(); // AppMain.tsx 側の演出を呼ぶ
    } else {
      // 保険：もし演出関数が無ければ普通に戻る
      if (onLogoClick) {
        onLogoClick();
      } else {
        navigate("/");
      }
    }
  };

  return (
    <header className="header">
      <div className="headerTop">
        <div className="headerLeft">
          <img src={logoPath} alt="ロゴ" className="logoImg" />
        </div>

        <div className="headerCenter">
          <SearchBar onSearchChange={onSearchChange} />
        </div>

        <div className="headerRight">
          <div className="notificationDummy">通知</div>

          {/* ログインボタン */}
          <button
            className="loginButton"
            onClick={() => navigate("/login")}
            // style={{
            //   background: "none",
            //   border: "none",
            //   cursor: "pointer",
            //   font: "inherit",
            //   color: "inherit",
            // }}
          >
            ログイン
          </button>
        </div>
      </div>

      <div className="headerBottom">
        <Menu />

        <nav className="headerNav">
          <Link to="/goods">雑貨屋</Link>
          <Link to="/code">コード</Link>
          <Link to="/favorites">マイリスト</Link>
        </nav>

        <button
          className="sellLink"
          onClick={() => {
            if (onSellClick) {
              onSellClick();
            }
          }}
          style={{
            background: "transparent",
            border: "none",
            cursor: "pointer",
            textDecoration: "none",
            color: "white",
            font: "inherit",
          }}
        >
          出品
        </button>
      </div>
    </header>
  );
}

export default Header;
