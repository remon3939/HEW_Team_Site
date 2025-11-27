import React, { useEffect } from "react";
import "./Sidebar.css";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  return (
    <>
      {isOpen && <div className="sidebar-overlay" onClick={onClose} />}
      <div className={`sidebar ${isOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-header">
          <h2>メニュー</h2>
          <button className="close-button" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="sidebar-content">
          <a href="#" className="sidebar-link">
            お問い合わせ
          </a>
          <a href="#" className="sidebar-link">
            よくある質問
          </a>
        </div>
      </div>
    </>
  );
};

export default Sidebar;
