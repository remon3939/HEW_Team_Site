import { useParams } from 'react-router-dom';
import styles from './Item.module.css';
import Slideshow from './Slideshow'; 

export default function Item() {
  const { id } = useParams(); 
  return (
    <main className={styles.mainContainer}>
      <div className={styles.mainLeft}>
        <Slideshow/>
      </div>
      {/* スライドショー調整完成次第更新します */}
      <div className={styles.mainRight}>
        <div className={styles.text}>右</div>
        <div className={styles.text}>ス</div>
        <div className={styles.text}>ク</div>
        <div className={styles.text}>ロ</div>
        <div className={styles.text}>｜</div>
        <div className={styles.text}>ル</div>
        <div className={styles.text}>スライドショー調整中</div>
      </div>
    </main>
    
  );
}