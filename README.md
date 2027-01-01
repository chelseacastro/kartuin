<img src="src/app/icon.svg" width="72" alt="kartu.in logo: a credit card with a boarding pass behind it">

# kartu.in

**Hunting miles or cashback? See which Indonesian credit card gives you more.**

Say what you're hunting, pick what you spend on, and swipe to the cards you're considering. kartu.in shows what each one gives you a month, the catch to watch for, and how long until a flight or a hotel stay. Turn the ticket over to see where the number comes from.

It started as a cashback calculator for **Google Juara Vibe Coding Indonesia 2026**, where it was one of 8 projects featured in a weekly challenge. That version is in this repository's history.

![Before: one long page of sliders and cashback boxes. After: four short phone screens, from miles or cashback to a boarding pass with the answer](assets/before-after.png)

## What it covers

- **Miles and hotel points:** BCA KrisFlyer Signature and Infinite, Maybank Visa Platinum, Mandiri Prioritas, Mandiri Marriott Bonvoy, UOB PRIVIMiles, CIMB Accor World and Platinum, Danamon JCB Precious
- **Cashback:** HSBC Live+, UOB TMRW, DBS Live Fresh, OCBC Nyala Platinum
- KrisFlyer, GarudaMiles, Marriott Bonvoy and ALL Accor
- Rate changes on their start date, monthly and yearly limits, minimum spending, minimum swaps and expiring points

Rates were read from bank and airline pages on 1 January 2027, and each card links to its sources. Banks change their rates, so check with yours.

## Run it

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # checks the miles and cashback calculations
npm run build
```

## Where things are

```
src/app/miles.ts       miles cards: rates, sources and the calculation
src/app/cashback.ts    cashback cards: the same
src/app/spending.ts    the spending types
src/app/Kartuin.tsx    the steps: hello, spending, cards
src/app/Ticket.tsx     the result, front and back
tests/miles.test.mjs   calculation checks
design.md              how it should look, and why
assets/                before and after pictures
Submission/            the video sent to the competition
```

Built with Next.js, React and TypeScript.
