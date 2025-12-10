import "./Header.css";
import Menu from "./Menu";
import SearchBar from "./SearchBar";
import { useNavigate } from "react-router-dom";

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

  const navigate = useNavigate();   // ← これで遷移準備OK！

  return (
    <header className="header">
      <div className="headerTop">
        <div className="headerLeft">
          <div className="logoDummy">ロゴ</div>
        </div>
        <div className="headerCenter">
          <SearchBar onSearchChange={onSearchChange} />
        </div>
        <div className="headerRight">
          <div className="notificationDummy">通知</div>

          {/* ← ログインボタンをクリック可能に変更！ */}
          <button
            className="loginDummy"
            onClick={() => navigate("/login")}
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              font: "inherit",
              color: "inherit",
            }}
          >
            ログイン
          </button>
        </div>
      </div>

      <div className="headerBottom">
        <Menu />
        <nav className="headerNav">
          <a href="#">雑貨屋</a>
          <a href="#">コード</a>
          <a href="#">マイリスト</a>
        </nav>
        <button
          className="sellLink"
          onClick={() => {
            if (onSellClick) {
              onSellClick();
            }
          }}
          style={{
            background: "none",
            border: "none",
            cursor: "pointer",
            textDecoration: "none",
            color: "inherit",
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
