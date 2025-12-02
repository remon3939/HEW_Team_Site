import React from "react";
import "./NavigationBar.css";

interface NavigationBarProps {
  onMenuClick: () => void;
  onListingClick: () => void;
}

const NavigationBar: React.FC<NavigationBarProps> = ({
  onMenuClick,
  onListingClick,
}) => {
  return (
    <nav className="navigation-bar">
      <button className="menu-button" onClick={onMenuClick}>
        <span className="hamburger-icon">☰</span>
        <span>MENU</span>
      </button>
      <div className="nav-links">
        <a href="#" className="nav-link">
          雑貨屋
        </a>
        <a href="#" className="nav-link">
          コード
        </a>
        <a href="#" className="nav-link">
          マイリスト
        </a>
      </div>
      <button className="listing-button" onClick={onListingClick}>
        出品
      </button>
    </nav>
  );
};

export default NavigationBar;
