import styles from './kartuin.module.css';

/** Ribbon colours per bank, left to right, so cards are easy to tell apart without using the bank's own art. */
const COLORS: Record<string, [string, string, string]> = {
  bca: ['#ff7a5c', '#ffc07a', '#1fa08f'],
  maybank: ['#ffd25c', '#f0a63a', '#a8693a'],
  mandiri: ['#4f8fe0', '#7cc4d8', '#ffc94d'],
  uob: ['#6b7fe0', '#a88be0', '#ef7f8c'],
  cimb: ['#e0566b', '#e99a7a', '#d8c08a'],
  danamon: ['#ffc53d', '#ff9226', '#c8502a'],
  hsbc: ['#f0605a', '#f5a3a0', '#e9e2d4'],
  dbs: ['#ff6b57', '#ffa26b', '#ffd98a'],
  ocbc: ['#ff8a4c', '#f2608a', '#9a6be0'],
};

const f = (n: number) => n.toFixed(1);

/** `id` starts with the bank's name. `place` keeps gradient ids unique when a card is drawn twice on one page. */
export default function Ribbon({ id, place = '' }: { id: string; place?: string }) {
  const gradient = `ribbon-${place}${id}`;
  return (
    <svg className={styles.ribbon} viewBox="0 20 334 84" aria-hidden="true">
      <defs>
        <linearGradient id={gradient} gradientUnits="userSpaceOnUse" x1="0" x2="334">
          {COLORS[id.split('-')[0]].map((c, i) => <stop key={c} offset={i / 2} stopColor={c} />)}
        </linearGradient>
      </defs>
      <g fill="none" stroke={`url(#${gradient})`} strokeWidth="2.4">
        {Array.from({ length: 15 }, (_, i) => {
          const o = i * 2.1;
          return (
            <path
              key={i}
              style={{ animationDelay: `${i * 70}ms` }}
              opacity={(0.55 + 0.45 * Math.abs(Math.sin(i * 1.7))).toFixed(2)}
              d={`M0 ${f(66 + o * 0.9)}C50 ${f(44 + o)} 96 ${f(52 + o * 0.9)} 150 ${f(68 + o * 0.7)}S250 ${f(80 + o * 0.3)} 286 ${f(46 + o * 0.8)}S322 ${f(24 + o)} 334 ${f(26 + o)}`}
            />
          );
        })}
      </g>
    </svg>
  );
}
