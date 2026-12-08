---
title: 2026-12 Products, Receipts and SeedPro
tags:
  - mkulima
  - feature
status: live
date: 2026-12-08
---

# 2026-12 Products, Receipts and SeedPro

Back to [[Mkulima System]]. Commits `6a40c47` and `46534d2`, merged into `main` on 2026-12-08.

> [!info] First time Loise opens the new version
> The one-off clean-up runs on her device: duplicate catalogue entries removed, stock lines merged, a stock line added for every catalogue product, sold product names unified. The audit trail lists what changed.

## Catalogue and stock
- **Duplicates:** the catalogue had 172 entries for 63 products, because every new device created its own copy of the starting catalogue. Duplicates are now removed after every sync, and seeded entries get the same id on every device.
- **New product (Loise):** a **New product** button takes a product name and several varieties with prices. Each crop also has a **+ Variety** button. Duplicates are refused.
- **Catalogue into stock:** every catalogue product gets one stock line, with an id made from its name, so two devices never create two.
- **Same product, different spelling:** names that differ only in capitals or plurals count as one product (`prodKey` in `assets/js/32-products.js`). A one-off clean-up merges stock lines (quantities added together) and unifies names on sales, bookings and price history. It runs the first time Loise opens the updated app and is logged in the audit trail.
- **Sales picker:** each product appears once, with its stock count.
- Not merged, because the names differ: Spinach "Fordhook" / "Fordhook Giant", "rosemary" / "Herbs and spices — Rosemary".

## Receipts (Loise only)
- **Edit:** seller, payment method and M-Pesa code. The receipt's income entry changes to match.
- **Delete:** also removes its income entries and puts back any stock it took.
- Sales can no longer edit or delete receipts.
- New income entries carry the receipt's id (`orderId`), so edits and deletes find them exactly.

## Dashboard
- Welcome card for Loise: greeting, date, today's sales, money received today, bookings due this week, what customers owe.

## SeedPro
- New **SeedPro** page for Loise and Sales. SeedPro is a separate company whose products are sold here on its behalf.
- Records SeedPro sales and money sent to SeedPro, and shows the balance still to send, a printable statement and an Excel export.
- Kept out of Mkulima sales, income, the dashboard and reports. Synced as its own list (`seedpro`) and included in backups.

## Checked
- New test `tests/products.e2e.js` covers all of the above.
- Sync, forms, buttons, M-Pesa and PDF tests pass. The offline test was already failing before these changes.
- Every page fits on a phone screen.
