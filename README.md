<img src="src/app/icon.svg" width="72" alt="kartu.in logo: a credit card with a boarding pass behind it">

# kartu.in

**Hunting miles or cashback? See which Indonesian credit card gives you more.**

Say what you're hunting, pick what you spend on, and swipe to the cards you're considering. kartu.in shows what each one gives you a month, the catch to watch for, and how long until a flight or a hotel stay. Turn the ticket over to see where the number comes from. It comes in light and dark.

**An example:** spend Rp10 million a month on groceries, eating out and online shopping, and aim for a one-way flight from Jakarta to Singapore. Mandiri Prioritas gets you there in about 7 months, BCA KrisFlyer Signature in about 14. Maybank Visa Platinum earns as many miles as Mandiri, but its points expire before you can swap them.

It started as a cashback calculator for **Google Juara Vibe Coding Indonesia 2026**, where it was one of 8 weekly challenge winners. That version is in this repository's history.

![Before: one long page of sliders and cashback boxes. After: four short phone screens, from miles or cashback to a boarding pass with the answer, in light and dark](assets/before-after.png)

## What it covers

- **Miles and hotel points:** BCA KrisFlyer Signature and Infinite, Maybank Visa Platinum, Mandiri Prioritas, Mandiri Marriott Bonvoy, UOB PRIVIMiles, CIMB Accor World and Platinum, Danamon JCB Precious
- **Cashback:** HSBC Live+, UOB TMRW, DBS Live Fresh, OCBC Nyala Platinum
- **Where the miles and points go:** KrisFlyer, GarudaMiles, Marriott Bonvoy and ALL Accor
- **The small print, counted in the result:** rate changes on their start date, monthly bonuses, spending limits, minimum swaps and expiring points

## About the rates

Most rates come from the banks' and airlines' own pages, read on 1 January 2027. A few details come from card reviewers or a cardholder instead, and the app says which ones. Each card links to its sources.

Banks change their rates, so check with yours before you plan around a number. kartu.in is a personal project and is not connected to any bank or airline. Card pictures and names belong to their owners.

## Run it

You need Node.js 22.18 or newer.

```bash
npm install
npm run dev     # http://localhost:3000
npm test        # checks the miles and cashback calculations
npm run build   # plain files in out/
npm start       # serves out/ on http://localhost:3000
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

Built with Next.js, React and TypeScript. The build is plain files with no server, so any static host can serve it. Today's date comes from the visitor's device, in Jakarta time.
