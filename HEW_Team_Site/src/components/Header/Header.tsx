import styles from './Header.module.css';
import Menu from './Menu/Menu';
import SearchBar from './SearchBar/SearchBar';
import { Link } from 'react-router-dom'

// Dummyはレイアウト確認用の仮置き

function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.headerTop}>
        <div className={styles.logoDummy}>ロゴ</div>
        <SearchBar/>
        <div className={styles.userActions}>
          <div className={styles.notificationDummy}>通知</div>
          <div className={styles.loginDummy}>ログイン</div>
        </div>
      </div>

      <div className={styles.headerBottom}>
        <Menu />
        <nav className={styles.headerNav}>
          <Link to="/" className={styles.navLink}>雑貨屋</Link>
          <Link to="#" className={styles.navLink}>コード</Link>
          <Link to="#" className={styles.navLink}>マイリスト</Link>
        </nav>
        <a href="#" className={styles.sellLink}>出品</a>
      </div>
    </header>
  );
}

export default Header;
