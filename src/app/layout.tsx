import type { Metadata } from 'next';
import { bricolage } from './font';
import './globals.css';

export const metadata: Metadata = {
  title: 'kartu.in: miles or cashback, which card pays you more?',
  description: 'See the miles or cashback an Indonesian credit card gives you for what you spend each month.',
};

// Runs before the first paint, so the page never flashes the wrong colours. ThemeButton.tsx saves the choice.
const THEME = `(() => {
  const light = matchMedia('(prefers-color-scheme: light)');
  const set = () => {
    let saved = null;
    try { saved = localStorage.getItem('theme'); } catch {}
    document.documentElement.dataset.theme = saved === 'light' || saved === 'dark' ? saved : light.matches ? 'light' : 'dark';
  };
  set();
  light.addEventListener('change', set);
})()`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: THEME }} /></head>
      <body className={bricolage.className}>{children}</body>
    </html>
  );
}
