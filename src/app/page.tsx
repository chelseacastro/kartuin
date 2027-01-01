import type { Metadata } from 'next';
import { connection } from 'next/server';
import { bricolage } from './font';
import Kartuin from './Kartuin';

export const metadata: Metadata = {
  title: 'kartu.in: miles or cashback, which card pays you more?',
  description: 'See the miles or cashback an Indonesian credit card gives you for what you spend each month.',
};

export default async function Page() {
  // Rates change on fixed dates, so the page needs today's date and not the day it was built.
  await connection();
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
  return (
    <div className={bricolage.className}>
      <Kartuin today={today} />
    </div>
  );
}
