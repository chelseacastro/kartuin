// Card rates and the miles calculation. No UI in here, so tests/miles.test.mjs can run it directly.
// Every rate comes from a bank or airline page listed in `sources`; `checked` is the day it was read.

import type { Category, Spending } from './spending';

export const CHECKED = '1 January 2027';

export type SpendId = 'everyday' | 'boosted' | 'nearby' | 'overseas' | 'low';
export type ProgramId = 'krisflyer' | 'garuda' | 'bonvoy' | 'accor';

export interface SpendType {
  id: SpendId;
  label: string;
  /** Points earned for every `per` rupiah. */
  points: number;
  per: number;
}

export interface Swap {
  /** `points` card points become `miles` in the program. */
  points: number;
  miles: number;
  /** Smallest swap the bank allows, in card points. */
  minPoints?: number;
  /** Swaps only come in multiples of this many card points. */
  stepPoints?: number;
  /** Above this many card points a year, each point is worth `factor` as much. */
  yearCap?: { points: number; factor: number };
}

export interface Source {
  label: string;
  url: string;
}

export interface Card {
  id: string;
  name: string;
  pointName: string;
  spend: SpendType[];
  /** Which row of `spend` a spending type falls in. Left out means "everyday", null means it earns nothing. */
  where?: Partial<Record<Category, SpendId | null>>;
  /** Most spending of one type that earns in a month, in rupiah. */
  spendCap?: Partial<Record<Category, number>>;
  /** A rate change the bank has announced. `oldPer` replaces `per` until `from` (YYYY-MM-DD). */
  change?: { from: string; fromText: string; oldPer: number };
  /** Extra points a month, lowest level first. Only the highest level reached is paid. `over` means exactly `minSpend` is not enough. */
  bonus?: { minSpend: number; points: number; over?: boolean }[];
  /** Under this monthly total, every rate is multiplied by `factor`. */
  lowSpend?: { below: number; factor: number };
  /** Months until card points expire. Left out when the bank's page doesn't say. */
  expiryMonths?: number;
  swaps: Partial<Record<ProgramId, Swap>>;
  catch: { title: string; detail: string };
  notes: string[];
  sources: Source[];
}

export interface Goal {
  id: string;
  /** Finishes the sentence "About 14 months like this gets you ...". */
  text: string;
  option: string;
  miles: number;
}

export interface Program {
  name: string;
  unit: string;
  goals: Goal[];
  goalNote: string;
  link: { label: string; url: string };
  source: Source;
}

export const PROGRAMS: Record<ProgramId, Program> = {
  krisflyer: {
    name: 'KrisFlyer',
    unit: 'KrisFlyer miles',
    goals: [
      { id: 'sin', option: 'Singapore', text: 'a one-way flight from Jakarta to Singapore', miles: 8000 },
      { id: 'jp', option: 'Japan', text: 'a one-way flight from Jakarta to Japan', miles: 27000 },
      { id: 'eu', option: 'Europe', text: 'a one-way flight from Jakarta to Europe', miles: 46000 },
    ],
    goalNote: 'economy, plus taxes',
    link: {
      label: 'See flights on KrisFlyer',
      url: 'https://www.singaporeair.com/krisflyer/miles/miles-calculator?calculator=redeemMiles',
    },
    source: {
      label: 'Singapore Airlines award chart, from 1 November 2025 (copy on Mainly Miles)',
      url: 'https://mainlymiles.com/wp-content/uploads/2026/10/SQ-KF-Award-Chart-2026.pdf',
    },
  },
  garuda: {
    name: 'GarudaMiles',
    unit: 'GarudaMiles',
    goals: [
      { id: 'yog', option: 'Yogyakarta', text: 'a one-way flight from Jakarta to Yogyakarta', miles: 10500 },
      { id: 'dps', option: 'Bali', text: 'a one-way flight from Jakarta to Bali', miles: 17900 },
      { id: 'sin', option: 'Singapore', text: 'a one-way flight from Jakarta to Singapore', miles: 14500 },
      { id: 'hnd', option: 'Tokyo', text: 'a one-way flight from Jakarta to Tokyo', miles: 35000 },
    ],
    goalNote: 'economy, plus taxes; can cost more on holidays',
    link: {
      label: 'See flight prices from Garuda',
      url: 'https://www.garuda-indonesia.com/static/content/dam/garuda/files/pdf/garudamiles/MilesRedemptionTable-1Apr2026.pdf',
    },
    source: {
      label: 'Garuda Indonesia redemption table, from 1 April 2026',
      url: 'https://www.garuda-indonesia.com/static/content/dam/garuda/files/pdf/garudamiles/MilesRedemptionTable-1Apr2026.pdf',
    },
  },
  bonvoy: {
    name: 'Marriott Bonvoy',
    unit: 'Bonvoy points',
    goals: [{ id: 'night', option: 'Hotel night', text: 'a night at a hotel that costs 20,000 points', miles: 20000 }],
    goalNote: 'hotel prices in points change by date',
    link: { label: 'See hotels on Marriott', url: 'https://www.marriott.com/loyalty/redeem.mi' },
    source: {
      label: 'Mandiri uses a 20,000-point night as its welcome gift',
      url: 'https://www.mandirikartukredit.com/produk/mandiri-marriott-bonvoy-card',
    },
  },
  accor: {
    name: 'ALL Accor',
    unit: 'ALL Accor points',
    goals: [{ id: 'eur40', option: '€40 off', text: '€40 off a stay with Accor', miles: 2000 }],
    goalNote: '1,000 points are worth €20',
    link: { label: 'See hotels on ALL Accor', url: 'https://all.accor.com/' },
    source: {
      label: 'Accor page for CIMB Niaga cards',
      url: 'https://all.accor.com/a/en/loyalty-program/payment-cards-cimb.html',
    },
  },
};

const BCA_NOTICE: Source = {
  label: 'BCA notice, 17 November 2026',
  url: 'https://www.bca.co.id/id/informasi/news-and-features/2026/11/16/13/15/penyesuaian-earning-rate-kartu-kredit-bca-singapore-airlines',
};
const BCA_RULES: Source = { label: 'BCA reward rules', url: 'https://www.bca.co.id/id/Individu/produk/Reward-BCA' };
const BCA_NOTES = [
  "The monthly bonus is counted here. It runs per billing month, and payments that earn nothing don't count towards it.",
  'Spending overseas earns the same rate.',
  'The billing month, what counts towards the bonus and the overseas rate come from a cardholder, not from BCA.',
  'Electricity, water, gas, tax, BPJS, donations and cash advances earn nothing.',
];

const CIMB_NOTES = [
  'Instalments, cash advances and bills paid in the OCTO app earn nothing.',
  'Spending above twice your credit limit earns nothing.',
];

export const CARDS: Card[] = [
  {
    id: 'bca-signature',
    name: 'BCA KrisFlyer Signature',
    pointName: 'miles',
    spend: [{ id: 'everyday', label: 'Card spending', points: 1, per: 17500 }],
    where: { bills: null },
    bonus: [{ minSpend: 20000000, points: 1000 }],
    change: { from: '2027-01-05', fromText: '5 January', oldPer: 13500 },
    swaps: { krisflyer: { points: 1, miles: 1 } },
    catch: { title: 'Pays less since 5 January', detail: 'A mile used to cost Rp13,500. Now it costs Rp17,500.' },
    notes: BCA_NOTES,
    sources: [BCA_NOTICE, { label: 'BCA card page', url: 'https://www.bca.co.id/id/individu/produk/Kartu-Kredit/Sq-Visa-Signature' }, BCA_RULES],
  },
  {
    id: 'bca-infinite',
    name: 'BCA KrisFlyer Infinite',
    pointName: 'miles',
    spend: [{ id: 'everyday', label: 'Card spending', points: 1, per: 14000 }],
    where: { bills: null },
    bonus: [{ minSpend: 20000000, points: 1000 }, { minSpend: 50000000, points: 2000 }],
    change: { from: '2027-01-05', fromText: '5 January', oldPer: 10800 },
    swaps: { krisflyer: { points: 1, miles: 1 } },
    catch: { title: 'Pays less since 5 January', detail: 'A mile used to cost Rp10,800. Now it costs Rp14,000.' },
    notes: BCA_NOTES,
    sources: [BCA_NOTICE, { label: 'BCA card page', url: 'https://www.bca.co.id/id/individu/produk/Kartu-Kredit/Sq-Visa-infinite' }, BCA_RULES],
  },
  {
    id: 'maybank-platinum',
    name: 'Maybank Visa Platinum',
    pointName: 'TREATS points',
    expiryMonths: 12,
    spend: [
      { id: 'everyday', label: 'Everyday spending', points: 1, per: 20000 },
      { id: 'boosted', label: 'Online, restaurants and supermarkets', points: 3, per: 20000 },
    ],
    where: { groceries: 'boosted', dining: 'boosted', online: 'boosted', subscriptions: 'boosted' },
    spendCap: { bills: 10000000 },
    swaps: {
      krisflyer: { points: 1, miles: 1, minPoints: 20000, yearCap: { points: 200000, factor: 1 / 3 } },
      garuda: { points: 1, miles: 1, minPoints: 20000, yearCap: { points: 200000, factor: 1 / 3 } },
    },
    catch: { title: 'Paying by QR earns nothing', detail: "Tax, customs and BPJS don't count either." },
    notes: [
      'After 200,000 points a year to one airline, three points make one mile.',
      'Electricity and water count up to Rp10 million a month. We use that limit for all bills.',
      'Points expire after 12 months.',
      'Each swap costs Rp20,000.',
      'On your birthday the card earns 10 points per Rp20,000. That is not counted here.',
      "Maybank changes other cards on 1 February 2027. Its notice doesn't name Visa Platinum.",
    ],
    sources: [{ label: 'Maybank TREATS page, rules from 1 January 2026', url: 'https://www.maybank.co.id/en/creditcard/treatspoint-jan-2026' }],
  },
  {
    id: 'mandiri-prioritas',
    name: 'Mandiri Prioritas',
    pointName: "Livin'poin",
    expiryMonths: 24,
    spend: [
      { id: 'everyday', label: 'Everyday spending', points: 3, per: 20000 },
      { id: 'overseas', label: 'Overseas', points: 4, per: 20000 },
      { id: 'low', label: 'Transport, fuel, school and insurance', points: 1, per: 100000 },
    ],
    where: { fuel: 'low', transport: 'low', bills: null, nearby: 'overseas', overseas: 'overseas' },
    swaps: {
      // The bank's limit is 25,000 points a month.
      krisflyer: { points: 1, miles: 1, minPoints: 10000, stepPoints: 1000, yearCap: { points: 300000, factor: 1 / 3 } },
      garuda: { points: 1, miles: 1, minPoints: 10000, stepPoints: 1000, yearCap: { points: 300000, factor: 1 / 3 } },
    },
    catch: { title: "Swap on Mandiri's card website", detail: "The Livin' app takes five points for a KrisFlyer mile. The website takes one." },
    notes: [
      'One point makes one mile for the first 25,000 points a month, across all airlines. After that, three points make one mile.',
      'Points expire after two years.',
      "Transport, fuel, school, insurance and QR in the Livin' app pay far less.",
      'Electricity, tax, donations and instalments earn nothing.',
      'Airline tickets might count as transport, which earns less. Mandiri does not say.',
    ],
    sources: [
      { label: "Mandiri Livin'poin page", url: 'https://www.mandirikartukredit.com/livinpoin' },
      { label: 'KrisFlyer swap on the card website', url: 'https://www.mandirikartukredit.com/livinpoin/redeem/krisflyer' },
      { label: 'GarudaMiles swap on the card website', url: 'https://www.mandirikartukredit.com/livinpoin/redeem/garudamiles' },
      { label: "KrisFlyer swap in the Livin' app", url: 'https://www.bankmandiri.co.id/livinpoin-krisflyer' },
      { label: 'How long points last', url: 'https://www.bankmandiri.co.id/loyalty-reward-livin-poin' },
    ],
  },
  {
    id: 'mandiri-bonvoy',
    name: 'Mandiri Marriott Bonvoy',
    pointName: 'Bonvoy points',
    spend: [
      { id: 'everyday', label: 'Everyday spending', points: 3, per: 20000 },
      { id: 'boosted', label: 'Marriott hotels, flights and overseas', points: 5, per: 20000 },
    ],
    bonus: [{ minSpend: 30000000, points: 2500, over: true }],
    where: { fuel: null, transport: null, bills: null, flights: 'boosted', nearby: 'boosted', overseas: 'boosted' },
    swaps: { bonvoy: { points: 1, miles: 1 } },
    catch: { title: 'Transport, fuel and bills earn nothing', detail: 'School, insurance, tax and paying by QR are out too.' },
    notes: [
      'Spend more than Rp30 million in one billing month and Mandiri adds 2,500 points. That is counted here.',
      'Only spending on the main card counts towards that bonus.',
      'Donations, property and instalments earn nothing.',
    ],
    sources: [
      { label: 'Mandiri card page', url: 'https://www.mandirikartukredit.com/produk/mandiri-marriott-bonvoy-card' },
      { label: 'Mandiri terms, 13 February 2026', url: 'https://www.mandirikartukredit.com/artikel/syarat-dan-ketentuan-marriott-bonvoy-mandiri-kartu-kredit' },
    ],
  },
  {
    id: 'uob-privimiles',
    name: 'UOB PRIVIMiles',
    pointName: 'miles',
    expiryMonths: 24,
    spend: [
      { id: 'everyday', label: 'In rupiah', points: 1, per: 12000 },
      { id: 'nearby', label: 'Singapore, Malaysia, Thailand, Vietnam', points: 1, per: 4500 },
      { id: 'overseas', label: 'Other foreign currencies', points: 1, per: 7500 },
    ],
    where: { bills: null, nearby: 'nearby', overseas: 'overseas' },
    spendCap: { fuel: 10000000 },
    // UOB counts 12 points as one mile: 60,000 points a block, 5,000 miles.
    swaps: {
      krisflyer: { points: 1, miles: 1, minPoints: 5000, stepPoints: 5000 },
      garuda: { points: 1, miles: 1, minPoints: 5000, stepPoints: 5000 },
    },
    catch: { title: 'Bills, tax and donations earn nothing', detail: 'Electricity, water, phone bills and BPJS are out too.' },
    notes: [
      'You can only swap 5,000 miles at a time, and points expire after two years.',
      'Fuel counts up to Rp10 million a month.',
      'Instalments and cash withdrawals earn nothing.',
    ],
    sources: [
      { label: 'UOB card page', url: 'https://www.uob.co.id/personal/cards/privimiles.page' },
      { label: 'UOB rewards page', url: 'https://www.uob.co.id/personal/cards/rewards.page' },
    ],
  },
  {
    id: 'cimb-accor-world',
    name: 'CIMB Accor World',
    pointName: 'ALL points',
    spend: [
      { id: 'everyday', label: 'Everyday spending', points: 2.5, per: 50000 },
      { id: 'overseas', label: 'Overseas and Accor hotels', points: 7.5, per: 50000 },
    ],
    where: { nearby: 'overseas', overseas: 'overseas' },
    swaps: { accor: { points: 1, miles: 1 } },
    catch: { title: 'Paying by QR earns nothing', detail: 'Points come per full Rp50,000, so small payments lose out.' },
    notes: CIMB_NOTES,
    sources: [
      { label: 'CIMB Niaga card page', url: 'https://www.cimbniaga.co.id/id/personal/kartu-kredit/world-all-accor-live-limitless' },
    ],
  },
  {
    id: 'cimb-accor-platinum',
    name: 'CIMB Accor Platinum',
    pointName: 'ALL points',
    spend: [
      { id: 'everyday', label: 'Everyday spending', points: 1, per: 50000 },
      { id: 'overseas', label: 'Overseas and Accor hotels', points: 2.5, per: 50000 },
    ],
    where: { nearby: 'overseas', overseas: 'overseas' },
    swaps: { accor: { points: 1, miles: 1 } },
    catch: { title: 'Paying by QR earns nothing', detail: 'Points come per full Rp50,000, so small payments lose out.' },
    notes: CIMB_NOTES,
    sources: [
      { label: 'CIMB Niaga card page', url: 'https://www.cimbniaga.co.id/id/personal/kartu-kredit/platinum-all-accor-live-limitless' },
    ],
  },
  {
    id: 'danamon-jcb',
    name: 'Danamon JCB Precious',
    pointName: 'D-Points',
    expiryMonths: 36,
    spend: [{ id: 'everyday', label: 'Card spending, from Rp1.5 million a month', points: 3, per: 2500 }],
    lowSpend: { below: 1500000, factor: 1 / 3 },
    bonus: [{ minSpend: 10000000, points: 8000 }],
    where: { bills: null, fuel: null },
    swaps: {
      krisflyer: { points: 20, miles: 1, minPoints: 10000 },
      garuda: { points: 15, miles: 1, minPoints: 7500 },
    },
    catch: { title: 'Best with Rp50 million at Danamon', detail: 'Keep less there and you earn 2.5 points per Rp2,500, not 3.' },
    notes: [
      'We assume you keep Rp50 million at Danamon, which also waives the Rp800,000 yearly fee.',
      'Below Rp1.5 million a month you earn 1 point per Rp2,500.',
      'Spend Rp10 million in a month and Danamon adds 8,000 points. That is counted here.',
      'QR payments, insurance, instalments and cash advances earn nothing.',
      "Bills and fuel earn nothing since 1 June 2026, according to Danamon's D-Point terms and card reviewers.",
      'Spending above your credit limit earns fewer points. We cannot see your limit, so that is not counted here.',
      'Points expire three years after you earn them.',
      'The KrisFlyer swap rate, the smallest swap and the rate below Rp1.5 million come from card reviewers, not from Danamon.',
    ],
    sources: [
      { label: 'Danamon JCB Precious rate sheet, 19 May 2026', url: 'https://www.danamon.co.id/-/media/ALL-CONTENT-PERSONAL-BANKING/Kartu-Kredit/RIPLAY/200526/final/ID-RIPLAY-UMUM-JCB.pdf' },
      { label: 'Danamon D-Point terms: expiry, and what earns nothing', url: 'https://www.danamon.co.id/Personal/Lainnya/Syarat-dan-Ketentuan-Baru-D-Point' },
      { label: 'GarudaMiles swap rate: Garuda Indonesia', url: 'https://www.garuda-indonesia.com/static/id/garudamiles/perolehan-miles/perbankan-dan-keuangan/Bank-Partner.html' },
      { label: 'KrisFlyer swap rate: My Credit Cards Journey, 11 November 2026', url: 'https://www.mycreditcardsjourney.com/artikel/review-danamon-jcb-precious' },
    ],
  },
];

export type Amounts = Partial<Record<SpendId, number>>;

export interface Result {
  total: number;
  cardPoints: number;
  bonusPoints: number;
  /** Miles or hotel points a month, before rounding. */
  miles: number;
  /** Same spending before an announced rate change, or null when there is none still ahead. */
  milesBeforeChange: number | null;
  /** Points run out before the smallest swap is reached, so the goal never comes at this pace. */
  expiresFirst: boolean;
  /** Months until the goal, or null when nothing is earned or the points expire first. */
  months: number | null;
  /** Miles you have to swap, when the bank's smallest swap or its steps make that more than the goal needs. */
  swapMiles: number | null;
}

const lowFactor = (card: Card, total: number) => (card.lowSpend && total < card.lowSpend.below ? card.lowSpend.factor : 1);

// Rounds away float noise, so 8,000 miles at 571.43 a month is 14 months and not 15.
const ceil = (n: number) => Math.ceil(n - 1e-6);

function toMiles(points: number, swap: Swap): number {
  let usable = points;
  if (swap.yearCap) {
    const monthCap = swap.yearCap.points / 12;
    usable = Math.min(points, monthCap) + Math.max(0, points - monthCap) * swap.yearCap.factor;
  }
  return (usable * swap.miles) / swap.points;
}

/** `today` is YYYY-MM-DD. A change still ahead is already used for the main number, and the old one is shown beside it. */
export function calculate(card: Card, amounts: Amounts, programId: ProgramId, goal: Goal, today: string): Result {
  const swap = card.swaps[programId];
  if (!swap) throw new Error(`${card.name} has no swap to ${programId}`);
  const amount = (s: SpendType) => amounts[s.id] ?? 0;
  const total = card.spend.reduce((sum, s) => sum + amount(s), 0);
  const bonusPoints = card.bonus?.findLast(b => (b.over ? total > b.minSpend : total >= b.minSpend))?.points ?? 0;
  const cardPoints = card.spend.reduce((sum, s) => sum + (amount(s) / s.per) * s.points, 0) * lowFactor(card, total) + bonusPoints;
  const miles = toMiles(cardPoints, swap);
  const changeAhead = card.change !== undefined && today < card.change.from;
  const milesBeforeChange = changeAhead ? toMiles(total / card.change!.oldPer + bonusPoints, swap) : null;
  const minMiles = swap.minPoints ? (swap.minPoints * swap.miles) / swap.points : 0;
  const stepMiles = swap.stepPoints ? (swap.stepPoints * swap.miles) / swap.points : 0;
  const needed = Math.max(minMiles, stepMiles ? ceil(goal.miles / stepMiles) * stepMiles : goal.miles);
  const expiresFirst = miles > 0 && !!card.expiryMonths && !!swap.minPoints && cardPoints * card.expiryMonths < swap.minPoints - 1e-6;
  const months = miles > 0 && !expiresFirst ? ceil(needed / miles) : null;
  return { total, cardPoints, bonusPoints, miles, milesBeforeChange, expiresFirst, months, swapMiles: needed > goal.miles ? needed : null };
}

export interface Row {
  type: Category;
  spent: number;
  /** The part that earns, when a monthly limit is lower than what was spent. */
  counted?: number;
  /** Miles or hotel points a month. 0 means this spending earns nothing. */
  earned: number;
}

/** Sorts someone's spending into the rows a card pays for. */
export function sortSpending(card: Card, spending: Spending, programId: ProgramId) {
  const swap = card.swaps[programId]!;
  const entries = (Object.entries(spending) as [Category, number][]).filter(([, spent]) => spent > 0);
  const amounts: Amounts = {};
  const rows: Row[] = entries.map(([type, spent]) => {
    const mapped = card.where?.[type];
    const id = mapped === undefined ? 'everyday' : mapped;
    const rate = card.spend.find(s => s.id === id);
    if (!rate) return { type, spent, earned: 0 };
    const counted = Math.min(spent, card.spendCap?.[type] ?? Infinity);
    amounts[rate.id] = (amounts[rate.id] ?? 0) + counted;
    return { type, spent, counted: counted < spent ? counted : undefined, earned: ((counted / rate.per) * rate.points * swap.miles) / swap.points };
  });
  const factor = lowFactor(card, Object.values(amounts).reduce((sum, n) => sum + n, 0));
  return { amounts, rows: rows.map(row => ({ ...row, earned: row.earned * factor })) };
}
