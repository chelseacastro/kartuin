'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import CardPicture from './CardPicture';
import { CASHBACK_CARDS } from './cashback';
import { CARDS, CHECKED } from './miles';
import Logo from './Logo';
import Ribbon from './Ribbon';
import { CATEGORIES, SPENDING } from './spending';
import type { Category, Spending } from './spending';
import Ticket from './Ticket';
import Top from './Top';
import { million } from './format';
import styles from './kartuin.module.css';

export type Hunt = 'miles' | 'cashback';
type Step = 'home' | 'spending' | 'cards' | 'ticket';
type AnyCard = { id: string; name: string };

const MAX = 30_000_000;
const STEP = 250_000;
const START = 1_000_000;

const cardsFor = (hunt: Hunt): AnyCard[] => (hunt === 'miles' ? CARDS : CASHBACK_CARDS);

export default function Kartuin({ today }: { today: string }) {
  const [step, setStep] = useState<Step>('home');
  const [hunt, setHunt] = useState<Hunt>('miles');
  const [spending, setSpending] = useState<Spending>({});
  const [chosen, setChosen] = useState<string[]>([]);
  const main = useRef<HTMLElement>(null);

  // Each step is a browser history entry, so the phone's back button goes back one step and not out of the site.
  useEffect(() => {
    const onBack = (e: PopStateEvent) => setStep(e.state?.step ?? 'home');
    window.addEventListener('popstate', onBack);
    return () => window.removeEventListener('popstate', onBack);
  }, []);
  const go = (next: Step) => {
    window.history.pushState({ step: next }, '');
    setStep(next);
  };
  const first = useRef(true);
  useEffect(() => {
    if (first.current) {
      first.current = false;
      return;
    }
    window.scrollTo(0, 0);
    main.current?.focus({ preventScroll: true });
  }, [step]);

  const startHunt = (next: Hunt) => {
    if (next !== hunt) setChosen([]);
    setHunt(next);
    go('spending');
  };

  const cards = cardsFor(hunt);
  // Going forward in the browser after a reload can land on a step that has no answers yet.
  const spent = Object.values(spending).some(v => v > 0);
  const shown = step === 'home' || step === 'spending' ? step : !spent ? 'spending' : chosen.length === 0 ? 'cards' : step;

  return (
    <main className={styles.page} ref={main} tabIndex={-1}>
      {shown === 'home' && <Home onPick={startHunt} />}
      {shown === 'spending' && (
        <SpendingStep hunt={hunt} spending={spending} onChange={setSpending} ready={spent} onHome={() => go('home')} onNext={() => go('cards')} />
      )}
      {shown === 'cards' && (
        <CardStep key={hunt} cards={cards} chosen={chosen} onChange={setChosen} onHome={() => go('home')}
          onNext={ids => { setChosen(ids); go('ticket'); }} />
      )}
      {shown === 'ticket' && (
        <Ticket today={today} hunt={hunt} cardIds={cards.filter(c => chosen.includes(c.id)).map(c => c.id)} spending={spending}
          onHome={() => go('home')} onChangeCards={() => go('cards')} onClear={() => { setChosen([]); go('cards'); }} onChangeSpending={() => go('spending')} />
      )}
    </main>
  );
}

function Home({ onPick }: { onPick: (hunt: Hunt) => void }) {
  return (
    <div className={styles.home}>
      <p className={styles.brand}><Logo />kartu.in</p>
      <h1>Hello! What should your card earn you?</h1>
      <div className={styles.hunts}>
        <button onClick={() => onPick('miles')}>
          <span className={styles.huntArt}><Ribbon id="bca" /></span>
          <b>Miles</b>
          <span>Flights and hotel nights for what you already spend</span>
        </button>
        <button onClick={() => onPick('cashback')}>
          <span className={styles.huntArt}><Ribbon id="maybank" /></span>
          <b>Cashback</b>
          <span>Money back on your bill every month</span>
        </button>
      </div>
      <p className={styles.small}>For Indonesian credit cards. Most rates come from the banks&apos; own pages, checked on {CHECKED}.</p>
    </div>
  );
}

interface SpendingProps {
  hunt: Hunt;
  spending: Spending;
  ready: boolean;
  onChange: (spending: Spending) => void;
  onHome: () => void;
  onNext: () => void;
}

function SpendingStep({ hunt, spending, ready, onChange, onHome, onNext }: SpendingProps) {
  const picked = CATEGORIES.filter(c => spending[c] !== undefined);
  const total = picked.reduce((sum, c) => sum + spending[c]!, 0);
  const toggle = (c: Category) => {
    const next = { ...spending };
    if (next[c] === undefined) next[c] = START;
    else delete next[c];
    onChange(next);
  };
  return (
    <div className={styles.column}>
      <Top onHome={onHome} />
      <h1 className={styles.question}>What do you spend on?</h1>
      <p className={styles.lead}>
        {hunt === 'miles' ? 'Some spending earns three times the miles, some earns none.' : 'Cashback cards only pay well for some things.'} Tap what you pay by card.
      </p>
      <div className={styles.types} role="group" aria-label="Spending types">
        {CATEGORIES.map(c => (
          <button key={c} aria-pressed={spending[c] !== undefined} onClick={() => toggle(c)}>{SPENDING[c]}</button>
        ))}
      </div>
      {picked.length > 0 && (
        <div className={styles.amounts}>
          <h2>How much a month?</h2>
          {picked.map(c => (
            <label key={c} className={styles.slider}>
              <span>{SPENDING[c]}</span>
              <output>{million(spending[c]!)}</output>
              <input
                type="range" min={0} max={MAX} step={STEP} value={spending[c]} aria-valuetext={million(spending[c]!)}
                style={{ '--fill': `${(spending[c]! / MAX) * 100}%` } as React.CSSProperties}
                onChange={e => onChange({ ...spending, [c]: Number(e.target.value) })}
              />
            </label>
          ))}
        </div>
      )}
      <div className={styles.next}>
        <button className={styles.go} disabled={!ready} onClick={onNext}>
          {ready ? `Next, with ${million(total)} a month` : picked.length > 0 ? 'Move a slider first' : 'Pick at least one'}
        </button>
      </div>
    </div>
  );
}

function Arrow({ back = false }: { back?: boolean }) {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={back ? 'M14 4 7 11l7 7' : 'M8 4l7 7-7 7'} />
    </svg>
  );
}

interface CardStepProps {
  cards: AnyCard[];
  chosen: string[];
  onChange: (ids: string[]) => void;
  onHome: () => void;
  onNext: (ids: string[]) => void;
}

function CardStep({ cards, chosen, onChange, onHome, onNext }: CardStepProps) {
  const [index, setIndex] = useState(() => Math.max(0, cards.findIndex(c => c.id === chosen[0])));
  const track = useRef<HTMLDivElement>(null);
  const add = useRef<HTMLButtonElement>(null);
  const card = cards[index];
  const added = chosen.includes(card.id);

  const slideTo = (i: number, smooth = true) => {
    const el = track.current?.children[i] as HTMLElement | undefined;
    if (!el || !track.current) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.current.scrollTo({
      left: el.offsetLeft - (track.current.clientWidth - el.offsetWidth) / 2,
      behavior: smooth && !calm ? 'smooth' : 'instant',
    });
  };
  const startAt = useRef(index);
  useLayoutEffect(() => slideTo(startAt.current, false), []);

  // Whichever card is nearest the middle is the one the dropdown names.
  const onScroll = () => {
    const el = track.current!;
    const middle = el.scrollLeft + el.clientWidth / 2;
    const gaps = Array.from(el.children, c => Math.abs((c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - middle));
    setIndex(gaps.indexOf(Math.min(...gaps)));
  };

  const toggle = () => onChange(added ? chosen.filter(id => id !== card.id) : [...chosen, card.id]);
  // With nothing added, the button simply uses the card in the middle.
  const going = chosen.length > 0 ? chosen : [card.id];

  return (
    <div className={styles.pickCards}>
      <div className={styles.column}>
        <Top onHome={onHome} />
        <h1 className={styles.question}>Which cards are you considering?</h1>
        <p className={styles.lead}>Swipe through, or choose from the list.</p>
      </div>

      <div className={styles.gallery} ref={track} onScroll={onScroll}>
        {cards.map((c, i) => (
          <button
            key={c.id} tabIndex={-1} className={styles.card}
            data-middle={i === index} data-added={chosen.includes(c.id)}
            aria-label={`${c.name}, show this card`} onClick={() => slideTo(i)}
          >
            <CardPicture id={c.id} width={300} />
            {chosen.includes(c.id) && <em>Added</em>}
          </button>
        ))}
      </div>

      <div className={styles.column}>
        <div className={styles.chooser}>
          <button onClick={() => slideTo(index - 1)} disabled={index === 0} aria-label="Previous card"><Arrow back /></button>
          <select aria-label="Card" value={card.id} onChange={e => slideTo(cards.findIndex(c => c.id === e.target.value))}>
            {cards.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button onClick={() => slideTo(index + 1)} disabled={index === cards.length - 1} aria-label="Next card"><Arrow /></button>
        </div>
        <button ref={add} className={styles.add} onClick={toggle}>{added ? 'Remove this card' : 'Add to compare'}</button>
        {chosen.length > 0 && (
          <div className={styles.comparing}>
            <p aria-live="polite">Comparing {cards.filter(c => chosen.includes(c.id)).map(c => c.name).join(', ')}</p>
            <button className={styles.clear} onClick={() => { onChange([]); add.current?.focus(); }}>Clear all</button>
          </div>
        )}
        <button className={styles.go} onClick={() => onNext(going)}>
          {going.length === 1 ? `Show ${cards.find(c => c.id === going[0])!.name}` : `Compare ${going.length} cards`}
        </button>
      </div>
    </div>
  );
}
