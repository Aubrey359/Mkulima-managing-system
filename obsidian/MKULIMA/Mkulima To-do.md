---
tags:
  - mkulima
  - todo
updated: 2026-12-08
---

# Mkulima To-do

Back to [[Mkulima]].

## Data
- [ ] **Merge duplicate customers.** About 80 customers have two records (one restored, one re-entered after 4 December), with their orders split between them.
- [ ] **Records from before 30 November** are still missing. They could come from an older backup or a device's saved copy.
- [ ] Decide whether these are the same product: Spinach "Fordhook" / "Fordhook Giant", "rosemary" / "Herbs and spices — Rosemary".
- [ ] Download a **full JSON backup** regularly.

## Bugs
- [ ] **Booking deposits are always recorded as Cash**, even when paid by M-Pesa (`assets/js/17-bookings.js`).
- [ ] **Part-paid sales are labelled "Credit"** for money actually received in Cash or M-Pesa (`assets/js/15-sales.js`).
- [ ] **Picking up a booking doesn't record the balance** the customer still owes.
- [ ] `tests/offline.e2e.js` fails.
- [x] Deleting a receipt left its payments in income. Fixed 2026-12-08.

## Check now that it's live
- [ ] Loise opens the app once, so the product clean-up runs.
- [ ] The audit trail shows the "Tidied products" entry.
- [ ] Every device shows the new version (close all tabs of the site and reopen if not).
