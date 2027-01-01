import test from 'node:test';
import assert from 'node:assert/strict';
import { CARDS, PROGRAMS, calculate, sortSpending } from '../src/app/miles.ts';
import { CASHBACK_CARDS, calculateCashback } from '../src/app/cashback.ts';
import { CATEGORIES } from '../src/app/spending.ts';

const card = id => CARDS.find(c => c.id === id);
const run = (id, amounts, program, goal = 0, today = '2027-01-01') =>
  calculate(card(id), amounts, program, PROGRAMS[program].goals[goal], today);
const M = 1_000_000;

test('BCA Signature: new rate, old rate beside it, 14 months to Singapore', () => {
  const r = run('bca-signature', { everyday: 10 * M }, 'krisflyer');
  assert.equal(Math.floor(r.miles), 571);
  assert.equal(Math.round(r.milesBeforeChange), 741);
  assert.equal(r.months, 14);
});
test('BCA: the old rate disappears on the day of the change', () => {
  assert.notEqual(run('bca-signature', { everyday: M }, 'krisflyer', 0, '2027-01-04').milesBeforeChange, null);
  assert.equal(run('bca-signature', { everyday: M }, 'krisflyer', 0, '2027-01-05').milesBeforeChange, null);
});
test('BCA Infinite: Rp10 million is 714 miles', () =>
  assert.equal(Math.floor(run('bca-infinite', { everyday: 10 * M }, 'krisflyer').miles), 714));
test('Maybank: three points online, then a third of the value past 200,000 points a year', () => {
  assert.equal(run('maybank-platinum', { everyday: 2 * M, boosted: 2 * M }, 'krisflyer').miles, 400);
  const r = run('maybank-platinum', { boosted: 200 * M }, 'krisflyer');
  assert.ok(Math.abs(r.miles - (200000 / 12 + (30000 - 200000 / 12) / 3)) < 1e-6);
});
test('Maybank: the 20,000 point minimum decides the wait for Singapore', () => {
  const r = run('maybank-platinum', { boosted: 12 * M }, 'krisflyer');
  assert.equal(r.firstSwapMiles, 20000);
  assert.equal(r.months, 12);
});
test('Points that expire before the smallest swap never become a flight', () => {
  const slow = run('maybank-platinum', { boosted: 10 * M }, 'krisflyer');
  assert.equal(slow.expiresFirst, true);
  assert.equal(slow.months, null);
  assert.equal(run('bca-signature', { everyday: 0.5 * M }, 'krisflyer').expiresFirst, false);
});
test('Mandiri Prioritas: 5 points a KrisFlyer mile, 3 a GarudaMile', () => {
  assert.equal(run('mandiri-prioritas', { everyday: 10 * M }, 'krisflyer').miles, 300);
  assert.equal(run('mandiri-prioritas', { everyday: 10 * M }, 'garuda').miles, 500);
  assert.equal(run('mandiri-prioritas', { low: 10 * M }, 'krisflyer').miles, 20);
});
test('Bonvoy: bonus starts exactly at Rp30 million', () => {
  assert.equal(run('mandiri-bonvoy', { everyday: 29.5 * M }, 'bonvoy').miles, 4425);
  assert.equal(run('mandiri-bonvoy', { everyday: 30 * M }, 'bonvoy').miles, 7000);
});
test('UOB and CIMB', () => {
  assert.equal(run('uob-privimiles', { everyday: 12 * M, nearby: 4.5 * M, overseas: 7.5 * M }, 'krisflyer').miles, 3000);
  assert.equal(run('cimb-accor-world', { everyday: 10 * M }, 'accor').miles, 500);
  assert.equal(run('cimb-accor-platinum', { everyday: 10 * M }, 'accor').miles, 200);
});
test('No spending means no months, not infinity', () => assert.equal(run('bca-signature', {}, 'krisflyer').months, null));
const sorted = (id, spending, program) => sortSpending(card(id), spending, program);
test('Spending types land in the right row', () => {
  assert.deepEqual(sorted('maybank-platinum', { groceries: M, fuel: M }, 'krisflyer').amounts, { boosted: M, everyday: M });
  assert.deepEqual(sorted('mandiri-prioritas', { transport: M, overseas: M, bills: M }, 'krisflyer').amounts, { low: M, overseas: M });
  assert.equal(sorted('uob-privimiles', { bills: M }, 'krisflyer').rows[0].earned, 0);
});
test('Danamon JCB: bonus from Rp10 million, less below Rp1.5 million, no bills or fuel', () => {
  // PinterPoin works out Rp10,000 a KrisFlyer mile and Rp7,500 a GarudaMile at Rp10 million.
  assert.equal(run('danamon-jcb', { everyday: 10 * M }, 'krisflyer').miles, 1000);
  assert.equal(Math.round((10 * M) / run('danamon-jcb', { everyday: 10 * M }, 'garuda').miles), 7500);
  assert.equal(run('danamon-jcb', { everyday: 1.5 * M }, 'krisflyer').miles, 90);
  assert.ok(Math.abs(run('danamon-jcb', { everyday: M }, 'krisflyer').miles - 20) < 1e-9);
  const r = sorted('danamon-jcb', { dining: M, bills: M, fuel: M }, 'krisflyer');
  assert.deepEqual(r.rows.map(x => Math.round(x.earned)), [20, 0, 0]);
});
test('The rows add up to the total for every miles card', () => {
  const spending = Object.fromEntries(CATEGORIES.map((t, i) => [t, (i + 1) * 100_000]));
  for (const c of CARDS) for (const p of Object.keys(c.swaps)) {
    const { amounts, rows } = sortSpending(c, spending, p);
    const total = calculate(c, amounts, p, PROGRAMS[p].goals[0], '2027-01-01').miles;
    assert.ok(Math.abs(rows.reduce((t, r) => t + r.earned, 0) - total) < 1e-6, c.id + p);
  }
});
const back = (id, spending) => calculateCashback(CASHBACK_CARDS.find(c => c.id === id), spending);
test("HSBC: the three examples in the bank's own terms", () => {
  assert.equal(back('hsbc-live', { dining: 1.5 * M, groceries: 1.5 * M, fashion: 2 * M }).cashback, 100_000);
  assert.equal(back('hsbc-live', { dining: 3 * M, groceries: 3 * M, fashion: 4 * M }).cashback, 500_000);
  assert.equal(back('hsbc-live', { dining: 0.8 * M, groceries: 0.2 * M }).cashback, 0);
});
test('HSBC: 5% starts exactly at Rp7 million, and the cap holds', () => {
  assert.equal(back('hsbc-live', { dining: 7 * M }).cashback, 350_000);
  assert.equal(back('hsbc-live', { dining: 30 * M }).cashback, 500_000);
  assert.ok(back('hsbc-live', { dining: 6.5 * M, bills: 5 * M }).cashback === 130_000);
});
test('OCBC: tiers and the two separate limits', () => {
  assert.equal(back('ocbc-nyala', { online: M, other: 1.4 * M }).cashback, 0);
  assert.equal(back('ocbc-nyala', { online: M, other: 4 * M }).cashback, 30_000);
  assert.equal(back('ocbc-nyala', { online: 3 * M, other: 3 * M }).cashback, 100_000);
  assert.equal(back('ocbc-nyala', { online: 3 * M, subscriptions: 2 * M, other: M }).cashback, 200_000);
});
test('DBS pays 5% online up to Rp300,000', () => {
  assert.equal(back('dbs-live-fresh', { online: 2 * M, groceries: 5 * M }).cashback, 100_000);
  assert.equal(back('dbs-live-fresh', { online: 9 * M }).cashback, 300_000);
});
test('UOB TMRW: best three categories, cap, and nothing below Rp50,000', () => {
  assert.equal(back('uob-tmrw', { dining: M, groceries: M, fuel: M, transport: 0.5 * M }).cashback, 181_000);
  assert.equal(back('uob-tmrw', { dining: 0.5 * M }).cashback, 0);
  assert.equal(back('uob-tmrw', { dining: 9 * M }).cashback, 200_000);
});
test('Cashback rows add up to the total', () => {
  const spending = Object.fromEntries(CATEGORIES.map(t => [t, 2 * M]));
  for (const c of CASHBACK_CARDS) {
    const r = calculateCashback(c, spending);
    assert.ok(Math.abs(r.rows.reduce((t, x) => t + x.earned, 0) - r.cashback) < 1e-6 && r.cashback > 0, c.id);
  }
});
test('Every card has an everyday row, a program, a source and no em dash', () => {
  for (const c of CARDS) {
    assert.ok(c.spend.some(s => s.id === 'everyday') && Object.keys(c.swaps).length && c.sources.length, c.id);
  }
  assert.ok(!JSON.stringify([CARDS, PROGRAMS, CASHBACK_CARDS]).includes('\u2014'));
});
