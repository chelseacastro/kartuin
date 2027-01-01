import styles from './kartuin.module.css';

/** A credit card with a boarding pass behind it. The tab icons (icon.svg, favicon.ico, apple-icon.png) are the same drawing on a black tile. */
export default function Logo() {
  return (
    <svg className={styles.logo} viewBox="0 0 100 100" width="34" height="34" aria-hidden="true">
      <mask id="logo-gap">
      <rect width="100" height="100" fill="#fff"/>
      <rect x="4" y="45" width="82" height="50" rx="9" fill="#000" stroke="#000" strokeWidth="8"/>
      </mask>
      <clipPath id="logo-ticket">
      <path d="M23 7H81A9 9 0 0 1 90 16V18.5A6.5 6.5 0 0 0 90 31.5V58A9 9 0 0 1 81 67H23A9 9 0 0 1 14 58V31.5A6.5 6.5 0 0 0 14 18.5V16A9 9 0 0 1 23 7Z"/>
      </clipPath>
      <g mask="url(#logo-gap)">
      <g className={styles.logoTicket}>
      <g transform="rotate(7 52 37)">
      <g clipPath="url(#logo-ticket)">
      <rect x="-20" y="-20" width="140" height="45" fill="#ff7a5c"/>
      <rect x="-20" y="25" width="140" height="100" fill="var(--logo-paper)"/>
      </g>
      </g>
      </g>
      </g>
      <rect x="4" y="45" width="82" height="50" rx="9" fill="#35bfab"/>
      <rect x="15" y="54" width="18" height="12" rx="3.5" fill="#0b1513"/>
      <path d="M19 82H50" stroke="#0b1513" strokeWidth="6.5" strokeLinecap="round"/>
    </svg>
  );
}
