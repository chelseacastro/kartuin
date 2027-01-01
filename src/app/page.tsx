import { connection } from 'next/server';
import Kartuin from './Kartuin';

export default async function Page() {
  // Rates change on fixed dates, so the page needs today's date and not the day it was built.
  await connection();
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' });
  return <Kartuin today={today} />;
}
