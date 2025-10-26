import { Link } from 'react-router-dom';
import styles from './Content.module.css';

export default function Main() {
  return (

    <main className={styles.mainContainer}>
      <div className={styles.filterDummy}>あ</div>

      <div className={styles.mainRight}>
        <div className={styles.sortDummy}>並び替え：ああああ ▼</div>

        <div className={styles.boxAll}>
          <Link to="/item/1" className={styles.box}>Box 1</Link>
          <Link to="/item/2" className={styles.box}>Box 2</Link>
          <Link to="/item/3" className={styles.box}>Box 3</Link>
          <Link to="/item/4" className={styles.box}>Box 4</Link>
          <Link to="/item/5" className={styles.box}>Box 5</Link>
          <Link to="/item/6" className={styles.box}>Box 6</Link>
          <Link to="/item/7" className={styles.box}>Box 7</Link>
          <Link to="/item/8" className={styles.box}>Box 8</Link>
        </div>
      </div>
    </main>
  );
}
