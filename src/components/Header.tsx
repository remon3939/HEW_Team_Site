import "./Header.css";
import Menu from "./Menu";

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
  return (
    <header className="header">
      <div className="headerTop">
        <div className="logoDummy">ロゴ</div>
        <div className="searchDummy">検索</div>
        <div className="notificationDummy">通知</div>
        <div className="loginDummy">ログイン</div>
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
