---
title: Updates
tags:
  - mkulima
  - changelog
updated: 2026-12-08
---

# Updates

Back to [[Mkulima System]]. Newest first.

## 2026-12-08: Products, receipts, welcome card, SeedPro (live)
Details in [[2026-12 Products, Receipts and SeedPro]].
- Catalogue duplicates removed, and new devices can't add them back.
- Loise can add a **new product with several varieties**, or a **variety** to an existing crop.
- Every catalogue product has **one stock line**.
- Products sold under different spellings are **merged into one name**.
- The **sales picker** shows each product once, with its stock count.
- Loise can **edit a receipt** (seller, payment method, M-Pesa code) or **delete** it. Deleting also removes its income entries and puts back stock.
- Sales can no longer edit or delete receipts.
- **Welcome card** for Loise on the dashboard.
- New **SeedPro** page, kept out of Mkulima sales, income and reports.
- Went live: merged into `main` (commit `6da024f`).

## 2026-12-08: Data restored
Details in [[2026-12 Data Restore]].
- Restored **1,620 records** from the 6 December Excel backup, adding only missing ones.
- Orders with several products show a single "Restored from backup" line, because the Excel backup doesn't keep product lines.

## 2026-12-07: Phone layout fix (live)
Details in [[2026-12 Phone Layout Fix]].
- Sowing Book, Dashboard and Accounting no longer run off the side of phone screens.

## 2026-12-07: Problems found
- Code issues listed in [[Known Bugs]]. One is fixed so far.
- The old Supabase project was deleted, and records before 4 December went missing until the restore.

## Still to do
See [[Open Items]].
