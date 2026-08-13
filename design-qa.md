# Kunduz Kabab final owner-review design QA

Date: 2026-08-12

## Outcome

The customer website, owner-review mode, 57-dish menu, cart, cash-at-pickup
checkout, status lookup, Latif-only photo treatment, printed-menu proof and
locked Clover integration boundary passed the release audit below.

This is a design and implementation pass. Live Clover payment remains correctly
locked behind Amon’s merchant authorization and the recorded restaurant checks.

## Visual truth

- Approved target:
  `/Users/froghsediqi/.codex/generated_images/019ff3b9-b4e6-7290-afd4-9eb5a6101128/exec-741c92ea-c2f5-40d4-a912-3a16dda59100.png`
- Current desktop implementation at 1440 × 1000:
  `output/owner-review-2026-08-12/06-desktop-hero.png`
- Side-by-side comparison:
  `output/owner-review-2026-08-12/design-qa-comparison.png`

The implementation preserves the approved dark, cinematic food-first direction,
glass navigation, restrained red action color and prominent restaurant utility.
It intentionally replaces the oversized center `KUNDUZ` word with a readable
restaurant statement and synchronized food captions, following the owner’s
approved correction.

## Menu and image truth

- The owner-supplied menu checksum is locked in `MENU-SOURCE-LOCK.md`.
- Automated comparison passes all 57 supplied names and supplied prices.
- Ten unresolved facts are present in `ownerReviewNote` fields.
- Five ambiguous fixed-price dishes, two priced-by-weight dishes, two missing-
  price drinks and the advance-order whole lamb cannot be submitted as one-tap
  orders.
- All former brochure/marketplace dish thumbnails were removed from the public
  asset directory. They remain recoverable through git history.
- The website now uses only approved Latif Galerie food photography.
- Because the gallery does not label exact dishes, photos are presented as
  restaurant photography rather than attached to a guessed menu item.
- Owner notes appear only with `?owner-review=1`; the normal customer view is
  clean and keeps the affected dishes in a clear `Needs confirmation` state.

## Mobile verification — 390 × 844

Evidence:

- `01-mobile-menu-owner-review.png`
- `02-mobile-combo-confirmation.png`
- `03-mobile-cart.png`
- `04-mobile-checkout.png`
- `05-mobile-customer-menu.png`

Verified:

- The photo rail is swipeable, uses full uncropped image containment and has a
  visible Latif credit.
- The owner banner and item notes wrap without clipping.
- All seven categories opened with exact counts: 5, 9, 16, 8, 7, 5 and 7.
- Search maps `bologna` to Bolani and `palau` to Qabili and Muling Pallau.
- Combo Kabob Plate exposes the owner question and uses call-to-confirm instead
  of a false Add button.
- Bolani requires a filling; Add is disabled before selection; Potato Bolani
  adds at $14.99.
- Cart, subtotal, mobile checkout, fields and acknowledgement are readable and
  usable without broken columns or clipped controls.
- Owner review shows the Clover activation note; normal customer mode does not.

## End-to-end direct-order verification

- Local QA order `KK-260813-A348` was saved as one Potato Bolani at $14.99.
- The customer received the same order number.
- Status lookup with the matching phone returned `received` and the correct
  subtotal.
- Clover readiness returns `disabled`, 0 of 47 orderable dishes mapped, and all
  five activation requirements missing.
- Clover checkout returns HTTP 503 and cannot accept a partial or unauthorized
  payment.

## Hero motion

- Video attributes: autoplay, muted, loop and inline playback are present.
- There is no controls attribute and no pause/start interface.
- During the browser check, the synchronized caption advanced from
  `Chapli & chicken kabob` to `Lamb tikka & chicken`, confirming active motion.
- Browser console had no errors or warnings; only normal local-development
  connection and React information messages appeared.

## Printed-menu PDF

- Output: `output/pdf/Kunduz-Kabab-owner-review-menu.pdf`
- Format: US Letter, 9 pages, 57 dishes.
- All nine rendered pages were inspected at 110 DPI.
- `pdftotext` found every one of the 57 dish names.
- Ten `CONFIRM WITH AMON` notes are visible at the affected dishes.
- The owner-review warning is repeated in the footer.
- The temporary QR is visible and points to the owner-review website URL.
- No clipped text, overlaps, missing pages or page overflow were found.

## Automated checks

- Production build: passed.
- Lint: passed with zero errors and warnings.
- Source, rendered HTML and ordering boundary tests: passed.
- GitHub Pages static export and asset tests: passed.

## Severity conclusion

- P0 customer defects: none.
- P1 customer defects: none.
- P2 customer defects: none.
- Owner decisions still required: documented, visible in owner review, and
  safely blocked from live payment or false customer promises.

final result: passed
