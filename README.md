# Kunduz Kabab direct-order website

## Open the live restaurant website

**[sohrabrasouli.github.io/kunduz-kabab-website](https://sohrabrasouli.github.io/kunduz-kabab-website/)**

This is the customer-facing website for Kunduz Kabab in Concord, California,
published from this GitHub repository with the direct-order service connected
behind it.
It keeps the approved dark, cinematic restaurant direction and adds a complete
direct pickup-order journey without sending customers to a marketplace.

## What customers can do

- browse the real 57-dish supplied menu by category or search
- search common spellings such as `bologna`, `palau`, `palaw` and `kabob`
- see only approved Latif Galerie restaurant photography, never a guessed dish photo
- open any dish in an order-first Kunduz Kabab panel
- read the supplied description and price, choose required options, and keep the Add-to-cart control visible
- see grounded public-review evidence with links when evidence exists
- optionally ask Kunduz about a dish or open review evidence without blocking the purchase controls
- submit a pickup order with pay-at-pickup terms
- receive an order number and check its status with the same mobile number
- reach directions, phone, group-meal planning and Google reviews

## What restaurant staff can do

- open the private `/kitchen` queue with `KUNDUZ_KITCHEN_PIN`
- see customer details, pickup requests, notes, choices and line totals
- move an order through received, accepted, preparing, ready and completed
- cancel an order when necessary
- let the customer see the same updated status at `/order`

## Truth and launch boundary

Orders are stored in D1 and appear in the private kitchen queue. Direct prices
follow the 57-item text menu supplied by Kunduz; older printed menu photos and
current marketplace prices are retained as comparison evidence, not silently
mixed into the direct-order catalog. Public launch still requires the owner to
confirm the operating policy for:

- direct-menu availability and sold-out handling
- sales-tax handling and final-total language
- one secure production kitchen-access method and a real private PIN
- staff ownership, alerting and response expectations
- pickup timing, sellout, cancellation and refund policies
- pay-at-pickup or an owner-controlled merchant payment account

The complete decision list is in `OWNER-FACTS-TO-CONFIRM.md`.

## Owner-review package

- Owner website review: add `?owner-review=1#menu` to the live website URL.
- Ten unresolved menu facts are shown only in owner-review mode. Customer mode
  stays clean and keeps those affected items in a safe `Needs confirmation`
  state.
- The print-ready review menu is
  `public/downloads/Kunduz-Kabab-owner-review-menu.pdf`. It contains all 57
  dishes, the ten owner questions and a QR back to the owner-review menu. The
  owner-review banner provides a direct download.
- The supplied source and checksum are recorded in `MENU-SOURCE-LOCK.md`.
- `CLOVER-CONNECTION-PLAN.md` contains the one-hour activation checklist for
  Amon and the restaurant.

## Evidence and imagery

- Public review links are stored with the dishes they support. The site does
  not turn review summaries into invented quotations.
- Approved Latif Galerie photography is the only food photography in the public
  build.
- The gallery does not label exact dishes, so the website presents those images
  as restaurant photography and keeps every dish row intentionally text-led
  until Amon confirms the exact original file-to-dish map.

## Clover payment boundary

The Clover connection layer, 57-item catalog map, readiness endpoint and locked
checkout endpoint are prepared. Live card, Apple Pay and Google Pay remain
disabled until Amon authorizes the merchant account and confirms tax, pickup,
printer, cancellation and refund settings. The locked endpoint cannot create a
partial or unauthorized payment. Cash-at-pickup remains available for owner
review.

## Local setup

Requirements: Node.js `>=22.13.0`.

```bash
npm install
cp .dev.vars.example .dev.vars
npm run dev -- --port 3000
```

Choose a private value for `KUNDUZ_KITCHEN_PIN` in `.dev.vars`. Never commit
the real PIN.

The database binding is declared in `.openai/hosting.json`, the schema lives in
`db/schema.ts`, and the first migration is
`drizzle/0000_yummy_mad_thinker.sql`.

## Verification

```bash
npm test
npm run lint
npm run test:pages
```

The release visual, source, responsive, accessibility, and interaction review is
recorded in `design-qa.md`. Local browser captures are intentionally excluded
from the public repository.
