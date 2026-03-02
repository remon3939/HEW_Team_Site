import "./Header.css";

import Menu from "./Menu";
import SearchBar from "./SearchBar";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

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

  const { user, isLoggedIn, loading, logout } = useAuth();

  const onLogout = async () => {
    const ok = window.confirm("ログアウトしますか？");
    if (!ok) return;

    try {
      await logout();
    } catch (e: any) {
      alert(e?.message || "ログアウト失敗");
    }
  };

  return (
    <header className="header">
      <div className="headerTop">
        <div className="headerLeft">
          <div
            className="logoDummy"
            onClick={() => {
              if (onLogoClick) onLogoClick();
            }}
            style={{ cursor: onLogoClick ? "pointer" : undefined }}
          >
            <img src={logoPath} alt="ロゴ" className="logoImg" />
          </div>
        </div>

        <div className="headerCenter">
          <SearchBar onSearchChange={onSearchChange} />
        </div>

        <div className="headerRight">
          <Link to="/notifications" className="notificationDummy">
            通知
          </Link>

          {}
          {loading ? (
            <div className="loginDummy">確認中…</div>
          ) : isLoggedIn ? (
            <button
              className="loginDummy"
              onClick={onLogout}
              style={{
                background: "none",
                border: "none",
                cursor: "pointer",
                font: "inherit",
                color: "inherit",
              }}
            >
              ログイン中{user?.displayName ? `（${user.displayName}）` : ""}
            </button>
          ) : (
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
          )}
          {}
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
            if (onSellClick) onSellClick();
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
