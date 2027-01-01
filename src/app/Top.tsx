import Arrow from './Arrow';
import Logo from './Logo';
import ThemeButton from './ThemeButton';
import styles from './kartuin.module.css';

/** Header on every screen after the first. The arrow goes back one step, the name goes back to the start. */
export default function Top({ onHome, onBack }: { onHome: () => void; onBack: () => void }) {
  return (
    <header className={styles.top}>
      <button className={styles.back} onClick={onBack} aria-label="Back"><Arrow back /></button>
      <button className={styles.brand} onClick={onHome} aria-label="kartu.in, back to start"><Logo />kartu.in</button>
      <ThemeButton />
    </header>
  );
}
