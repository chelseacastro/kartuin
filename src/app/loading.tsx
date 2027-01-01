import { bricolage } from './font';
import Ribbon from './Ribbon';
import styles from './kartuin.module.css';

export default function Loading() {
  return (
    <main className={`${styles.page} ${bricolage.className}`}>
      <div className={styles.loading} role="status">
        <b>kartu.in</b>
        <Ribbon id="bca" place="loading-" />
        <p>Getting today&apos;s rates</p>
      </div>
    </main>
  );
}
