'use client';

import { useRef, useState } from 'react';
import CardPicture from './CardPicture';
import { CASHBACK_CARDS, calculateCashback } from './cashback';
import type { CashbackCard, CashbackResult } from './cashback';
import { million, plural, rupiah, whole } from './format';
import type { Hunt } from './Kartuin';
import { CARDS, CHECKED, PROGRAMS, calculate, sortSpending } from './miles';
import type { Card, Goal, ProgramId, Result, Row, Source, SpendType } from './miles';
import Ribbon from './Ribbon';
import { SPENDING } from './spending';
import type { Spending } from './spending';
import Top from './Top';
import styles from './kartuin.module.css';

interface TicketProps {
  hunt: Hunt;
  cardIds: string[];
  spending: Spending;
  onHome: () => void;
  onChangeCards: () => void;
  onClear: () => void;
  onChangeSpending: () => void;
}

export default function Ticket({ hunt, cardIds, spending, onHome, onChangeCards, onClear, onChangeSpending }: TicketProps) {
  // Rates change on fixed dates in Jakarta. Read when the ticket opens, because the page itself was built earlier.
  const [today] = useState(() => new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jakarta' }));
  const [cardId, setCardId] = useState(cardIds[0]);
  const [wantedProgram, setWantedProgram] = useState<ProgramId>('krisflyer');
  const [goalId, setGoalId] = useState('sin');
  const [showWhy, setShowWhy] = useState(false);
  const ticket = useRef<HTMLElement>(null);

  const compared = cardIds.length < 2 ? [] : cardIds.map(id => {
    if (hunt === 'cashback') {
      const card = CASHBACK_CARDS.find(c => c.id === id)!;
      return { id, name: card.name, earns: rupiah(calculateCashback(card, spending).cashback), unit: 'back a month', lost: false };
    }
    const card = CARDS.find(c => c.id === id)!;
    const { program, result } = milesFor(card, spending, wantedProgram, goalId, today);
    return { id, name: card.name, earns: whole(result.miles), unit: `${program.unit} a month`, lost: result.expiresFirst };
  });
  const links = (
    <div className={styles.links}>
      <button className={styles.inline} onClick={onChangeSpending}>Change my spending</button>
      <button className={styles.inline} onClick={onChangeCards}>Change cards</button>
    </div>
  );
  const view = hunt === 'miles'
    ? milesView(CARDS.find(c => c.id === cardId)!, spending, wantedProgram, goalId, today, setWantedProgram, setGoalId, links)
    : cashbackView(CASHBACK_CARDS.find(c => c.id === cardId)!, spending, links);

  const turn = () => {
    setShowWhy(!showWhy);
    // The button sits at the bottom, so bring the top of the new page into view.
    if (ticket.current && ticket.current.getBoundingClientRect().top < 0) ticket.current.scrollIntoView();
  };

  return (
    <div className={styles.column}>
      <Top onHome={onHome} onBack={onChangeCards} />

      {compared.length > 0 && (
        <div className={styles.compared}>
          <fieldset className={styles.tabs}>
            <legend>Your cards side by side</legend>
            {compared.map(c => (
              <label key={c.id}>
                <input type="radio" name="card" checked={c.id === cardId} onChange={() => setCardId(c.id)} />
                <span>{c.name}<small>{c.lost ? 'Points expire before you can swap them' : c.unit}</small></span>
                <b data-lost={c.lost}>{c.earns}</b>
              </label>
            ))}
          </fieldset>
          <button className={styles.clear} onClick={onClear}>Clear all</button>
        </div>
      )}

      <section ref={ticket} className={styles.ticket} aria-label={view.name}>
        <div className={styles.art}>
          <h1>{view.name}</h1>
          <Ribbon id={cardId} />
          <CardPicture id={cardId} width={110} />
        </div>
        {/* A new key per side replays the short turn. */}
        <div key={showWhy ? 'why' : 'front'} className={styles.side}>{showWhy ? view.back : view.front}</div>
        <button className={styles.turn} onClick={turn}>
          {showWhy ? 'Back to my number' : 'Where this number comes from'}
        </button>
      </section>

      <a className={styles.go} href={view.link.url} target="_blank" rel="noopener noreferrer">{view.link.label}</a>
    </div>
  );
}

function milesFor(card: Card, spending: Spending, wanted: ProgramId, goalId: string, today: string) {
  const programIds = Object.keys(card.swaps) as ProgramId[];
  const programId = programIds.includes(wanted) ? wanted : programIds[0];
  const program = PROGRAMS[programId];
  const goal = program.goals.find(g => g.id === goalId) ?? program.goals[0];
  const { amounts, rows } = sortSpending(card, spending, programId);
  return { programId, program, goal, rows, result: calculate(card, amounts, programId, goal, today) };
}

function milesView(
  card: Card, spending: Spending, wanted: ProgramId, goalId: string, today: string,
  onProgram: (id: ProgramId) => void, onGoal: (id: string) => void, links: React.ReactNode,
) {
  const { programId, program, goal, rows, result } = milesFor(card, spending, wanted, goalId, today);
  return {
    name: card.name,
    link: program.link,
    front: (
      <MilesFront card={card} result={result} rows={rows} programId={programId} goal={goal}
        onProgram={onProgram} onGoal={onGoal} links={links} />
    ),
    back: <MilesBack card={card} programId={programId} />,
  };
}

function cashbackView(card: CashbackCard, spending: Spending, links: React.ReactNode) {
  const result = calculateCashback(card, spending);
  return {
    name: card.name,
    link: card.link,
    front: <CashbackFront card={card} result={result} links={links} />,
    back: <Back rates={card.rates} notes={card.notes} sources={card.sources} />,
  };
}

function Breakdown({ rows, show, links }: { rows: Row[]; show: (n: number) => string; links: React.ReactNode }) {
  return (
    <>
      <table className={styles.rows}>
        <caption>What each kind of spending earns</caption>
        <tbody>
          {rows.map(r => (
            <tr key={r.type}>
              <th scope="row">{SPENDING[r.type]}<small>{million(r.spent)}{r.counted !== undefined && `, only ${million(r.counted)} counts`}</small></th>
              <td data-nothing={r.earned <= 0}>{r.earned > 0 ? show(r.earned) : 'Nothing'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {links}
    </>
  );
}

interface MilesFrontProps {
  card: Card;
  result: Result;
  rows: Row[];
  programId: ProgramId;
  goal: Goal;
  onProgram: (id: ProgramId) => void;
  onGoal: (id: string) => void;
  links: React.ReactNode;
}

/** First page of a miles ticket: the answer. */
function MilesFront({ card, result, rows, programId, goal, onProgram, onGoal, links }: MilesFrontProps) {
  const program = PROGRAMS[programId];
  const programIds = Object.keys(card.swaps) as ProgramId[];
  const swap = card.swaps[programId]!;
  const smallest = ((swap.minPoints ?? 0) * swap.miles) / swap.points;
  const step = ((swap.stepPoints ?? 0) * swap.miles) / swap.points;
  const spent = rows.reduce((sum, r) => sum + r.spent, 0);

  // Up to three years is counted in months, longer in half years, so the bars stay countable.
  const months = result.months;
  const inYears = months !== null && months > 36;
  const length = months === null ? 0 : inYears ? Math.ceil(months / 6) / 2 : months;
  const steps = Math.ceil(length);
  const wait = plural(length, inYears ? 'year' : 'month');

  const warning = result.milesBeforeChange !== null
    ? {
        title: `Pays less from ${card.change!.fromText}`,
        detail: `Before that, you'd get about ${Math.round(result.milesBeforeChange).toLocaleString('en-US')}`,
      }
    : card.catch;

  return (
    <>
      <div className={styles.main}>
        <p className={styles.spend}>Spend {million(spent)} a month, get</p>
        <p className={styles.number}><b>{whole(result.miles)}</b><span>{program.unit} a month</span></p>
        <Breakdown rows={rows} show={whole} links={links} />
        {result.bonusPoints > 0 && <p>Includes a monthly bonus of {result.bonusPoints.toLocaleString('en-US')} {card.pointName}.</p>}
        {programIds.length > 1 && (
          <fieldset className={styles.programs}>
            <legend>Swap points to</legend>
            {programIds.map(id => (
              <label key={id}>
                <input type="radio" name="program" checked={id === programId} onChange={() => onProgram(id)} />
                <span>{PROGRAMS[id].name}</span>
              </label>
            ))}
          </fieldset>
        )}
      </div>

      <div className={styles.catch}><b>{warning.title}</b>{warning.detail}</div>
      <div className={styles.tear} aria-hidden="true" />

      <div className={styles.stub}>
        {result.expiresFirst ? (
          <p className={styles.goal}>At this pace your points expire before the first swap</p>
        ) : months === null ? (
          <p className={styles.goal}>This card pays nothing for what you picked</p>
        ) : (
          <>
            <p className={styles.goal}>About {wait} like this gets you {goal.text}</p>
            {steps <= 36 && (
              <div className={styles.bars} role="img" aria-label={`1 of about ${wait}`}>
                {Array.from({ length: steps }, (_, i) => <i key={i} />)}
              </div>
            )}
          </>
        )}
        {program.goals.length > 1 && (
          <label className={styles.goalPick}>
            <span>Fly to</span>
            <select value={goal.id} onChange={e => onGoal(e.target.value)}>
              {program.goals.map(g => <option key={g.id} value={g.id}>{g.option}</option>)}
            </select>
          </label>
        )}
        <p className={styles.proof}>
          Costs {goal.miles.toLocaleString('en-US')} {program.unit} ({program.goalNote}).
          {result.expiresFirst &&
            ` You need ${swap.minPoints!.toLocaleString('en-US')} ${card.pointName} within ${card.expiryMonths} months to swap at all.`}
          {!result.expiresFirst && result.swapMiles !== null && (result.swapMiles === smallest
            ? ` The smallest swap makes ${smallest.toLocaleString('en-US')}, so you wait for that.`
            : ` You can only swap ${step.toLocaleString('en-US')} at a time, so you wait for ${result.swapMiles.toLocaleString('en-US')}.`)}
        </p>
      </div>
    </>
  );
}

/** First page of a cashback ticket. */
function CashbackFront({ card, result, links }: { card: CashbackCard; result: CashbackResult; links: React.ReactNode }) {
  const spent = result.rows.reduce((sum, r) => sum + r.spent, 0);
  const full = Math.round((result.cashback / card.cap) * 100);
  const lost = result.beforeLimit - result.cashback;
  return (
    <>
      <div className={styles.main}>
        <p className={styles.spend}>Spend {million(spent)} a month, get</p>
        <p className={styles.number} data-money><b>{rupiah(result.cashback)}</b><span>back a month</span></p>
        <Breakdown rows={result.rows} show={rupiah} links={links} />
      </div>

      <div className={styles.catch}><b>{card.catch.title}</b>{card.catch.detail}</div>
      <div className={styles.tear} aria-hidden="true" />

      <div className={styles.stub}>
        <p className={styles.goal}>
          {result.cashback > 0 ? `That's ${rupiah(result.cashback * 12)} a year if you keep this up` : result.message ?? 'This card pays nothing for what you picked'}
        </p>
        <div className={styles.meter} role="img" aria-label={`${full}% of the monthly limit used`}>
          <i style={{ width: `${full}%` }} />
        </div>
        <p className={styles.proof}>
          {result.cashback > 0 && lost > 1
            ? `The card's limits cost you ${rupiah(lost)} a month. It never pays more than ${rupiah(card.cap)}.`
            : `This card pays ${rupiah(card.cap)} a month at most.`}
        </p>
      </div>
    </>
  );
}

function rateText(s: SpendType, pointName: string) {
  const unit = s.points === 1 ? pointName.replace(/s$/, '') : pointName;
  return `${s.points} ${unit} per Rp${s.per.toLocaleString('en-US')}`;
}

function MilesBack({ card, programId }: { card: Card; programId: ProgramId }) {
  const program = PROGRAMS[programId];
  const swap = card.swaps[programId]!;
  const rates = card.spend.map(s => ({ label: s.label, rate: rateText(s, card.pointName) }));
  if (swap.points !== 1 || swap.miles !== 1) {
    rates.push({
      label: `Swap to ${program.name}`,
      rate: `${swap.points.toLocaleString('en-US')} points make ${swap.miles.toLocaleString('en-US')} ${swap.miles === 1 ? 'mile' : 'miles'}`,
    });
  }
  for (const b of card.bonus ?? []) {
    rates.push({ label: `Bonus ${b.over ? 'above' : 'from'} ${million(b.minSpend)} a month`, rate: `${b.points.toLocaleString('en-US')} ${card.pointName}` });
  }
  const notes = [
    ...card.notes,
    'Banks round down on each payment, so you may get slightly less.',
  ];
  return <Back rates={rates} notes={notes} sources={[...card.sources, program.source]} />;
}

interface BackProps {
  rates: { label: string; rate: string }[];
  notes: string[];
  sources: Source[];
}

/** Second page of every ticket: the rates, the small print and the sources. */
function Back({ rates, notes, sources }: BackProps) {
  return (
    <div className={styles.why}>
      <h2>Where this number comes from</h2>
      <ul className={styles.rates}>
        {rates.map(r => <li key={r.label}><span>{r.label}</span><b>{r.rate}</b></li>)}
      </ul>
      <h3>Good to know</h3>
      <ul className={styles.notes}>{notes.map(n => <li key={n}>{n}</li>)}</ul>
      <h3>Checked on {CHECKED}</h3>
      <ul className={styles.sources}>
        {sources.map(s => (
          <li key={s.url + s.label}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.label}</a></li>
        ))}
      </ul>
      <p>Banks change their rates. Check with yours before you plan around a number here.</p>
    </div>
  );
}
