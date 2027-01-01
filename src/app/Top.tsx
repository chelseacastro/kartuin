import Logo from './Logo';
import styles from './kartuin.module.css';

/** Header on every screen after the first. The name goes back to the start. */
export default function Top({ onHome, children }: { onHome: () => void; children?: React.ReactNode }) {
  return (
    <header className={styles.top}>
      <button className={styles.brand} onClick={onHome} aria-label="kartu.in, back to start"><Logo />kartu.in</button>
      {children}
    </header>
  );
}
