import styles from './Content.module.css';

export default function Main() {
  return (
    <main className={styles.mainContainer}>
      <div className={styles.filterDummy}>あ</div>

      <div className={styles.mainRight}>
        <div className={styles.sortDummy}>並び替え：ああああ ∨</div>

        <div className={styles.boxAll}>
          <div className={styles.box}>Box 1</div>
          <div className={styles.box}>Box 2</div>
          <div className={styles.box}>Box 3</div>
          <div className={styles.box}>Box 4</div>
          <div className={styles.box}>Box 5</div>
          <div className={styles.box}>Box 6</div>
          <div className={styles.box}>Box 7</div>
          <div className={styles.box}>Box 8</div>
        </div>
      </div>
    </main>
  );
}
