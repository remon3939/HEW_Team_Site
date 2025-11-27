import { useParams } from 'react-router-dom';
import styles from './Item.module.css';

export default function Item() {
  const { id } = useParams(); 
  return (
    <main className={styles.mainContainer}>
      <div className={styles.mainLeft}>
        左固定（ID: {id}）<br />
        雑貨屋ボタン機能実装済み
      </div>

      <div className={styles.mainRight}>
        <div className={styles.text}>右</div>
        <div className={styles.text}>ス</div>
        <div className={styles.text}>ク</div>
        <div className={styles.text}>ロ</div>
        <div className={styles.text}>｜</div>
        <div className={styles.text}>ル</div>
      </div>
    </main>
    
  );
}