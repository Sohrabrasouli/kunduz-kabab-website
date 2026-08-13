# Kunduz Kabab — Clover connection plan

## What is already prepared

- A custom Kunduz menu, cart and pickup-details flow.
- A private customer order number and order-status flow.
- A kitchen queue for cash-at-pickup review orders.
- A locked Clover readiness endpoint at `/api/clover/readiness`.
- A locked server checkout endpoint at `/api/clover/checkout`.
- A 57-item Clover mapping file that refuses partial or guessed mappings.
- Environment slots for merchant authorization, public payment key, pickup
  order type and webhook verification. Real secrets are not committed.

## What turns on after Amon authorizes Clover

1. Read the live Clover inventory and match every orderable website dish to one
   exact Clover item and its allowed modifiers.
2. Match the pickup order type and restaurant tax rules.
3. Use Clover Atomic Orders to calculate the cart and create the order.
4. Use the Clover-hosted payment iframe for card, Apple Pay and Google Pay.
5. Verify Clover order and payment webhooks on the server.
6. Route the paid order to the correct Clover printer.
7. Save Clover order/payment references with the Kunduz order number.
8. Test success, decline, duplicate click, sold-out item, wrong price, refund,
   printer offline and webhook retry before production activation.

## One-hour restaurant session

### 0–10 minutes — menu truth

Resolve the ten highlighted menu questions and confirm included sides.

### 10–25 minutes — photography

Open the Latif gallery on Amon’s device, identify each selected dish photo, and
download or request the original-resolution files for print.

### 25–40 minutes — Clover

Amon signs into Clover. Confirm the plan, pickup order type, inventory names,
tax behavior, kitchen printer and merchant authorization. Do not photograph or
copy passwords, one-time codes or private tokens.

### 40–50 minutes — operations

Confirm who monitors orders, pickup timing, sold-out handling, cancellations,
refunds and missed-order escalation.

### 50–60 minutes — approval

Review mobile menu, add a test dish, review the cart and pickup form, approve
the printed-menu hierarchy, choose the final domain, and record corrections.

## Activation gate

Cash-at-pickup can remain the safe review behavior. Card and wallet payment must
remain disabled until the Clover catalog is completely mapped and one test
order prints, appears on Clover, calculates the correct tax, pays successfully,
can be refunded, and updates the Kunduz order status.

Official implementation references:

- Clover online ordering: https://www.clover.com/pos-systems/online-ordering
- Clover hosted iframe: https://docs.clover.com/dev/docs/using-the-clover-hosted-iframe
- Apple Pay options: https://docs.clover.com/dev/docs/apple-pay-implementation-options
- Atomic Orders: https://docs.clover.com/dev/docs/create-an-atomic-order
- Webhooks: https://docs.clover.com/dev/docs/webhooks
