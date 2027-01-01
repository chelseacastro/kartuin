import type { Metadata } from 'next';
import { bricolage } from './font';
import './globals.css';

export const metadata: Metadata = {
  title: 'kartu.in: miles or cashback, which card pays you more?',
  description: 'See the miles or cashback an Indonesian credit card gives you for what you spend each month.',
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className={bricolage.className}>{children}</body>
    </html>
  );
}
