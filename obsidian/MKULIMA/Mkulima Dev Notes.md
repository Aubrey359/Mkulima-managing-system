---
tags:
  - mkulima
  - dev
---

# Mkulima Dev Notes

Back to [[Mkulima]]. Hosting and sync are in [[Mkulima Architecture & Deployment]].

## Code layout
- One page app: `index.html` loads numbered scripts from `assets/js/` (`01-core.js` … `34-sowing-stats.js`) and styles from `assets/css/styles.css`.
- New scripts must load **before** `30-init.js`, which starts the app.
- `32-products.js`: product clean-up. `33-seedpro.js`: SeedPro page. `34-sowing-stats.js`: Seeds planted analytics.

## Tests
- Playwright end-to-end tests in `tests/`, run with `npm test`.
- In cloud sessions use the pre-installed browser: `CHROMIUM_PATH=/opt/pw-browsers/chromium node tests/<name>.e2e.js`.
- `tests/products.e2e.js` covers the catalogue, receipts, welcome card and SeedPro.
- `tests/sales-fixes.e2e.js` covers the propagation totals, receipts without stamp or signature, the Via column and the Already delivered handover.
- `tests/leave-print.e2e.js` covers leave, time in, the logo on printouts, catalogue detail, bookings cards, the blank sowing sheet, the Sowing Team's Propagation page and the sowing analytics. It serves the app over a local http server, because a `file://` page can't turn the logo into an embedded picture.
- `tests/offline.e2e.js` reads the cache name from `sw.js`; bump `CACHE` in `sw.js` with every release (now `mk-app-v18`).
- `tests/products.e2e.js` also checks stock clean-up 2 on data shaped like the live stock.

## How things work
- **One name per product:** `prodKey()` treats spellings that differ only in capitals or plurals as the same product. Duplicate catalogue entries are removed after every sync. Seeded catalogue entries and catalogue stock lines get ids made from the product name, so two devices never create two copies.
- **One-off product clean-up:** runs the first time Loise opens the new version (`DB.meta.prodTidyV1`). It merges stock lines, adds stock lines for catalogue products and unifies sold product names, and logs what it did in the audit trail.
- **Receipts and income:** new income entries carry the receipt's id (`orderId`), so editing or deleting a receipt changes exactly its own income entries. Older entries are matched by their description, date and amount.
- **Phone layout:** grid cells and cards have `min-width: 0` so wide tables scroll inside their own box instead of widening the page.

- **Handover on a sale:** `o_hand` is `now`, `later` or `done`. Both `later` and `done` take a destination and delivery price (added to the total). `done` saves the order with `deliver.done = true` and `doneOn` set to the date entered.
- **Propagation payments:** `propSave` spreads "Paid now" across the jobs in order, capped at each job's fee, and asks before recording more than the total fee.
- **Leave:** `attSave` writes one Leave record per day from the start date up to the day before `back`; the records share a `leave` group id, so editing one day redoes the rest of that leave.
- **Logo in printouts:** `LOGO_SRC` holds the logo as a data URL (made once with a canvas and kept in localStorage as `mk_logo_data`). `logoImg()` draws it at a fixed size. `printHTML` waits for every picture with `whenImagesReady()` (`img.decode()`, 2-second limit) before `window.print()`. The service worker caches `logo-160.png` through a preload link in `index.html`.
- **Seeds counted:** `sowSeeds()` uses the quantity for seeds and quantity × `cells` for trays with a tray size; anything else returns null and is listed, not counted. Weeks run Monday to Sunday.
- **Pages per role:** `go()` sends a role to its first page when the page isn't in `ROLES[role].nav` (Sales and the Sowing Team never see the dashboard).
- **Sowing Team Propagation:** full `rProp()`. The database lets sowing read/write `prop`, customers where `is_prop_client()` and income whose `src` starts with "Propagation ", and get the `PRP` counter. Only Loise can set the sowing password (`set_role_password`).
- **Served by:** orders keep `empId` for an employee and `servedBy` for a typed name, plus `at` (time saved). Use `servedName(o)` and `orderTime(o)`, never `empName(o.empId)`.
- **Drafts:** any card with `data-draft="1"` is saved as the user types (`formSnap`) and restored after a reload, item rows included.
- **SeedPro items:** one record per item, sharing a `saleId`. `spProducts()` ranks products by how often they were sold, with their last price.
- **Stock clean-up 2:** `stockTidy()` in `32-products.js` (once, `DB.meta.prodTidyV2`). `prodMatch()` also ignores spaces. `PROD_ALIAS` holds the names Loise agreed on; `catTidy()` applies them on every device. Merged stock lines re-point order and booking `itemId`s to the line kept. After that, Loise's device merges new duplicates after each sync.
- **Propagation receipt:** jobs saved together share `grp`; `propReceiptJobs(j)` returns them (older jobs without `grp`: same client and date). `propSlip(id)` prints them all on one receipt.
- **Propagation in reports:** `propIncome(test)` in `26-reports.js` picks income whose `src` starts with "Propagation ". Used in the daily summary and the monthly sales report.
- **Auto log out:** `DB.meta.idleMin` (default 20), synced to every device.
- **Receipt look:** `receiptHTML` has no stamp watermark or signature line. Documents printed through `docPrint` skip the stamp and signature block when the type is Receipt.

## Backups and restoring
- The app's **Backup** downloads an Excel file and a full JSON file. **Keep the JSON**: the Excel file drops the product lines on orders.
- To add missing records, don't use **Settings → Restore**, which replaces all shared data. Add only the missing records straight into Supabase.
