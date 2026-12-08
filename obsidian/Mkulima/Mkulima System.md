---
title: Mkulima System
tags:
  - mkulima
  - index
updated: 2026-12-08
---

# Mkulima System

Mkulima Mdogo Seedlings management app. Live at [mkulimaseedlings.store](https://mkulimaseedlings.store) (Render static site, redeploys when `main` changes).

## Setup
- **Database:** Supabase project `Mkulima-managing-system`, created 2026-12-04 to replace the deleted project *shamba-sokoni*. Every record is one row in `public.records` (`coll` = list name, `id` = record id).
- **Sign-in roles:** Loise (everything), Sales (everything except expenses), Sowing (sowing, stock, catalogue, bookings, propagation).
- **Each device** keeps its own copy of the data and syncs every 20 seconds.
- **Cloud sessions** use the personal environment `mkulima-managing-system`, which can reach the Supabase project directly.

## Notes
- [[Updates]]: every change, newest first
- [[2026-12 Data Restore]]: old project deleted, records restored from the 6 Dec backup
- [[2026-12 Phone Layout Fix]]: pages running off the side of phone screens
- [[2026-12 Products, Receipts and SeedPro]]: catalogue clean-up, receipt editing, welcome card, SeedPro page
- [[Known Bugs]]: issues found in the code
- [[Open Items]]: what still needs doing

## Releases
- **2026-12-08:** merged into `main` (commit `6da024f`), so the phone fix and the product, receipt and SeedPro changes went live.

## Still open
See [[Open Items]].
