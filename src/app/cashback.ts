// Cashback cards and their calculation. Same rule as miles.ts: bank pages only.
// Left out because we couldn't read the bank's own rules: PermataShoppingCard and BRI Easy Card.
// Left out because it depends on how many payments you make, not how much: UOB ONE.

import type { Source } from './miles';
import type { Category, Spending } from './spending';

interface Paid {
  /** Cashback per spending type before the monthly limit. */
  by: Partial<Record<Category, number>>;
  /** Cashback after any limit that covers only part of the spending. Left out means the sum of `by`. */
  total?: number;
  /** Why nothing is paid, or what we assumed. */
  message?: string;
}

export interface CashbackCard {
  id: string;
  name: string;
  /** Most the card pays a month. */
  cap: number;
  /** Less than this is not paid out at all. */
  minimum?: number;
  pay: (spending: Spending) => Paid;
  rates: { label: string; rate: string }[];
  catch: { title: string; detail: string };
  notes: string[];
  link: { label: string; url: string };
  sources: Source[];
}

const M = 1_000_000;
const sum = (values: (number | undefined)[]) => values.reduce<number>((t, v) => t + (v ?? 0), 0);
const entries = (s: Spending) => (Object.entries(s) as [Category, number][]).filter(([, v]) => v > 0);

export const CASHBACK_CARDS: CashbackCard[] = [
  {
    id: 'hsbc-live',
    name: 'HSBC Live+',
    cap: 500_000,
    pay: spending => {
      const counted = entries(spending).filter(([type]) => type !== 'bills');
      const total = sum(counted.map(([, v]) => v));
      if (total < 2 * M) return { by: {}, message: 'You need to spend at least Rp2 million a month. Bills are not counted.' };
      const best = total >= 7 * M ? 0.05 : 0.02;
      const top: Category[] = ['groceries', 'dining', 'fashion', 'subscriptions'];
      return { by: Object.fromEntries(counted.map(([type, v]) => [type, v * (top.includes(type) ? best : 0.002)])) };
    },
    rates: [
      { label: 'Groceries, eating out, clothes and beauty, subscriptions', rate: '5% if you spend Rp7 million or more, 2% from Rp2 million' },
      { label: 'Everything else', rate: '0.2% from Rp2 million' },
    ],
    catch: { title: 'Spend Rp7 million to get 5%', detail: 'Below that you get 2%. Online marketplaces only get 0.2%.' },
    notes: [
      "Payments through HSBC's Best Bill earn nothing, so we leave bills out.",
      'HSBC has agreed to move its personal banking in Indonesia to OCBC, so this card may change.',
    ],
    link: { label: 'See this card at HSBC', url: 'https://www.hsbc.co.id/credit-cards/products/live-plus/' },
    sources: [
      { label: 'HSBC cashback terms', url: 'https://www.hsbc.co.id/content/dam/hsbc/hbid/documents/en/cashback-terms-and-conditions.pdf' },
      { label: 'HSBC card page', url: 'https://www.hsbc.co.id/credit-cards/products/live-plus/' },
    ],
  },
  {
    id: 'uob-tmrw',
    name: 'UOB TMRW',
    cap: 200_000,
    minimum: 50_000,
    pay: spending => {
      const choices: Category[] = ['dining', 'groceries', 'transport', 'fashion', 'flights', 'fuel'];
      const picked = choices
        .filter(type => (spending[type] ?? 0) > 0)
        .sort((a, b) => spending[b]! - spending[a]!)
        .slice(0, 3);
      const counted = entries(spending).filter(([type]) => type !== 'bills');
      return { by: Object.fromEntries(counted.map(([type, v]) => [type, v * (picked.includes(type) ? 0.06 : 0.002)])) };
    },
    rates: [
      { label: 'Three categories you choose', rate: '6% if you finish the monthly tasks' },
      { label: 'Everything else', rate: '0.2%' },
    ],
    catch: { title: 'Needs four small tasks a month', detail: 'Pay two bills or top-ups, and make two QR payments in the TMRW app.' },
    notes: [
      'We assume you finish the tasks and choose the three categories you spend most on.',
      'The tasks you do this month unlock the 6% for next month.',
      'Without the tasks, restaurants, supermarkets and transport earn 1%.',
      'Less than Rp50,000 in a month is not paid out.',
      'Instalments, insurance and routine bills earn nothing.',
    ],
    link: { label: 'See this card at UOB', url: 'https://www.uob.co.id/personal/tmrw/product/credit-card.page' },
    sources: [
      { label: 'UOB TMRW card page', url: 'https://www.uob.co.id/personal/tmrw/product/credit-card.page' },
      { label: 'UOB TMRW help page', url: 'https://www.uob.co.id/personal-en/tmrw/help/using-credit-and-debit-card.page' },
    ],
  },
  {
    id: 'dbs-live-fresh',
    name: 'DBS Live Fresh',
    cap: 300_000,
    pay: spending => ({
      by: Object.fromEntries(entries(spending)
        .filter(([type]) => type === 'online' || type === 'subscriptions' || type === 'flights')
        .map(([type, v]) => [type, v * 0.05])),
      message: 'This card only pays for shopping online.',
    }),
    rates: [{ label: 'Anything you buy online', rate: '5%' }, { label: 'Everything else', rate: 'Nothing' }],
    catch: { title: 'You have to claim it every month', detail: 'Fill in the form DBS emails you before the 20th.' },
    notes: [
      'You also need five payments a month that are not online.',
      'We count marketplaces, subscriptions and flights as online.',
      'An extra card can earn up to Rp200,000 more. That is not counted here.',
    ],
    link: { label: 'See this card at DBS', url: 'https://www.dbs.id/id/digibank-id/kartu/kartu-digibank/digibank-live-fresh' },
    sources: [{
      label: 'DBS Live Fresh cashback terms',
      url: 'https://www.dbs.id/digibank/id/id/tnc/kartu-kredit/tnc-program-cashback-5p-transaksi-online-kartu-kredit-dbs-live-fresh.page',
    }],
  },
  {
    id: 'ocbc-nyala',
    name: 'OCBC Nyala Platinum',
    cap: 200_000,
    pay: spending => {
      const counted = sum(entries(spending).filter(([type]) => type !== 'bills' && type !== 'fuel').map(([, v]) => v));
      if (counted < 2.5 * M) return { by: {}, message: 'You need to spend at least Rp2.5 million a month. Bills and fuel are not counted.' };
      const [rate, limit] = counted > 5 * M ? [0.1, 100_000] : [0.03, 50_000];
      const subscriptions = spending.subscriptions ?? 0;
      const by = {
        online: (spending.online ?? 0) * rate,
        flights: (spending.flights ?? 0) * rate,
        // Subscriptions are online too, and earn the extra on top.
        subscriptions: subscriptions * rate * 2,
      };
      const online = Math.min(by.online + by.flights + subscriptions * rate, limit);
      return { by, total: online + Math.min(subscriptions * rate, limit), message: 'This card only pays for shopping online.' };
    },
    rates: [
      { label: 'Online', rate: '10% above Rp5 million, up to Rp100,000. 3% from Rp2.5 million, up to Rp50,000' },
      { label: 'Extra for Netflix, Spotify, Disney+ and similar', rate: 'The same again, with the same limits' },
    ],
    catch: { title: 'Only online spending earns', detail: 'And only if you spend at least Rp2.5 million a month.' },
    notes: [
      'Subscriptions paid through Google Play or the App Store do not get the extra.',
      'Bills, tax, school fees and fuel earn nothing and do not count towards the minimum.',
      'We count marketplaces, subscriptions and flights as online.',
    ],
    link: { label: 'See this card at OCBC', url: 'https://www.ocbc.id/id/individu/kartu-transaksi/kartu-kredit/ocbc-nyala-platinum' },
    sources: [{ label: 'OCBC card page', url: 'https://www.ocbc.id/id/individu/kartu-transaksi/kartu-kredit/ocbc-nyala-platinum' }],
  },
];

export interface CashbackResult {
  cashback: number;
  /** What it would be without the limits. */
  beforeLimit: number;
  rows: { type: Category; spent: number; earned: number }[];
  message?: string;
}

export function calculateCashback(card: CashbackCard, spending: Spending): CashbackResult {
  const paid = card.pay(spending);
  const beforeLimit = sum(Object.values(paid.by));
  const limited = Math.min(paid.total ?? beforeLimit, card.cap);
  const tooSmall = card.minimum !== undefined && limited < card.minimum;
  const cashback = tooSmall ? 0 : limited;
  // Shrink the rows too, so they still add up to the total shown.
  const scale = beforeLimit > 0 ? cashback / beforeLimit : 0;
  const message = cashback > 0 ? undefined
    : tooSmall && limited > 0 ? `That makes less than Rp${card.minimum!.toLocaleString('en-US')}, so nothing is paid out.`
    : paid.message;
  return {
    cashback, beforeLimit, message,
    rows: entries(spending).map(([type, spent]) => ({ type, spent, earned: (paid.by[type] ?? 0) * scale })),
  };
}
