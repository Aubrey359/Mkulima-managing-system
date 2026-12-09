---
tags:
  - mkulima
  - todo
updated: 2026-12-09
---

# Mkulima To-do

Back to [[Mkulima]].

## Data
- [ ] **Merge duplicate customers.** About 80 customers have two records (one restored, one re-entered after 4 December), with their orders split between them.
- [ ] **Records from before 30 November** are still missing. They could come from an older backup or a device's saved copy.
- [ ] Decide whether these are the same product: Spinach "Fordhook" / "Fordhook Giant", "rosemary" / "Herbs and spices — Rosemary".
- [ ] Download a **full JSON backup** regularly.
- [ ] **Two sowing entries are marked as trays** but hold seed counts (both early December). Until the unit is changed to seeds (Edit in the Sowing Book) they are left out of the seed totals.
- [ ] Older sowing entries have no **Sown by** name, so they show as "Not recorded" in Who planted. Names appear from new entries on.

## Bugs
- [ ] **Booking deposits are always recorded as Cash**, even when paid by M-Pesa (`assets/js/17-bookings.js`).
- [ ] **Part-paid sales are labelled "Credit"** for money actually received in Cash or M-Pesa (`assets/js/15-sales.js`).
- [ ] **Picking up a booking doesn't record the balance** the customer still owes.
- [ ] `tests/offline.e2e.js` fails.
- [x] The restore check in `tests/forms.e2e.js` failed now and then because it read the page before the reload finished. Restore itself works. Fixed 2026-12-08.
- [x] Deleting a receipt left its payments in income. Fixed 2026-12-08.

## Check now that it's live
- [x] Loise opened the app and the product clean-up ran (audit trail: "Tidied products").
- [ ] Every device shows the new version (close all tabs of the site and reopen if not).
- [ ] **Print something from a phone** (e.g. the blank sowing sheet) and confirm the logo shows. If not, note which phone or browser.
- [ ] Add descriptions and days-to-ready to the catalogue varieties.
- [ ] Check the 61 stock lines added from the catalogue. They start at zero, so enter real quantities for products in stock.

## Obsidian
- [ ] Cloud sessions can't reach the PC (DESKTOP-PO20DTE): it reports "Obsidian Vault" and "seedpro system" as not available (checked again 2026-12-09). Likely causes: the Claude desktop app needs updating; cloud sessions not allowed to run commands there (Settings → Claude Code → Remote Control); or the vault sits inside a hidden folder. Or run a session on the PC itself, in the vault folder. Until then these notes live in the repo under `obsidian/MKULIMA/` and are copied into the vault by hand.
