import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import styles from "./Menu.module.css";

function Menu() {
  const [isOpen, setIsOpen] = useState(false);
  const toggleMenu = () => setIsOpen((prev) => !prev);

  const { isLoggedIn } = useAuth();

  // メニュー押したら閉じる用（UX）
  const closeAnd = () => setIsOpen(false);

  return (
    <>
      <div className={styles.menuButton} onClick={toggleMenu}>
        <div className={styles.hamburger}>
          <span></span>
          <span></span>
          <span></span>
        </div>
        <span className={styles.menuLabel}>MENU</span>
      </div>

      {isOpen && <div className={styles.overlay} onClick={toggleMenu} />}

      <aside
        className={`${styles.sidebar} ${isOpen ? styles.open : styles.close}`}
      >
        <button className={styles.closeButton} onClick={toggleMenu}>
          ×
        </button>

        <ul className={styles.menuList}>
          {isLoggedIn && (
            <li>
              <Link to={isLoggedIn ? "/profile" : "/login"}>
                {isLoggedIn ? "プロフィール" : "ログイン"}
              </Link>
            </li>
          )}
          <li>
            <Link to="/faq" onClick={closeAnd}>
              よくある質問
            </Link>
          </li>
          <li>
            <Link to="/contact" onClick={closeAnd}>
              お問い合わせ
            </Link>
          </li>
        </ul>
      </aside>
    </>
  );
}

export default Menu;
