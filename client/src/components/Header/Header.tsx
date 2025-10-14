import styles from './Header.module.css';
import Menu from './Menu/Menu';

// Dummyはレイアウト確認用の仮置き

function Header() {
  return (
    <header className={styles.header}>
      <div className={styles.headerTop}>
        <div className={styles.logoDummy}>ロゴ</div>
        <div className={styles.searchDummy}>検索</div>
        <div className={styles.notificationDummy}>通知</div>
        <div className={styles.loginDummy}>ログイン</div>
      </div>

      <div className={styles.headerBottom}>
        <Menu />
        <nav className={styles.headerNav}>
          <a href="#">雑貨屋</a>
          <a href="#">コード</a>
          <a href="#">マイリスト</a>
        </nav>
        <a href="#" className={styles.sellLink}>出品</a>
      </div>
    </header>
  );
}

export default Header;
