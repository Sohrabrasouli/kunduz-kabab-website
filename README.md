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
- see only dish photos that were verified against Kunduz's supplied menu or current merchant catalog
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

## Evidence and imagery

- Public review links are stored with the dishes they support. The site does
  not turn review summaries into invented quotations.
- Supplied Kunduz photography remains the primary restaurant imagery.
- Dish cards never reuse a full brochure page or generic category image as if it
  were a photograph of a specific dish. Twelve individually verified dish
  images are used; dishes without a verified photo remain intentionally text-led.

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
```

The release visual, source, responsive, accessibility, and interaction review is
recorded in `design-qa.md`. Local browser captures are intentionally excluded
from the public repository.
