# Kunduz Kabab release design QA

Date: 2026-08-12

## Result

The local customer website passes the release-level UI, menu, image, ordering,
responsive, accessibility, build, and browser checks documented below. The
large center hero logo is removed; the real Kunduz logo remains in the
navigation. No P0, P1, or P2 customer-interface defect remains in this audit.

## Source hierarchy used

1. The owner-supplied 57-item text menu controls customer-facing item names and
   direct-order prices.
2. The eight owner-supplied menu images provide label-level food-image evidence
   and historical brochure comparison.
3. Current Kunduz merchant-catalog images are used only where one image is tied
   to one named dish.
4. Gallery photography is used for the restaurant atmosphere and food-led hero,
   not guessed as a specific menu item.

Conflicting older brochure or current marketplace prices were not silently
mixed into the direct menu.

## Main corrections

- Removed the oversized center hero logo and generic wordmark treatment.
- Kept the small real logo in the top navigation.
- Replaced the blocked hero with a short truthful statement: `Afghan restaurant
  in Concord.`
- Replaced the thin decorative hero and wordmark typography with a sturdier,
  readable restaurant serif and a clear navigation wordmark.
- Synchronized six short hero captions to the six actual film images: lamb and
  chicken kabobs, Bolani, Chapli and chicken, lamb tikka and chicken, a mixed
  grill plate, and Shami and chicken.
- Made `Menu` the menu, with eight categories, search, visible dish counts, and
  all 57 supplied items.
- Removed menu truncation and category-page image fallbacks.
- Replaced misleading generated dish concepts with twelve exact, individually
  verified dish assets.
- Left a dish text-first when no exact image could be verified.
- Kept direct ordering on the Kunduz site: dish choices, quantity, cart,
  checkout, receipt, and status lookup.
- Changed the ordering guide to speak as Kunduz Kabab; dishes do not speak as
  characters.
- Blocked one-tap ordering for ambiguous or variable-price items. Those items
  use a clear call-to-confirm action without a meaningless quantity control.
- Added canonical cart restoration so stale browser data cannot replace current
  names, prices, or choices.
- Removed raw technical errors from customer-facing order responses.
- Repaired the no-photo mobile menu-card layout that had collapsed `Combo Kabob
  Plate`, its description, price, and Add-to-cart action into narrow vertical
  columns.
- Removed unused videos and generated food concepts from the public deployment
  bundle while preserving them in a recoverable archive.

## Image truth

Twelve customer-facing dish images are individually mapped:

- Supplied, labeled menu crops: Bolani, Manto, Chapli Kabob.
- Current named merchant-item images: Bodinjon Borani, Tikka Kabob, Chopan
  Kabob, Shami Kabob, Chicken Kabob, Qabili Pallau, Muling Pallau, Afghan
  Burger, and Baklava.

The detailed evidence chain is in the release audit's `image-provenance.md`.
Full brochure pages, mixed plates, category images, and generated concepts are
not presented as individual dishes.

## Customer-flow verification

Browser-tested at 390 × 844, the reported 478-pixel CSS viewport, and 1440 ×
1000:

- Hero: real navigation logo only, readable food-led message, visible menu and
  order actions.
- Motion: the film pause/play control changes state correctly.
- Menu: category counts, horizontal mobile categories, search, verified dish
  thumbnails, text-only fallback cards, and fixed mobile actions remain usable.
- Every one of the eight menu categories was opened at mobile width. All 65
  category entries (including repeated popular dishes) retained a usable copy
  column, horizontal price/action row, and zero horizontal card overflow.
- Bolani: filling is required; Add is disabled until a choice is made; Potato
  Bolani adds to the cart at $14.99.
- Quail Kabob: the supplied name/description conflict is not hidden; the dialog
  shows `Order by phone` and no quantity selector.
- Cart: selected options, quantity controls, subtotal, and `Checkout here` are
  present.
- Checkout: name, mobile, optional email, pickup preference, notes,
  acknowledgement, subtotal, and direct-order action are present.
- The final end-to-end persistence check saved order `KK-260812-63FA` and found
  the same order as `received` on the customer status page using the matching
  mobile number.
- Escape closes dialogs and focus returns to the underlying ordering surface.
- Browser console: zero errors and zero warnings in the final desktop/mobile
  session.

## Automated verification

- `npm run lint`: passed with zero errors and zero warnings.
- `npm test`: passed all five tests.
- Production build: passed for `/`, `/order`, `/kitchen`, `/api/orders`, and
  `/api/kitchen/orders`.
- Regression coverage locks all 57 supplied item names and prices, all active
  image mappings, the no-photo mobile-card layout, direct-order boundaries,
  server rendering, motion controls, and review-evidence boundaries.

## Final browser captures

- `output/release-audit-2026-08-12/03-after-desktop-hero.png`
- `output/release-audit-2026-08-12/04-menu-desktop.png`
- `output/release-audit-2026-08-12/02-after-mobile-hero.png`
- `output/release-audit-2026-08-12/12-mobile-navigation-fixed.png`
- `output/release-audit-2026-08-12/15-combo-card-fixed-reported-width.png`

## Production boundaries

The local customer experience is complete. Public launch still requires the
restaurant to confirm production operations: the private kitchen credential,
who monitors incoming orders, notification method, current tax/final-total
handling, pickup policy, and cancellation/refund policy. These are owner and
operations decisions, not unresolved UI defects.

## Severity conclusion

- P0: none.
- P1: none.
- P2: none.

Final result: passed.
