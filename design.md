# Design: kartu.in

Approved by Chelsea on 2027-01-01: a boarding pass on black, with a teal button. Light mode added the same day: the same boarding pass on a pale blue sky, with rounder shapes in both modes.

Read as: a phone-first calculator for Indonesian card holders who hunt miles or cashback. Dials: ENERGY 2 / RHYTHM 2 / MOTION 1.

Motion: on the home screen, pointing at Miles or Cashback grows the card slightly and its ribbon waves, to show it can be chosen. Keyboard focus and a press on a phone do the same. Off when the device asks for less motion.

| Choice | Reason |
|---|---|
| Boarding pass | Spending turns into a trip, so the result looks like a ticket. |
| One big number in the middle | It answers the only question people came with. |
| Coral `#ff7a5c` | Means "watch out": the catch, and how far along you are. Never on a button. |
| Teal `#35bfab` | Means "go": the button and links. |
| Phone width on every screen | Asked for by Chelsea. One column, stacked, also on a computer. |
| Dark: near-black `#0b0c0e`, cream `#f6f1e3` | The ticket is the only bright thing on the page. |
| Light: sky `#cde3ee`, navy `#123247`, warm white `#fffaf0` | Chosen by Chelsea out of cream, sky and yellow. A boarding pass in daylight. |
| Round shapes: pill buttons, circle arrows, 30px cards | Asked for by Chelsea. Cards and tickets are less round than buttons, so a button still looks like a button. |
| Real card pictures | Asked for by Chelsea. People recognise their card at a glance. From the banks' and Accor's own pages, in `public/cards`. |
| Ribbon behind the card on the ticket, and on the two hello tickets | Gives each bank its own colours. They are in `Ribbon.tsx`. |
| Four steps: hello, spending, cards, ticket | One question per screen, asked for by Chelsea. The browser's back button goes back one step. |
| Card gallery with a dropdown | Swipe like flicking through a wallet, or jump straight to a card by name. Only the middle card is bright. |
| The ticket has a second page | Rates, small print and sources sit inside the ticket, so the front stays short. |
| Soft glow behind the ticket | One per screen, behind the ticket or the middle card, to lift it off the black. In light mode it is a soft shadow. |
| Bricolage Grotesque | Friendly, with numbers that stay clear at a large size. |
| Sun or moon button on every screen | Starts with the device's setting, then remembers the choice. Colours for both modes are at the top of `kartuin.module.css`. |

Words: plain, sentence case, no em dashes, no all caps. Every number has a source on the page. Things without a bank or airline page behind them are left out.

Logo: a teal credit card in front of a coral and cream boarding pass (chosen by Chelsea, 2027-01-01). Plain beside the name; on a black tile as the tab icon, so the cream shows on white tabs. On hover it tilts and the ticket pops out of the card.
