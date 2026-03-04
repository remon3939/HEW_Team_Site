import React from "react";
import "./Header.css";
import Menu from "./Menu";
import SearchBar from "./SearchBar";
import { useNavigate, NavLink, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSearch } from "@fortawesome/free-solid-svg-icons";

interface HeaderProps {
  inputValue: string;
  setInputValue: (v: string) => void;
  onSearch: (q: string) => void;
  logoPath?: string;
  onLogoClick?: () => void;
  onSellClick?: () => void;
}

function Header({
  inputValue,
  setInputValue,
  onSearch,
  logoPath,
  onLogoClick,
  onSellClick,
}: HeaderProps) {
  const navigate = useNavigate();

  const { user, isLoggedIn, loading, logout } = useAuth();

  const [isSearchOpen, setIsSearchOpen] = React.useState(false);
  const searchRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => {
  const handleClickOutside = (event: MouseEvent) => {
    if (
      searchRef.current &&
      !searchRef.current.contains(event.target as Node)
    ) {
      setIsSearchOpen(false);
    }
  };

    document.addEventListener("mousedown", handleClickOutside);

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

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
            className="logo"
            onClick={() => {
              if (onLogoClick) onLogoClick();
            }}
            style={{ cursor: onLogoClick ? "pointer" : undefined }}
          >
            <img src={logoPath} alt="ロゴ"/>
          </div>
        </div>

        <div className="headerCenter">
          <div className="pcSearchWrap">
            <SearchBar
                value={inputValue}
                onValueChange={setInputValue}
                onSearch={onSearch}
              />
          </div>
          <nav className="headerNav headerNavMobile">
            <NavLink to="/goods" className={({ isActive }) => (isActive ? "active" : "")}>
              雑貨屋
            </NavLink>
            <NavLink to="/code" className={({ isActive }) => (isActive ? "active" : "")}>
              コード
            </NavLink>
            {/* ★スマホ用：通知（PCではCSSで非表示にする） */}
            <NavLink to="/notifications"  className={({ isActive }) => (isActive ? "active" : "")}>
            通知
            </NavLink>
          </nav>
          
          <button
            type="button"
            className="searchToggle"
            aria-label="検索を開く"
            onClick={(e) => {
              e.stopPropagation();            
              setIsSearchOpen((v) => !v);
            }}
          >
            <FontAwesomeIcon icon={faSearch} className="searchToggleIcon" />
          </button>

          {/* ★SearchBar本体：スマホでは開いた時だけ表示（CSSで制御） */}
          <div ref={searchRef} className={`mobileSearchWrap ${isSearchOpen ? "isOpen" : ""}`}>
            <SearchBar
              value={inputValue}
              onValueChange={setInputValue}
              onSearch={(q) => {
                onSearch(q);
                setIsSearchOpen(false); // 検索したら閉じる
              }}
            />
          </div>
        </div>

        <div className="headerRight">
          <Link to="/notifications" className="notificationButton">
            通知
          </Link>

          {}
          {loading ? (
            <div className="authButton">確認中…</div>
          ) : isLoggedIn ? (
            <button
              className="authButton"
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
              className="authButton"
              onClick={() => navigate("/login")}
            >
              ログイン
            </button>
          )}
          {}

          <div className="menuMobile">
            <Menu />
          </div>
        </div>
      </div>

      <div className="headerBottom">
        <Menu />
        <nav className="headerNav">
          <NavLink to="/goods" className={({ isActive }) => isActive ? "active" : ""}>
            雑貨屋
          </NavLink>
          <NavLink to="/code" className={({ isActive }) => isActive ? "active" : ""}>
            コード
          </NavLink>
          <NavLink to="/favorites" className={({ isActive }) => isActive ? "active" : ""}>
            マイリスト
          </NavLink>
        </nav>

        <button
          className="sellLink"
          onClick={() => {
            if (onSellClick) onSellClick();
          }}
        >
          出品
        </button>
      </div>
    </header>
  );
}

export default Header;
