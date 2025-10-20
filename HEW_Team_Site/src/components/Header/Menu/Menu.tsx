import { useState } from 'react';
import styles from './Menu.module.css';

function Menu() {
  // メニューの開閉状態を管理するステート（初期値はfalse＝非表示）
  const [isOpen, setIsOpen] = useState(false);

  // メニュー開閉を切り替える関数（現在の状態を反転）
  const toggleMenu = () => {
    setIsOpen(prev => !prev);
  };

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

      {isOpen && (<div className={styles.overlay}onClick={toggleMenu}/>)}

      {/* メニュー本体（isOpenによって表示クラスを切り替え） */}
      <aside className={`${styles.sidebar} ${isOpen ? styles.open : styles.close}`}>
        <button className={styles.closeButton} onClick={toggleMenu}>×</button>
        <ul className={styles.menuList}>
          <li><a href=''>よくある質問</a></li>
          <li><a href=''>お問い合わせ</a></li>
        </ul>
      </aside>
    </>
  );
}

export default Menu;
