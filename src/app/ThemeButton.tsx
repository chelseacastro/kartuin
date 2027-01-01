'use client';

import styles from './kartuin.module.css';

/** Switches between light and dark and remembers it. layout.tsx sets the first value, from the last choice or the device. */
export default function ThemeButton() {
  const flip = () => {
    const root = document.documentElement;
    const next = root.dataset.theme === 'light' ? 'dark' : 'light';
    root.dataset.theme = next;
    try {
      localStorage.setItem('theme', next);
    } catch {
      // Storage can be blocked. The switch still works for this visit.
    }
  };
  return (
    <button className={styles.theme} onClick={flip} aria-label="Switch between light and dark">
      <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path className={styles.moon} d="M18.5 13A8 8 0 0 1 9 3.5a8 8 0 1 0 9.5 9.5Z" />
        <g className={styles.sun}>
          <circle cx="11" cy="11" r="4" />
          <path d="M11 1.8v1.7M11 18.5v1.7M1.8 11h1.7M18.5 11h1.7M4.5 4.5l1.2 1.2M16.3 16.3l1.2 1.2M4.5 17.5l1.2-1.2M16.3 5.7l1.2-1.2" />
        </g>
      </svg>
    </button>
  );
}
