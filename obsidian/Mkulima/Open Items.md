---
title: Open Items
tags:
  - mkulima
  - todo
updated: 2026-12-08
---

# Open Items

Back to [[Mkulima System]].

## Data
- [ ] **Duplicate customers.** About 80 customers have two records (one restored, one re-entered after 4 December), with their orders split between them. Merge them, keeping the newer record. See [[2026-12 Data Restore]].
- [ ] **Records from before 30 November** are still missing. They could come from an older backup file or a device's saved copy.
- [ ] **Possibly the same product under different names:** Spinach "Fordhook" / "Fordhook Giant", "rosemary" / "Herbs and spices — Rosemary". Decide whether to merge. See [[2026-12 Products, Receipts and SeedPro]].
- [ ] **Download a full JSON backup** regularly. The Excel backup drops product lines on orders.

## Code
- [ ] Fix the remaining items in [[Known Bugs]].
- [ ] The offline test (`tests/offline.e2e.js`) was already failing before December's changes.

## Check after going live
- [ ] Loise opens the app once, so the product clean-up runs.
- [ ] Check the audit trail entry "Tidied products".
- [ ] Every device shows the new version (close all tabs of the site and reopen if not).
